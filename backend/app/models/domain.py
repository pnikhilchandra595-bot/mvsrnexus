from datetime import datetime, timezone
from enum import Enum
from sqlalchemy import DateTime, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class RoleName(str, Enum):
    VISITOR = "visitor"
    STUDENT = "student"
    FACULTY = "faculty"
    COORDINATOR = "coordinator"
    JUDGE = "judge"
    HOD = "hod"
    PRINCIPAL = "principal"
    ADMIN = "admin"
    EXTERNAL_RESEARCHER = "external_researcher"


class ApprovalStatus(str, Enum):
    DRAFT = "Draft"
    SUBMITTED = "Submitted"
    APPROVED = "Approved"
    PUBLISHED = "Published"


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(50), default=RoleName.STUDENT.value)
    department_slug: Mapped[str] = mapped_column(String(64), default="")
    password_hash: Mapped[str] = mapped_column(String(255), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class ContentItem(Base):
    __tablename__ = "content_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    body: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(32), default=ApprovalStatus.DRAFT.value)
    author_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Event(Base):
    __tablename__ = "events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    event_type: Mapped[str] = mapped_column(String(64))
    event_date: Mapped[str] = mapped_column(String(32))
    venue: Mapped[str] = mapped_column(String(255))
    status: Mapped[str] = mapped_column(String(64), default="Upcoming")


class EventRegistration(Base):
    __tablename__ = "event_registrations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    event_id: Mapped[int] = mapped_column(ForeignKey("events.id"), index=True)
    participant_email: Mapped[str] = mapped_column(String(255))
    participant_name: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class SavedCircuit(Base):
    __tablename__ = "saved_circuits"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    qubits: Mapped[int] = mapped_column(Integer)
    gates: Mapped[list] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    actor: Mapped[str] = mapped_column(String(255))
    action: Mapped[str] = mapped_column(String(120))
    target: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class CollaborationRequest(Base):
    __tablename__ = "collaboration_requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    applicant_name: Mapped[str] = mapped_column(String(255))
    organization: Mapped[str] = mapped_column(String(255))
    proposal: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(64), default="Submitted")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class FdpRegistration(Base):
    __tablename__ = "fdp_registrations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    phone: Mapped[str] = mapped_column(String(32))
    designation: Mapped[str] = mapped_column(String(120))
    department: Mapped[str] = mapped_column(String(120))
    institution: Mapped[str] = mapped_column(String(255))
    consent: Mapped[bool] = mapped_column(Integer, default=1)
    status: Mapped[str] = mapped_column(String(32), default="Registered")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(120), index=True)
    title: Mapped[str] = mapped_column(String(255))
    chunk_text: Mapped[str] = mapped_column(Text)
    url: Mapped[str] = mapped_column(String(255), default="/learn")


class WorkshopSignup(Base):
    __tablename__ = "workshop_signups"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    workshop_slug: Mapped[str] = mapped_column(String(120), index=True)
    workshop_title: Mapped[str] = mapped_column(String(255))
    user_email: Mapped[str] = mapped_column(String(255), index=True)
    user_name: Mapped[str] = mapped_column(String(255))
    status: Mapped[str] = mapped_column(String(32), default="Registered")
    attended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class HackathonTeam(Base):
    __tablename__ = "hackathon_teams"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    team_name: Mapped[str] = mapped_column(String(120), unique=True, index=True)
    problem_statement: Mapped[str] = mapped_column(String(255))
    members: Mapped[list] = mapped_column(JSON, default=list)
    submission_url: Mapped[str] = mapped_column(String(500), default="")
    submission_notes: Mapped[str] = mapped_column(Text, default="")
    score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    judge_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Certificate(Base):
    __tablename__ = "certificates"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    recipient_name: Mapped[str] = mapped_column(String(255))
    recipient_email: Mapped[str] = mapped_column(String(255), index=True)
    programme_title: Mapped[str] = mapped_column(String(255))
    issued_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class ChapterApplication(Base):
    __tablename__ = "chapter_applications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    applicant_name: Mapped[str] = mapped_column(String(255))
    applicant_email: Mapped[str] = mapped_column(String(255), index=True)
    roll_number: Mapped[str] = mapped_column(String(64))
    role_applied: Mapped[str] = mapped_column(String(120))
    statement: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(32), default="Submitted")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class CentralPost(Base):
    __tablename__ = "central_posts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    post_type: Mapped[str] = mapped_column(String(64), index=True)
    department_slug: Mapped[str] = mapped_column(String(64), default="it", index=True)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    event_date: Mapped[str] = mapped_column(String(64), default="")
    attachment_url: Mapped[str] = mapped_column(String(500), default="")
    registration_enabled: Mapped[bool] = mapped_column(Integer, default=0)
    author_email: Mapped[str] = mapped_column(String(255), default="")
    status: Mapped[str] = mapped_column(String(32), default="Pending Approval")
    approved_by: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class RegistrationForm(Base):
    __tablename__ = "registration_forms"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    activity_type: Mapped[str] = mapped_column(String(64), default="event")
    department_slug: Mapped[str] = mapped_column(String(64), default="it", index=True)
    event_date: Mapped[str] = mapped_column(String(64), default="")
    seat_limit: Mapped[int] = mapped_column(Integer, default=60)
    eligibility: Mapped[str] = mapped_column(String(255), default="All MVSR Students & Faculty")
    extra_fields: Mapped[list] = mapped_column(JSON, default=list)
    is_open: Mapped[bool] = mapped_column(Integer, default=1)
    created_by: Mapped[str] = mapped_column(String(255), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class UnifiedRegistration(Base):
    __tablename__ = "unified_registrations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    form_id: Mapped[int] = mapped_column(ForeignKey("registration_forms.id"), index=True)
    user_email: Mapped[str] = mapped_column(String(255), index=True)
    user_name: Mapped[str] = mapped_column(String(255))
    team_name: Mapped[str] = mapped_column(String(120), default="")
    extra_answers: Mapped[dict] = mapped_column(JSON, default=dict)
    status: Mapped[str] = mapped_column(String(32), default="Registered")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
