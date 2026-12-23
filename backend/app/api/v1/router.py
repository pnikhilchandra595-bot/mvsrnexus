import csv
import io
import re
import secrets
from datetime import datetime, timezone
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
    CentralPost,
    Certificate,
    ChapterApplication,
    CollaborationRequest,
    ContentItem,
    DocumentChunk,
    Event,
    EventRegistration,
    FdpRegistration,
    HackathonTeam,
    RegistrationForm,
    RoleName,
    SavedCircuit,
    UnifiedRegistration,
    User,
    WorkshopSignup,
)

router = APIRouter()

APPROVER_ROLES = {RoleName.HOD.value, RoleName.PRINCIPAL.value, RoleName.ADMIN.value}
FDP_ADMIN_ROLES = {RoleName.ADMIN.value, RoleName.COORDINATOR.value, RoleName.HOD.value, RoleName.FACULTY.value}
JUDGE_ROLES = {RoleName.JUDGE.value, RoleName.ADMIN.value, RoleName.FACULTY.value, RoleName.COORDINATOR.value}


class RegisterRequest(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    full_name: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=8, max_length=128)
    role: RoleName = RoleName.STUDENT
    department_slug: str = Field(default="", max_length=64)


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
        department_slug=payload.department_slug.strip().lower(),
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


# ---------------------------------------------------------------------------
# DPDP Act: Self-service account & personal data deletion
# ---------------------------------------------------------------------------
@router.delete("/auth/me")
def delete_my_account(request: Request, response: Response, db: Session = Depends(get_db)):
    session = _require_session(request)
    email = session["email"].lower()
    db.query(FdpRegistration).filter(FdpRegistration.email == email).delete()
    db.query(WorkshopSignup).filter(WorkshopSignup.user_email == email).delete()
    db.query(ChapterApplication).filter(ChapterApplication.applicant_email == email).delete()
    db.query(User).filter(User.id == session["uid"]).delete()
    db.add(AuditLog(actor=email, action="dpdp_delete_account", target=email))
    db.commit()
    response.delete_cookie("nexus_session")
    return {"status": "deleted"}


# ---------------------------------------------------------------------------
# Workshops, Seat Limits, Attendance & Auto-Certificates
# ---------------------------------------------------------------------------
WORKSHOP_CATALOG = [
    {
        "slug": "qiskit-circuits-101",
        "title": "Hands-On Quantum Circuits with Qiskit",
        "date": "Proposed · Semester I",
        "venue": "IT Seminar Hall, MVSR",
        "capacity": 40,
        "materials_url": "/lab?preset=bell",
    },
    {
        "slug": "qml-variational-lab",
        "title": "Variational Quantum Classifiers Workshop",
        "date": "Proposed · Semester II",
        "venue": "Quantum Computing Lab",
        "capacity": 30,
        "materials_url": "/lab?preset=ghz",
    },
    {
        "slug": "pqc-cryptography-clinic",
        "title": "Post-Quantum Cryptography Migration Clinic",
        "date": "Proposed · Annual Symposium",
        "venue": "Auditorium Block",
        "capacity": 50,
        "materials_url": "/research",
    },
]


class WorkshopSignupRequest(BaseModel):
    user_name: str = Field(min_length=2, max_length=255)
    user_email: str = Field(min_length=5, max_length=255)


class WorkshopAttendanceRequest(BaseModel):
    user_email: str = Field(min_length=5, max_length=255)


def _issue_certificate(db: Session, name: str, email: str, programme_title: str) -> Certificate:
    code = f"MVSR-QN-{secrets.token_hex(4).upper()}"
    cert = Certificate(
        code=code,
        recipient_name=name,
        recipient_email=email.lower(),
        programme_title=programme_title,
    )
    db.add(cert)
    return cert


@router.get("/workshops")
def list_workshops(db: Session = Depends(get_db)):
    items = []
    for w in WORKSHOP_CATALOG:
        signups = db.query(WorkshopSignup).filter(WorkshopSignup.workshop_slug == w["slug"]).all()
        registered = sum(1 for s in signups if s.status in ("Registered", "Attended"))
        waitlisted = sum(1 for s in signups if s.status == "Waitlisted")
        items.append(
            {
                **w,
                "registered_count": registered,
                "waitlisted_count": waitlisted,
                "seats_left": max(0, w["capacity"] - registered),
                "signups": [
                    {
                        "id": s.id,
                        "user_name": s.user_name,
                        "user_email": s.user_email,
                        "status": s.status,
                    }
                    for s in signups
                ],
            }
        )
    return {"workshops": items}


