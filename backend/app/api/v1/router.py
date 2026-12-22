import csv
import io
import re
import httpx
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.core.security import (
    check_rate_limit,
    create_session_token,
    get_current_session,
    hash_password,
    sanitize_csv_cell,
    verify_password,
)
from app.models.domain import (
    ApprovalStatus,
    AuditLog,
    CollaborationRequest,
    ContentItem,
    DocumentChunk,
    Event,
    EventRegistration,
    FdpRegistration,
    RoleName,
    SavedCircuit,
    User,
)

router = APIRouter()

APPROVER_ROLES = {RoleName.HOD.value, RoleName.PRINCIPAL.value, RoleName.ADMIN.value}
FDP_ADMIN_ROLES = {RoleName.ADMIN.value, RoleName.COORDINATOR.value, RoleName.HOD.value}


class RegisterRequest(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    full_name: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=8, max_length=128)
    role: RoleName = RoleName.STUDENT


class LoginRequest(BaseModel):
    email: str
    password: str


class CircuitCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    qubits: int = Field(ge=1, le=10)
    gates: list[dict]


class EventCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    event_type: str
    event_date: str
    venue: str


class RegistrationCreate(BaseModel):
    participant_email: str
    participant_name: str


class FdpRegistrationCreate(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    email: str = Field(min_length=5, max_length=255)
    phone: str = Field(min_length=7, max_length=32)
    designation: str = Field(min_length=2, max_length=120)
    department: str = Field(min_length=2, max_length=120)
    institution: str = Field(min_length=2, max_length=255)
    consent: bool


class ContentCreate(BaseModel):
    slug: str
    title: str
    body: str


class CollaborationCreate(BaseModel):
    applicant_name: str = Field(min_length=1, max_length=255)
    organization: str = Field(min_length=1, max_length=255)
    proposal: str = Field(min_length=1, max_length=2000)


class AssistantQuery(BaseModel):
    question: str = Field(min_length=1, max_length=500)


def _require_session(request: Request) -> dict:
    session = get_current_session(request)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    return session


@router.get("/health")
def health_check():
    return {
        "status": "ok",
        "app": settings.app_name,
        "flags": {
            "campx_sso": settings.enable_campx_sso,
            "sandbox": settings.enable_sandbox,
            "ai_assistant": settings.enable_ai_assistant,
        },
    }


@router.post("/auth/register", status_code=status.HTTP_201_CREATED)
def register_user(payload: RegisterRequest, response: Response, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    user = User(
        email=payload.email.lower(),
        full_name=payload.full_name,
        role=payload.role.value,
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_session_token(user.id, user.email, user.role)
    response.set_cookie(
        key="nexus_session",
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.environment == "production",
        max_age=86400,
    )
    return {
        "token": token,
        "user": {"id": user.id, "email": user.email, "full_name": user.full_name, "role": user.role},
    }


@router.post("/auth/login")
def login_user(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_session_token(user.id, user.email, user.role)
    response.set_cookie(
        key="nexus_session",
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.environment == "production",
        max_age=86400,
    )
    return {
        "token": token,
        "user": {"id": user.id, "email": user.email, "full_name": user.full_name, "role": user.role},
    }


@router.post("/auth/logout")
def logout_user(response: Response):
    response.delete_cookie("nexus_session")
    return {"status": "logged_out"}


@router.get("/auth/me")
def current_user(request: Request, db: Session = Depends(get_db)):
    session = get_current_session(request)
    if not session:
        return {"authenticated": False, "role": RoleName.VISITOR.value}
    user = db.query(User).filter(User.id == session["uid"]).first()
    if not user:
        return {"authenticated": False, "role": RoleName.VISITOR.value}
    return {
        "authenticated": True,
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
    }


@router.get("/campx/status")
def campx_workspace_status():
    if not settings.enable_campx_sso:
        return {"enabled": False, "message": "CampX SSO & workspace adapter is behind feature switch."}
    return {"enabled": True, "workspace": "MVSR-IT-Quantum-Nexus"}


@router.post("/fdp/registrations", status_code=status.HTTP_201_CREATED)
def submit_fdp_registration(
    payload: FdpRegistrationCreate, request: Request, db: Session = Depends(get_db)
):
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"fdp:{client_ip}", max_requests=10, window_seconds=60)

    if not payload.consent:
        raise HTTPException(
            status_code=422, detail="Consent is required to submit FDP registration."
        )
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", payload.email):
        raise HTTPException(status_code=422, detail="Please enter a valid email address.")

    normalized_email = payload.email.strip().lower()
    existing = db.query(FdpRegistration).filter(FdpRegistration.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=409, detail="This email is already registered for the FDP."
        )

    reg = FdpRegistration(
        name=payload.name.strip(),
        email=normalized_email,
        phone=payload.phone.strip(),
        designation=payload.designation.strip(),
        department=payload.department.strip(),
        institution=payload.institution.strip(),
        consent=True,
    )
    db.add(reg)
    db.commit()
    db.refresh(reg)
    return {"id": reg.id, "email": reg.email, "status": reg.status}


@router.get("/fdp/registrations")
def list_fdp_registrations(request: Request, db: Session = Depends(get_db)):
    session = _require_session(request)
    if session.get("role") not in FDP_ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Admin or Coordinator access required.")
    return db.query(FdpRegistration).order_by(FdpRegistration.id.desc()).all()


@router.get("/fdp/registrations.csv")
def export_fdp_registrations_csv(request: Request, db: Session = Depends(get_db)):
    session = _require_session(request)
    if session.get("role") not in FDP_ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Admin or Coordinator access required.")

    rows = db.query(FdpRegistration).order_by(FdpRegistration.id.asc()).all()
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        ["ID", "Name", "Email", "Phone", "Designation", "Department", "Institution", "Status", "Created At"]
    )
    for r in rows:
        writer.writerow(
            [
                r.id,
                sanitize_csv_cell(r.name),
                sanitize_csv_cell(r.email),
                sanitize_csv_cell(r.phone),
                sanitize_csv_cell(r.designation),
                sanitize_csv_cell(r.department),
                sanitize_csv_cell(r.institution),
                sanitize_csv_cell(r.status),
                r.created_at.isoformat() if r.created_at else "",
            ]
        )
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=fdp_registrations.csv"},
    )


@router.get("/pages")
def list_published_pages(db: Session = Depends(get_db)):
    return (
        db.query(ContentItem)
        .filter(ContentItem.status == ApprovalStatus.PUBLISHED.value)
        .all()
    )


@router.post("/admin/content", status_code=status.HTTP_201_CREATED)
def create_content_draft(payload: ContentCreate, db: Session = Depends(get_db)):
    item = ContentItem(
        slug=payload.slug,
        title=payload.title,
        body=payload.body,
        status=ApprovalStatus.DRAFT.value,
    )
    db.add(item)
    db.add(
        DocumentChunk(
            slug=payload.slug,
            title=payload.title,
            chunk_text=payload.body,
            url=f"/learn#{payload.slug}",
        )
    )
    db.add(AuditLog(actor="system", action="create_draft", target=payload.slug))
    db.commit()
    db.refresh(item)
    return item


@router.post("/admin/approvals/{content_id}/advance")
def advance_content_status(
    content_id: int,
    request: Request,
    db: Session = Depends(get_db),
):
    session = _require_session(request)
    role = session.get("role")
    if role not in APPROVER_ROLES:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HoD, Principal, or Admin may advance approval status.",
        )

    item = db.query(ContentItem).filter(ContentItem.id == content_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Content item not found")

    order = [
        ApprovalStatus.DRAFT.value,
        ApprovalStatus.SUBMITTED.value,
        ApprovalStatus.APPROVED.value,
        ApprovalStatus.PUBLISHED.value,
    ]
    idx = order.index(item.status)
    if idx < len(order) - 1:
        item.status = order[idx + 1]
        db.add(AuditLog(actor=str(role), action=f"advance_to_{item.status}", target=item.slug))
        db.commit()
        db.refresh(item)
    return item


@router.get("/events")
def list_events(db: Session = Depends(get_db)):
    return db.query(Event).all()


@router.post("/events", status_code=status.HTTP_201_CREATED)
def create_event(payload: EventCreate, db: Session = Depends(get_db)):
    ev = Event(
        title=payload.title,
        event_type=payload.event_type,
        event_date=payload.event_date,
        venue=payload.venue,
    )
    db.add(ev)
    db.commit()
    db.refresh(ev)
    return ev


@router.post("/events/{event_id}/registrations", status_code=status.HTTP_201_CREATED)
def register_for_event(
    event_id: int, payload: RegistrationCreate, db: Session = Depends(get_db)
):
    ev = db.query(Event).filter(Event.id == event_id).first()
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")
    reg = EventRegistration(
        event_id=event_id,
        participant_email=payload.participant_email,
        participant_name=payload.participant_name,
    )
    db.add(reg)
    db.commit()
    db.refresh(reg)
    return reg


@router.get("/circuits")
def list_circuits(db: Session = Depends(get_db)):
    return db.query(SavedCircuit).order_by(SavedCircuit.id.desc()).all()


@router.post("/circuits", status_code=status.HTTP_201_CREATED)
def save_circuit(payload: CircuitCreate, db: Session = Depends(get_db)):
    circuit = SavedCircuit(
        title=payload.title, qubits=payload.qubits, gates=payload.gates
    )
    db.add(circuit)
    db.commit()
    db.refresh(circuit)
    return circuit


@router.get("/research/collaborations")
def list_collaborations(db: Session = Depends(get_db)):
    return db.query(CollaborationRequest).order_by(CollaborationRequest.id.desc()).all()


@router.post("/research/collaborations", status_code=status.HTTP_201_CREATED)
def submit_collaboration(payload: CollaborationCreate, db: Session = Depends(get_db)):
    req = CollaborationRequest(
        applicant_name=payload.applicant_name,
        organization=payload.organization,
        proposal=payload.proposal,
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return req


@router.post("/assistant/messages")
def ask_assistant(payload: AssistantQuery, request: Request, db: Session = Depends(get_db)):
    if not settings.enable_ai_assistant:
        raise HTTPException(status_code=503, detail="AI assistant is currently disabled")

    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"ai:{client_ip}", max_requests=20, window_seconds=60)

    q_lower = payload.question.lower()
    if any(term in q_lower for term in ("give me the answer to quiz", "solve this graded", "exam answer")):
        return {
            "answer": "I cannot solve graded quiz or assessment questions directly. Review the lesson theory and try the experiment in the Circuit Studio.",
            "citations": [],
        }

    published = (
        db.query(ContentItem)
        .filter(ContentItem.status == ApprovalStatus.PUBLISHED.value)
        .all()
    )
    q_words = set(re.findall(r"[a-z0-9]+", q_lower))
    matches = [
        item
        for item in published
        if any(w in (item.title + " " + item.body).lower() for w in q_words if len(w) > 3)
    ]

    if not matches:
        return {
            "answer": "I do not have an approved curriculum or resource source covering that question yet.",
            "citations": [],
        }

    top = matches[0]
    context_text = "\n\n".join(f"[{m.title}]: {m.body}" for m in matches[:3])
    answer_text = f"Based on approved notes in '{top.title}': {top.body[:240]}"

    if settings.llm_api_key:
        try:
            url = (
                f"https://generativelanguage.googleapis.com/v1beta/models/"
                f"{settings.llm_model}:generateContent?key={settings.llm_api_key}"
            )
            prompt = (
                "You are the MVSR Quantum Nexus Margin Assistant. Answer the student's question "
                "concisely using ONLY the approved sources below. Do not invent facts or solve "
                "graded quiz questions.\n\n"
                f"Sources:\n{context_text}\n\nQuestion: {payload.question}"
            )
            resp = httpx.post(
                url,
                json={"contents": [{"parts": [{"text": prompt}]}]},
                timeout=8.0,
            )
            if resp.status_code == 200:
                data = resp.json()
                text = (
                    data.get("candidates", [{}])[0]
                    .get("content", {})
                    .get("parts", [{}])[0]
                    .get("text", "")
                    .strip()
                )
                if text:
                    answer_text = text
        except Exception:
            pass

    return {
        "answer": answer_text,
        "citations": [
            {"slug": m.slug, "title": m.title, "url": f"/learn#{m.slug}"}
            for m in matches[:3]
        ],
    }
