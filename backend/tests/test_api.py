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