@router.post("/workshops/{slug}/signup", status_code=status.HTTP_201_CREATED)
def signup_workshop(slug: str, payload: WorkshopSignupRequest, db: Session = Depends(get_db)):
    workshop = next((w for w in WORKSHOP_CATALOG if w["slug"] == slug), None)
    if not workshop:
        raise HTTPException(status_code=404, detail="Workshop not found.")

    existing = (
        db.query(WorkshopSignup)
        .filter(
            WorkshopSignup.workshop_slug == slug,
            WorkshopSignup.user_email == payload.user_email.lower(),
        )
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Already signed up for this workshop.")

    registered_count = (
        db.query(WorkshopSignup)
        .filter(
            WorkshopSignup.workshop_slug == slug,
            WorkshopSignup.status.in_(["Registered", "Attended"]),
        )
        .count()
    )
    assigned_status = "Waitlisted" if registered_count >= workshop["capacity"] else "Registered"

    signup = WorkshopSignup(
        workshop_slug=slug,
        workshop_title=workshop["title"],
        user_email=payload.user_email.lower(),
        user_name=payload.user_name,
        status=assigned_status,
    )
    db.add(signup)
    db.commit()
    db.refresh(signup)
    return {"id": signup.id, "status": signup.status, "workshop": workshop["title"]}


@router.post("/workshops/{slug}/attendance")
def mark_workshop_attendance(
    slug: str,
    payload: WorkshopAttendanceRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    session = _require_session(request)
    if session["role"] not in FDP_ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Faculty or Admin role required.")

    signup = (
        db.query(WorkshopSignup)
        .filter(
            WorkshopSignup.workshop_slug == slug,
            WorkshopSignup.user_email == payload.user_email.lower(),
        )
        .first()
    )
    if not signup:
        raise HTTPException(status_code=404, detail="Signup not found for this email.")

    signup.status = "Attended"
    signup.attended_at = datetime.now(timezone.utc)
    cert = _issue_certificate(db, signup.user_name, signup.user_email, signup.workshop_title)
    db.add(AuditLog(actor=session["email"], action="workshop_attendance", target=f"{slug}:{signup.user_email}"))
    db.commit()
    db.refresh(cert)
    return {"status": "Attended", "certificate_code": cert.code}


# ---------------------------------------------------------------------------
# Hackathons: Teams, Submissions, Judge Scoring & Leaderboard
# ---------------------------------------------------------------------------
class HackathonTeamCreate(BaseModel):
    team_name: str = Field(min_length=2, max_length=120)
    problem_statement: str = Field(min_length=3, max_length=255)
    members: list[str] = Field(min_length=1, max_length=5)


class HackathonSubmitRequest(BaseModel):
    submission_url: str = Field(min_length=5, max_length=500)
    submission_notes: str = Field(default="", max_length=1500)


class HackathonScoreRequest(BaseModel):
    score: int = Field(ge=0, le=100)


@router.get("/hackathons")
def list_hackathon_teams(db: Session = Depends(get_db)):
    teams = (
        db.query(HackathonTeam)
        .order_by(HackathonTeam.score.desc().nullslast(), HackathonTeam.created_at.asc())
        .all()
    )
    return {
        "teams": [
            {
                "id": t.id,
                "team_name": t.team_name,
                "problem_statement": t.problem_statement,
                "members": t.members,
                "submission_url": t.submission_url,
                "submission_notes": t.submission_notes,
                "score": t.score,
                "judge_email": t.judge_email,
            }
            for t in teams
        ]
    }


@router.post("/hackathons/teams", status_code=status.HTTP_201_CREATED)
def create_hackathon_team(payload: HackathonTeamCreate, request: Request, db: Session = Depends(get_db)):
    _require_session(request)
    existing = db.query(HackathonTeam).filter(HackathonTeam.team_name == payload.team_name).first()
    if existing:
        raise HTTPException(status_code=409, detail="Team name already registered.")
    team = HackathonTeam(
        team_name=payload.team_name,
        problem_statement=payload.problem_statement,
        members=payload.members,
    )
    db.add(team)
    db.commit()
    db.refresh(team)
    return {"id": team.id, "team_name": team.team_name}


@router.post("/hackathons/teams/{team_id}/submit")
def submit_hackathon_project(
    team_id: int,
    payload: HackathonSubmitRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    _require_session(request)
    team = db.query(HackathonTeam).filter(HackathonTeam.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found.")
    team.submission_url = payload.submission_url
    team.submission_notes = payload.submission_notes
    db.commit()
    return {"id": team.id, "status": "submitted"}


@router.post("/hackathons/teams/{team_id}/score")
def score_hackathon_team(
    team_id: int,
    payload: HackathonScoreRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    session = _require_session(request)
    if session["role"] not in JUDGE_ROLES:
        raise HTTPException(status_code=403, detail="Judge, Faculty, or Admin role required.")
    team = db.query(HackathonTeam).filter(HackathonTeam.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found.")
    team.score = payload.score
    team.judge_email = session["email"]
    db.add(AuditLog(actor=session["email"], action="hackathon_score", target=f"{team.team_name}:{payload.score}"))
    db.commit()
    return {"id": team.id, "score": team.score}


# ---------------------------------------------------------------------------
# Certificates & Public Verification
# ---------------------------------------------------------------------------
class CertificateIssueRequest(BaseModel):
    recipient_name: str = Field(min_length=2, max_length=255)
    recipient_email: str = Field(min_length=5, max_length=255)
    programme_title: str = Field(min_length=3, max_length=255)


@router.get("/certificates/{code}")
def verify_certificate(code: str, db: Session = Depends(get_db)):
    cert = db.query(Certificate).filter(Certificate.code == code.strip().upper()).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate code not found.")
    return {
        "valid": True,
        "code": cert.code,
        "recipient_name": cert.recipient_name,
        "programme_title": cert.programme_title,
        "issued_at": cert.issued_at.isoformat(),
    }


@router.post("/admin/certificates", status_code=status.HTTP_201_CREATED)
def issue_certificate_admin(
    payload: CertificateIssueRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    session = _require_session(request)
    if session["role"] not in FDP_ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Faculty or Admin role required.")
    cert = _issue_certificate(db, payload.recipient_name, payload.recipient_email, payload.programme_title)
    db.add(AuditLog(actor=session["email"], action="issue_certificate", target=cert.code))
    db.commit()
    db.refresh(cert)
    return {"code": cert.code, "recipient_name": cert.recipient_name, "programme_title": cert.programme_title}


# ---------------------------------------------------------------------------
# Student Chapter Applications
# ---------------------------------------------------------------------------
class ChapterApplicationCreate(BaseModel):
    applicant_name: str = Field(min_length=2, max_length=255)
    applicant_email: str = Field(min_length=5, max_length=255)
    roll_number: str = Field(min_length=3, max_length=64)
    role_applied: str = Field(min_length=2, max_length=120)
    statement: str = Field(min_length=10, max_length=2000)


@router.get("/chapter/applications")
def list_chapter_applications(request: Request, db: Session = Depends(get_db)):
    session = _require_session(request)
    if session["role"] not in FDP_ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Faculty or Admin role required.")
    apps = db.query(ChapterApplication).order_by(ChapterApplication.created_at.desc()).all()
    return {
        "applications": [
            {
                "id": a.id,
                "applicant_name": a.applicant_name,
                "applicant_email": a.applicant_email,
                "roll_number": a.roll_number,
                "role_applied": a.role_applied,
                "statement": a.statement,
                "status": a.status,
            }
            for a in apps
        ]
    }


@router.post("/chapter/applications", status_code=status.HTTP_201_CREATED)
def submit_chapter_application(payload: ChapterApplicationCreate, db: Session = Depends(get_db)):
    app_row = ChapterApplication(
        applicant_name=payload.applicant_name,
        applicant_email=payload.applicant_email.lower(),
        roll_number=payload.roll_number,
        role_applied=payload.role_applied,
        statement=payload.statement,
    )
    db.add(app_row)
    db.commit()
    db.refresh(app_row)
    return {"id": app_row.id, "status": app_row.status}


# ---------------------------------------------------------------------------
# Central Posting System (Section 8.8)
# ---------------------------------------------------------------------------
ALLOWED_POST_TYPES = {"event", "workshop", "hackathon", "fdp", "news", "research", "industry", "library"}


class CentralPostCreate(BaseModel):
    post_type: str
    department_slug: str = Field(default="it", max_length=64)
    title: str = Field(min_length=3, max_length=255)
    description: str = Field(min_length=5, max_length=4000)
    event_date: str = Field(default="", max_length=64)
    attachment_url: str = Field(default="", max_length=500)
    registration_enabled: bool = False


class CentralPostStatusUpdate(BaseModel):
    status: str  # Published | Archived | Pending Approval


@router.get("/posts")
def list_posts(
    post_type: str | None = None,
    department_slug: str | None = None,
    include_all: bool = False,
    request: Request = None,  # type: ignore[assignment]
    db: Session = Depends(get_db),
):
    q = db.query(CentralPost)
    if post_type:
        q = q.filter(CentralPost.post_type == post_type)
    if department_slug:
        q = q.filter(CentralPost.department_slug == department_slug)
    session = get_current_session(request) if request else None
    is_staff = bool(session and session.get("role") in FDP_ADMIN_ROLES)
    if not (include_all and is_staff):
        q = q.filter(CentralPost.status == "Published")
    rows = q.order_by(CentralPost.created_at.desc()).all()
    return {
        "posts": [
            {
                "id": r.id,
                "post_type": r.post_type,
                "department_slug": r.department_slug,
                "title": r.title,
                "description": r.description,
                "event_date": r.event_date,
                "attachment_url": r.attachment_url,
                "registration_enabled": bool(r.registration_enabled),
                "author_email": r.author_email,
                "status": r.status,
                "approved_by": r.approved_by,
                "created_at": r.created_at.isoformat(),
            }
            for r in rows
        ]
    }


@router.post("/posts", status_code=status.HTTP_201_CREATED)
def create_central_post(payload: CentralPostCreate, request: Request, db: Session = Depends(get_db)):
    session = _require_session(request)
    if payload.post_type not in ALLOWED_POST_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported post_type.")
    if payload.attachment_url and not (
        payload.attachment_url.startswith("https://") or payload.attachment_url.startswith("/")
    ):
        raise HTTPException(status_code=400, detail="Attachment URL must start with https:// or /.")

    dept = payload.department_slug.strip().lower() or "it"
    user = db.query(User).filter(User.id == session["uid"]).first()
    if user and user.role == RoleName.COORDINATOR.value and user.department_slug and user.department_slug != dept:
        raise HTTPException(
            status_code=403,
            detail=f"Coordinator can only post for their assigned department ({user.department_slug}).",
        )

    is_staff = session["role"] in FDP_ADMIN_ROLES
    initial_status = "Published" if is_staff else "Pending Approval"
    post = CentralPost(
        post_type=payload.post_type,
        department_slug=dept,
        title=payload.title,
        description=payload.description,
        event_date=payload.event_date,
        attachment_url=payload.attachment_url,
        registration_enabled=1 if payload.registration_enabled else 0,
        author_email=session["email"],
        status=initial_status,
        approved_by=session["email"] if is_staff else None,
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return {"id": post.id, "status": post.status, "title": post.title, "department_slug": post.department_slug}


@router.patch("/posts/{post_id}/status")
def update_central_post_status(
    post_id: int,
    payload: CentralPostStatusUpdate,
    request: Request,
    db: Session = Depends(get_db),
):
    session = _require_session(request)
    if session["role"] not in FDP_ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Faculty or Admin role required.")
    if payload.status not in {"Published", "Archived", "Pending Approval", "Draft"}:
        raise HTTPException(status_code=400, detail="Invalid post status.")
    post = db.query(CentralPost).filter(CentralPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found.")

    user = db.query(User).filter(User.id == session["uid"]).first()
    if (
        user
        and user.role == RoleName.COORDINATOR.value
        and user.department_slug
        and user.department_slug != post.department_slug
    ):
        raise HTTPException(
            status_code=403,
            detail=f"Coordinator can only approve posts in {user.department_slug}.",
        )

    post.status = payload.status
    if payload.status == "Published":
        post.approved_by = session["email"]
    db.add(AuditLog(actor=session["email"], action="post_status", target=f"{post.id}:{payload.status}"))
    db.commit()
    return {"id": post.id, "status": post.status}


# ---------------------------------------------------------------------------
# Participation Reports (Section 8.7)
# ---------------------------------------------------------------------------
@router.get("/admin/reports")
def admin_participation_reports(request: Request, db: Session = Depends(get_db)):
    session = _require_session(request)
    if session["role"] not in FDP_ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Faculty or Admin role required.")
    return {
        "fdp_registrations": db.query(FdpRegistration).count(),
        "workshop_signups": db.query(WorkshopSignup).count(),
        "workshop_attended": db.query(WorkshopSignup).filter(WorkshopSignup.status == "Attended").count(),
        "hackathon_teams": db.query(HackathonTeam).count(),
        "chapter_applications": db.query(ChapterApplication).count(),
        "certificates_issued": db.query(Certificate).count(),
        "published_posts": db.query(CentralPost).filter(CentralPost.status == "Published").count(),
        "pending_posts": db.query(CentralPost).filter(CentralPost.status == "Pending Approval").count(),
    }


# ---------------------------------------------------------------------------
# Departments & Clubs Catalog (with scoped posts & registration forms)
# ---------------------------------------------------------------------------
DEPARTMENTS_CATALOG = [
    {"slug": "it", "name": "Information Technology (IT)", "kind": "department", "lead": "HoD IT & Quantum Nexus Team", "summary": "Host department for MVSR Quantum Nexus, QUANTUM 360 FDP, and QML research."},
    {"slug": "cse", "name": "Computer Science & Engineering (CSE)", "kind": "department", "lead": "Proposed · To be nominated", "summary": "Algorithms, AI/ML, and high-performance computing initiatives."},
    {"slug": "ece", "name": "Electronics & Communication (ECE)", "kind": "department", "lead": "Proposed · To be nominated", "summary": "Quantum hardware interfaces, FPGA control, and signal processing."},
    {"slug": "eee", "name": "Electrical & Electronics (EEE)", "kind": "department", "lead": "Proposed · To be nominated", "summary": "Smart grid optimization and quantum-inspired energy dispatch."},
    {"slug": "mech", "name": "Mechanical Engineering", "kind": "department", "lead": "Proposed · To be nominated", "summary": "Cryogenic systems, CAD, and computational mechanics."},
    {"slug": "civil", "name": "Civil Engineering", "kind": "department", "lead": "Proposed · To be nominated", "summary": "Infrastructure optimization and structural simulation."},
    {"slug": "quantum-club", "name": "MVSR Quantum Student Chapter", "kind": "club", "lead": "Student Chapter (Proposed)", "summary": "Peer Qiskit study jams, hackathons, and Circuit Studio labs."},
    {"slug": "ai-ml-club", "name": "AI & Quantum ML Club", "kind": "club", "lead": "Proposed · To be nominated", "summary": "Variational quantum circuits, PennyLane, and Kaggle sprints."},
    {"slug": "cyber-club", "name": "Cybersecurity & Post-Quantum Club", "kind": "club", "lead": "Proposed · To be nominated", "summary": "Lattice cryptography, BB84 QKD demos, and CTF events."},
]


@router.get("/departments")
def list_departments(db: Session = Depends(get_db)):
    result = []
    for d in DEPARTMENTS_CATALOG:
        post_count = db.query(CentralPost).filter(CentralPost.department_slug == d["slug"], CentralPost.status == "Published").count()
        form_count = db.query(RegistrationForm).filter(RegistrationForm.department_slug == d["slug"], RegistrationForm.is_open == 1).count()
        result.append({**d, "post_count": post_count, "open_registrations": form_count})
    return {"departments": result}


@router.get("/departments/{slug}")
def get_department_detail(slug: str, db: Session = Depends(get_db)):
    dept = next((d for d in DEPARTMENTS_CATALOG if d["slug"] == slug), None)
    if not dept:
        raise HTTPException(status_code=404, detail="Department or club not found.")
    posts = (
        db.query(CentralPost)
        .filter(CentralPost.department_slug == slug, CentralPost.status == "Published")
        .order_by(CentralPost.created_at.desc())
        .all()
    )
    forms = (
        db.query(RegistrationForm)
        .filter(RegistrationForm.department_slug == slug, RegistrationForm.is_open == 1)
        .order_by(RegistrationForm.created_at.desc())
        .all()
    )
    return {
        "department": dept,
        "posts": [
            {
                "id": p.id,
                "post_type": p.post_type,
                "title": p.title,
                "description": p.description,
                "event_date": p.event_date,
                "created_at": p.created_at.isoformat(),
            }
            for p in posts
        ],
        "forms": [_serialize_reg_form(db, f) for f in forms],
    }


# ---------------------------------------------------------------------------
# Unified "One Registration System" + "My Registrations"
# ---------------------------------------------------------------------------
class RegistrationFormCreate(BaseModel):
    slug: str = Field(min_length=2, max_length=120)
    title: str = Field(min_length=3, max_length=255)
    activity_type: str = Field(default="event", max_length=64)
    department_slug: str = Field(default="it", max_length=64)
    event_date: str = Field(default="Upcoming", max_length=64)
    seat_limit: int = Field(default=60, ge=1, le=5000)
    eligibility: str = Field(default="All MVSR Students & Faculty", max_length=255)
    extra_fields: list[dict] = Field(default_factory=list)


class UnifiedRegisterPayload(BaseModel):
    user_name: str = Field(min_length=2, max_length=255)
    user_email: str = Field(min_length=5, max_length=255)
    team_name: str = Field(default="", max_length=120)
    extra_answers: dict = Field(default_factory=dict)


class RegistrationEntryStatus(BaseModel):
    status: str  # Registered | Waitlisted | Approved | Attended | Rejected


def _serialize_reg_form(db: Session, form: RegistrationForm) -> dict:
    entries = db.query(UnifiedRegistration).filter(UnifiedRegistration.form_id == form.id).all()
    registered = sum(1 for e in entries if e.status in ("Registered", "Approved", "Attended"))
    waitlisted = sum(1 for e in entries if e.status == "Waitlisted")
    return {
        "id": form.id,
        "slug": form.slug,
        "title": form.title,
        "activity_type": form.activity_type,
        "department_slug": form.department_slug,
        "event_date": form.event_date,
        "seat_limit": form.seat_limit,
        "eligibility": form.eligibility,
        "extra_fields": form.extra_fields or [],
        "is_open": bool(form.is_open),
        "registered_count": registered,
        "waitlisted_count": waitlisted,
        "seats_left": max(0, form.seat_limit - registered),
    }


@router.get("/registrations/forms")
def list_registration_forms(department_slug: str | None = None, db: Session = Depends(get_db)):
    q = db.query(RegistrationForm).filter(RegistrationForm.is_open == 1)
    if department_slug:
        q = q.filter(RegistrationForm.department_slug == department_slug)
    forms = q.order_by(RegistrationForm.created_at.desc()).all()
    return {"forms": [_serialize_reg_form(db, f) for f in forms]}


@router.post("/registrations/forms", status_code=status.HTTP_201_CREATED)
def create_registration_form(payload: RegistrationFormCreate, request: Request, db: Session = Depends(get_db)):
    session = _require_session(request)
    if session["role"] not in FDP_ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Coordinator, Faculty, or Admin role required.")

    dept = payload.department_slug.strip().lower() or "it"
    user = db.query(User).filter(User.id == session["uid"]).first()
    if user and user.role == RoleName.COORDINATOR.value and user.department_slug and user.department_slug != dept:
        raise HTTPException(
            status_code=403,
            detail=f"Coordinator can only create registration forms for {user.department_slug}.",
        )

    existing = db.query(RegistrationForm).filter(RegistrationForm.slug == payload.slug.strip().lower()).first()
    if existing:
        raise HTTPException(status_code=409, detail="A registration form with this slug already exists.")

    form = RegistrationForm(
        slug=payload.slug.strip().lower(),
        title=payload.title,
        activity_type=payload.activity_type,
        department_slug=dept,
        event_date=payload.event_date,
        seat_limit=payload.seat_limit,
        eligibility=payload.eligibility,
        extra_fields=payload.extra_fields,
        created_by=session["email"],
    )
    db.add(form)
    db.commit()
    db.refresh(form)
    return _serialize_reg_form(db, form)


@router.post("/registrations/forms/{slug}/register", status_code=status.HTTP_201_CREATED)
def register_unified_activity(slug: str, payload: UnifiedRegisterPayload, db: Session = Depends(get_db)):
    form = db.query(RegistrationForm).filter(RegistrationForm.slug == slug, RegistrationForm.is_open == 1).first()
    if not form:
        raise HTTPException(status_code=404, detail="Open registration form not found.")

    email = payload.user_email.strip().lower()
    dup = (
        db.query(UnifiedRegistration)
        .filter(UnifiedRegistration.form_id == form.id, UnifiedRegistration.user_email == email)
        .first()
    )
    if dup:
        raise HTTPException(status_code=409, detail="You have already registered for this activity.")

    active_count = (
        db.query(UnifiedRegistration)
        .filter(
            UnifiedRegistration.form_id == form.id,
            UnifiedRegistration.status.in_(["Registered", "Approved", "Attended"]),
        )
        .count()
    )
    assigned_status = "Waitlisted" if active_count >= form.seat_limit else "Registered"

    entry = UnifiedRegistration(
        form_id=form.id,
        user_email=email,
        user_name=payload.user_name.strip(),
        team_name=payload.team_name.strip(),
        extra_answers=payload.extra_answers,
        status=assigned_status,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return {"id": entry.id, "status": entry.status, "title": form.title}


@router.get("/registrations/forms/{slug}/entries")
def list_form_entries(slug: str, request: Request, db: Session = Depends(get_db)):
    session = _require_session(request)
    if session["role"] not in FDP_ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Coordinator, Faculty, or Admin role required.")
    form = db.query(RegistrationForm).filter(RegistrationForm.slug == slug).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found.")
    entries = db.query(UnifiedRegistration).filter(UnifiedRegistration.form_id == form.id).all()
    return {
        "entries": [
            {
                "id": e.id,
                "user_name": e.user_name,
                "user_email": e.user_email,
                "team_name": e.team_name,
                "extra_answers": e.extra_answers,
                "status": e.status,
            }
            for e in entries
        ]
    }


@router.patch("/registrations/entries/{entry_id}")
def update_registration_entry_status(
    entry_id: int,
    payload: RegistrationEntryStatus,
    request: Request,
    db: Session = Depends(get_db),
):
    session = _require_session(request)
    if session["role"] not in FDP_ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Coordinator, Faculty, or Admin role required.")
    if payload.status not in {"Registered", "Waitlisted", "Approved", "Attended", "Rejected"}:
        raise HTTPException(status_code=400, detail="Invalid registration status.")
    entry = db.query(UnifiedRegistration).filter(UnifiedRegistration.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found.")
    entry.status = payload.status
    db.commit()
    return {"id": entry.id, "status": entry.status}


@router.get("/me/registrations")
def my_all_registrations(request: Request, db: Session = Depends(get_db)):
    session = _require_session(request)
    email = session["email"].lower()

    items: list[dict] = []

    # 1. Unified registrations
    uni_rows = (
        db.query(UnifiedRegistration, RegistrationForm)
        .join(RegistrationForm, UnifiedRegistration.form_id == RegistrationForm.id)
        .filter(UnifiedRegistration.user_email == email)
        .all()
    )
    for entry, form in uni_rows:
        items.append(
            {
                "category": form.activity_type,
                "title": form.title,
                "department_slug": form.department_slug,
                "date": form.event_date,
                "status": entry.status,
                "href": f"/departments/{form.department_slug}",
            }
        )

    # 2. FDP registrations
    for fdp in db.query(FdpRegistration).filter(FdpRegistration.email == email).all():
        items.append(
            {
                "category": "fdp",
                "title": "QUANTUM 360: 5-Day FDP",
                "department_slug": "it",
                "date": "Proposed",
                "status": fdp.status,
                "href": "/events",
            }
        )

    # 3. Workshop signups
    for ws in db.query(WorkshopSignup).filter(WorkshopSignup.user_email == email).all():
        items.append(
            {
                "category": "workshop",
                "title": ws.workshop_title,
                "department_slug": "it",
                "date": "Proposed",
                "status": ws.status,
                "href": "/workshops",
            }
        )

    # 4. Chapter applications
    for ch in db.query(ChapterApplication).filter(ChapterApplication.applicant_email == email).all():
        items.append(
            {
                "category": "student-chapter",
                "title": f"Student Chapter: {ch.role_applied}",
                "department_slug": "quantum-club",
                "date": "Application",
                "status": ch.status,
                "href": "/student-chapter",
            }
        )

    return {"registrations": items}
