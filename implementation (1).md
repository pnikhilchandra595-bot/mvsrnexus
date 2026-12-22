# MVSR Quantum Nexus: Complete Implementation Plan

All roadmap phases (month 1 through month 12) merged into one release. Planning only, nothing built yet.
Rough estimate: **16 weeks with 6 developers**, assuming approvals and content arrive on time.

## 1. Project summary

A proposed quantum research and innovation forum from the Department of IT, MVSR Engineering College, Hyderabad. The platform combines a public site, member portal, admin CMS, learning hub, virtual lab, research repository and AI assistant. Long-term goal: a Centre of Excellence in quantum technologies.

## 2. Everything in the release

| Area | Features |
|---|---|
| Public site | Home, About (vision, mission, four verticals), concept explainers, classical vs quantum, applications, advisory boards, governance, media gallery, contact |
| Resources | Learning tools, digital library, textbooks, Indian and global ecosystem, search and filters, link health checks |
| Events | FDPs, talks, webinars, workshops, hackathons, summit page, registration, waitlist, attendance, certificates |
| Learning hub | Six-stage roadmap, lessons, quizzes, progress, nine proposed courses, certificates, internship applications |
| Virtual lab | Circuit composer, all draft experiments, Python notebooks with Qiskit, Cirq and PennyLane, worksheets, viva, assessment |
| Research | Twelve research groups, projects, publications, meeting reports, calls, collaboration requests |
| Member portal | Dashboards per role, approvals, notifications |
| Admin | Menus, banners, themes, content, users, roles, galleries, analytics, audit log |
| AI assistant | Learning help, coding help, research discovery, cited sources |
| Integration | CampX workspace and SSO, behind a switch until API access is approved |

## 3. Frontend

