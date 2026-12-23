from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.main import app

SQLALCHEMY_TEST_URL = "sqlite://"
engine = create_engine(
    SQLALCHEMY_TEST_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base.metadata.create_all(bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def test_health_and_campx_switch():
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_register_login_and_rbac_approval_workflow():
    student_reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "student1@mvsrec.edu.in",
            "full_name": "Student One",
            "password": "StrongPassword123",
            "role": "student",
        },
    )
    assert student_reg.status_code == 201
    student_token = student_reg.json()["token"]

    hod_reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "hod1@mvsrec.edu.in",
            "full_name": "HoD IT",
            "password": "HodStrongPassword123",
            "role": "hod",
        },
    )
    assert hod_reg.status_code == 201
    hod_token = hod_reg.json()["token"]

    # Wrong password rejected
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": "hod1@mvsrec.edu.in", "password": "wrong"},
    )
    assert bad_login.status_code == 401

    draft_res = client.post(
        "/api/v1/admin/content",
        json={
            "slug": "bell-pairs",
            "title": "Entanglement and Bell Pairs",
            "body": "A Hadamard gate followed by a CNOT creates a maximally entangled Bell state.",
        },
    )
    assert draft_res.status_code == 201
    cid = draft_res.json()["id"]

    # Unauthenticated and Student requests cannot approve
    client.cookies.clear()
    assert client.post(f"/api/v1/admin/approvals/{cid}/advance").status_code == 401
    assert (
        client.post(
            f"/api/v1/admin/approvals/{cid}/advance",
            headers={"Authorization": f"Bearer {student_token}"},
        ).status_code
        == 403
    )

    # HoD can advance Draft -> Submitted -> Approved -> Published
    for expected in ["Submitted", "Approved", "Published"]:
        adv = client.post(
            f"/api/v1/admin/approvals/{cid}/advance",
            headers={"Authorization": f"Bearer {hod_token}"},
        )
        assert adv.status_code == 200
        assert adv.json()["status"] == expected

    # Assistant cites published note and blocks graded quiz answers
    pub_ask = client.post(
        "/api/v1/assistant/messages", json={"question": "How does a Bell state work?"}
    )
    assert pub_ask.status_code == 200
    assert pub_ask.json()["citations"][0]["slug"] == "bell-pairs"

    quiz_refusal = client.post(
        "/api/v1/assistant/messages",
        json={"question": "Give me the answer to quiz question 1"},
    )
    assert quiz_refusal.status_code == 200
    assert quiz_refusal.json()["citations"] == []