The full design is in `frontend.md`: a working quantum lab presented as a lab notebook, in frost, deep teal, copper, brass, plum and helium blue (needs approval, as it replaces the draft's colours).

Build: Next.js, TypeScript, Tailwind, SVG circuits, React Three Fiber, Monaco and a Web Worker simulator. It includes the living hero circuit, 3D cryostat navigator, circuit studio, time scrubber, noise toggle, learning map, command search and margin assistant.

Routes: `/`, `/about`, `/foundations`, `/advisory`, `/events`, `/resources`, `/library`, `/ecosystem`, `/gallery`, `/learn`, `/courses`, `/lab`, `/research`, `/publications`, `/dashboard`, `/internships`, `/admin`.

## 4. Backend

### 4.1 Architecture

```
Browser -> Nginx (TLS) -> Next.js
                       -> FastAPI -> PostgreSQL + pgvector
                                  -> Redis -> Celery workers
                                           -> Sandbox service -> isolated containers
                                  -> Object storage
                                  -> LLM provider (assistant)
                                  -> CampX adapter
```

A modular FastAPI application. Only the sandbox runs as a separate service.

### 4.2 Modules

`auth`, `users`, `content`, `media`, `resources`, `events`, `learning`, `assessment`, `certificates`, `lab`, `sandbox`, `research`, `advisory`, `notifications`, `assistant`, `analytics`, `audit`, `integrations`

### 4.3 Data model

| Domain | Tables |
|---|---|
| Identity | users, roles, user_roles, invites, sessions |
| Content | pages, content_versions, menus, banners, themes, media, approvals |
| Resources | resources, categories, link_checks |
| Events | events, registrations, attendance |
| Learning | courses, lessons, enrolments, progress, quizzes, questions, attempts, certificates, internships |
| Lab | experiments, saved_circuits, code_runs, worksheets, submissions |
| Research | groups, memberships, projects, publications, reports, calls, collaboration_requests |
| Governance | advisors, committees, consent_records |
| System | notifications, assistant_chats, document_chunks, audit_logs, analytics_events |

### 4.4 Roles

| Role | Access |
|---|---|
| Visitor | Approved content and browser lab |
| Student | Courses, labs, events, saved work |
| Faculty | Author lessons, grade, mentor |
| Coordinator | Manage events, groups, members; submit content |
| HoD | Approve department content |
| Principal / Dean | Approve institutional content and advisors |
| Administrator | Users, roles, settings |
| External researcher | Assigned projects, after approval |

Every request is checked on the server. Content moves Draft → Submitted → Approved → Published, with version history.

### 4.5 API (`/api/v1`)

| Group | Endpoints |
|---|---|
| Auth | `/auth/login`, `/callback`, `/logout`, `/me` |
| Content | `/pages`, `/menus`, `/resources`, `/search` |
| Events | `/events`, `/events/{id}/registrations`, `/attendance` |
| Learning | `/courses`, `/enrolments`, `/progress`, `/quizzes/{id}/attempts`, `/certificates` |
| Lab | `/experiments`, `/circuits`, `/runs`, `/submissions` |
| Research | `/groups`, `/projects`, `/publications`, `/collaboration-requests` |
| Assistant | `/assistant/chats`, `/assistant/messages` |
| Admin | `/admin/approvals`, `/users`, `/roles`, `/analytics`, `/audit` |

### 4.6 Code sandbox

- One throwaway gVisor container per run, on a separate machine from the database.
- No network, no secrets, non-root, read-only base image.
- Limits on CPU, memory, run time, output size and runs per user.
- Signed-in users only.

### 4.7 AI assistant

- Searches approved lessons and listed resources (pgvector), then answers with citations.
- Says so when it has no source.
- Does not complete graded assessments.
- Per-user and monthly cost limits; admin can switch it off.

### 4.8 Security and operations

OpenID Connect sign-in, HTTP-only cookies, CSRF protection, rate limits, input and upload validation, encrypted backups with tested restore, data collection with consent (review against the DPDP Act), Docker Compose, GitHub Actions, staging and production, error and uptime monitoring.

## 5. Team tracks

| Person | Owns |
|---|---|
| 1 | Design system and public site |
| 2 | Circuit composer, simulator, experiments |
| 3 | Auth, roles, CMS, approvals |
| 4 | Events, learning, research modules |
| 5 | Sandbox, AI assistant, CampX adapter |
| 6 | DevOps, testing, security, content import |
| Faculty lead | Content, approvals, consent |

## Draft phases included

| Draft phase | Where it is built |
|---|---|
| Month 1: website, resources, faculty call, FDP | Weeks 3–9 |
| Months 2–3: learning hub, talks, membership, labs | Weeks 3–9 |
| Months 4–6: research groups, projects, repository | Weeks 6–9 |
| Months 7–12: advanced experiments, AI, internships, summit page | Weeks 6–11 |

The FDP and summit are real events to organise; the site only supports them. Centre of Excellence, funding and a physical lab remain long-term institutional goals.

## 6. Build order

Everything launches together, but it must be built in this order.

| Weeks | Work | Exit check |
|---|---|---|
| 1–2 | Designs, database schema, API contract, repo, CI | Contract agreed, so tracks can work in parallel |
| 3–5 | Auth, roles, design system, simulator core | Sign-in works; simulator matches Qiskit |
| 6–9 | All feature modules | Each works on staging |
| 10–11 | Sandbox, assistant, integrations | Isolation and citation tests pass |
| 12–13 | Content entry and end-to-end integration | Feature freeze |
| 14–15 | Security, accessibility, load tests, pilot users | No serious open defects |
| 16 | Backup restore drill, deploy, training | Live |

## 7. Testing

- Vitest and pytest for simulator, permissions and grading.
- Playwright for sign-in, registration, publishing and lab runs.
- Sandbox escape and resource-abuse tests.
- Assistant tested against a fixed question set for correct sources.
- Automated and manual accessibility checks.

## 8. Risks

| Risk | Response |
|---|---|
| Too much for one release | Every large feature has an on/off switch, so a late one does not block launch |
| CampX has no usable API | Launch with own sign-in |
| Content arrives late | Start content work in week 1 |
| Unsafe code execution | Keep the sandbox off until its tests pass |
| AI costs or wrong answers | Limits, citations, off switch |
| Students graduate or leave | Documentation and a named faculty maintainer |

## 9. Needed before launch

- Management approval and confirmed committee list.
- Written advisor consent and image rights.
- Confirmed event dates and FDP budget (₹43,000 proposed).
- Repair the split URLs in the draft and replace the old `qiskit.org` link with the current IBM page.
- Hosting decision, running budget and college sign-in access.

## 10. Done means

All roles can complete their main task, only approved content is public, every draft experiment runs, backups restore, and security and accessibility reviews are signed off.