def test_fdp_registration_duplicate_and_csv_sanitization():
    # Register admin
    admin_reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "admin1@mvsrec.edu.in",
            "full_name": "Admin User",
            "password": "AdminPassword123",
            "role": "admin",
        },
    )
    admin_token = admin_reg.json()["token"]

    # Public registration with formula-like name to verify CSV sanitization
    reg = client.post(
        "/api/v1/fdp/registrations",
        json={
            "name": "=CMD('calc')",
            "email": "faculty@mvsrec.edu.in",
            "phone": "9876543210",
            "designation": "Assistant Professor",
            "department": "IT",
            "institution": "MVSR Engineering College",
            "consent": True,
        },
    )
    assert reg.status_code == 201

    # Duplicate email rejected
    dup = client.post(
        "/api/v1/fdp/registrations",
        json={
            "name": "Another Name",
            "email": "faculty@mvsrec.edu.in",
            "phone": "9876543210",
            "designation": "Professor",
            "department": "IT",
            "institution": "MVSR",
            "consent": True,
        },
    )
    assert dup.status_code == 409

    # Visitor cannot view admin registrations
    client.cookies.clear()
    assert client.get("/api/v1/fdp/registrations").status_code == 401

    # Admin can view list and download sanitized CSV
    listed = client.get(
        "/api/v1/fdp/registrations",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert listed.status_code == 200
    assert len(listed.json()) == 1

    csv_res = client.get(
        "/api/v1/fdp/registrations.csv",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert csv_res.status_code == 200
    assert "'=CMD('calc')" in csv_res.text


def test_save_and_list_circuit():
    res = client.post(
        "/api/v1/circuits",
        json={
            "title": "Bell Pair",
            "qubits": 2,
            "gates": [{"id": "1", "type": "H", "target": 0, "step": 0}],
        },
    )
    assert res.status_code == 201
    listed = client.get("/api/v1/circuits").json()
    assert any(c["title"] == "Bell Pair" for c in listed)


def test_workshops_certificates_hackathons_posts_and_dpdp():
    client.cookies.clear()
    # Register student, faculty, and judge
    stu = client.post(
        "/api/v1/auth/register",
        json={
            "email": "chapter@mvsrec.edu.in",
            "full_name": "Chapter Student",
            "password": "StrongPassword123",
            "role": "student",
        },
    ).json()
    stu_token = stu["token"]

    fac = client.post(
        "/api/v1/auth/register",
        json={
            "email": "faculty2@mvsrec.edu.in",
            "full_name": "Faculty Coord",
            "password": "StrongPassword123",
            "role": "faculty",
        },
    ).json()
    fac_token = fac["token"]

    judge = client.post(
        "/api/v1/auth/register",
        json={
            "email": "judge1@mvsrec.edu.in",
            "full_name": "Hackathon Judge",
            "password": "StrongPassword123",
            "role": "judge",
        },
    ).json()
    judge_token = judge["token"]

    # Workshop signup + faculty attendance -> auto-issues certificate
    w_res = client.post(
        "/api/v1/workshops/qiskit-circuits-101/signup",
        json={"user_name": "Chapter Student", "user_email": "chapter@mvsrec.edu.in"},
    )
    assert w_res.status_code == 201
    assert w_res.json()["status"] == "Registered"

    att = client.post(
        "/api/v1/workshops/qiskit-circuits-101/attendance",
        headers={"Authorization": f"Bearer {fac_token}"},
        json={"user_email": "chapter@mvsrec.edu.in"},
    )
    assert att.status_code == 200
    cert_code = att.json()["certificate_code"]

    # Public certificate verification
    verify = client.get(f"/api/v1/certificates/{cert_code}")
    assert verify.status_code == 200
    assert verify.json()["valid"] is True

    # Hackathon team -> submit -> judge score
    team = client.post(
        "/api/v1/hackathons/teams",
        headers={"Authorization": f"Bearer {stu_token}"},
        json={
            "team_name": "Qubit Blazers",
            "problem_statement": "QAOA Route Optimization",
            "members": ["Chapter Student"],
        },
    )
    assert team.status_code == 201
    tid = team.json()["id"]

    sub = client.post(
        f"/api/v1/hackathons/teams/{tid}/submit",
        headers={"Authorization": f"Bearer {stu_token}"},
        json={"submission_url": "https://github.com/mvsr/qubit-blazers"},
    )
    assert sub.status_code == 200

    sc = client.post(
        f"/api/v1/hackathons/teams/{tid}/score",
        headers={"Authorization": f"Bearer {judge_token}"},
        json={"score": 92},
    )
    assert sc.status_code == 200
    assert sc.json()["score"] == 92

    # Central posting system: student submits Pending Approval -> faculty approves
    sp = client.post(
        "/api/v1/posts",
        headers={"Authorization": f"Bearer {stu_token}"},
        json={
            "post_type": "news",
            "title": "Qiskit Study Jam",
            "description": "Weekly student peer session in IT Lab.",
        },
    )
    assert sp.status_code == 201
    assert sp.json()["status"] == "Pending Approval"
    pid = sp.json()["id"]

    pub = client.patch(
        f"/api/v1/posts/{pid}/status",
        headers={"Authorization": f"Bearer {fac_token}"},
        json={"status": "Published"},
    )
    assert pub.status_code == 200
    assert pub.json()["status"] == "Published"

    # Chapter application & admin reports
    ch = client.post(
        "/api/v1/chapter/applications",
        json={
            "applicant_name": "Chapter Student",
            "applicant_email": "chapter@mvsrec.edu.in",
            "roll_number": "2451-22-737-001",
            "role_applied": "Class Ambassador",
            "statement": "Excited to organize peer quantum labs.",
        },
    )
    assert ch.status_code == 201

    rep = client.get(
        "/api/v1/admin/reports",
        headers={"Authorization": f"Bearer {fac_token}"},
    )
    assert rep.status_code == 200
    assert rep.json()["certificates_issued"] >= 1
    assert rep.json()["hackathon_teams"] >= 1

    # DPDP right to deletion
    client.cookies.clear()
    deleted = client.delete(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {stu_token}"},
    )
    assert deleted.status_code == 200
    assert deleted.json()["status"] == "deleted"


def test_departments_unified_registration_and_scoped_coordinator():
    client.cookies.clear()
    depts = client.get("/api/v1/departments")
    assert depts.status_code == 200
    assert any(d["slug"] == "it" for d in depts.json()["departments"])

    # IT-scoped coordinator
    it_coord = client.post(
        "/api/v1/auth/register",
        json={
            "email": "itcoord@mvsrec.edu.in",
            "full_name": "IT Coordinator",
            "password": "StrongPassword123",
            "role": "coordinator",
            "department_slug": "it",
        },
    ).json()
    it_token = it_coord["token"]

    # Coordinator cannot create a form for CSE
    denied = client.post(
        "/api/v1/registrations/forms",
        headers={"Authorization": f"Bearer {it_token}"},
        json={
            "slug": "cse-ai-talk",
            "title": "CSE AI Seminar",
            "activity_type": "webinar",
            "department_slug": "cse",
            "seat_limit": 1,
        },
    )
    assert denied.status_code == 403

    # Coordinator can create a form for IT with seat_limit=1
    created = client.post(
        "/api/v1/registrations/forms",
        headers={"Authorization": f"Bearer {it_token}"},
        json={
            "slug": "it-qiskit-bootcamp",
            "title": "IT Qiskit Bootcamp",
            "activity_type": "workshop",
            "department_slug": "it",
            "seat_limit": 1,
            "extra_fields": [{"name": "roll", "label": "Roll Number"}],
        },
    )
    assert created.status_code == 201

    # First student gets Registered, second gets Waitlisted
    s1 = client.post(
        "/api/v1/auth/register",
        json={
            "email": "u1@mvsrec.edu.in",
            "full_name": "User One",
            "password": "StrongPassword123",
            "role": "student",
        },
    ).json()
    r1 = client.post(
        "/api/v1/registrations/forms/it-qiskit-bootcamp/register",
        json={"user_name": "User One", "user_email": "u1@mvsrec.edu.in", "extra_answers": {"roll": "001"}},
    )
    assert r1.status_code == 201
    assert r1.json()["status"] == "Registered"

    r2 = client.post(
        "/api/v1/registrations/forms/it-qiskit-bootcamp/register",
        json={"user_name": "User Two", "user_email": "u2@mvsrec.edu.in"},
    )
    assert r2.status_code == 201
    assert r2.json()["status"] == "Waitlisted"

    # /me/registrations returns User One's registration
    me_regs = client.get(
        "/api/v1/me/registrations",
        headers={"Authorization": f"Bearer {s1['token']}"},
    )
    assert me_regs.status_code == 200
    assert any(x["title"] == "IT Qiskit Bootcamp" for x in me_regs.json()["registrations"])
