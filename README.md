# Workify

Workify is a skills-to-opportunity marketplace that helps young and early-career people turn their abilities into evidence, portfolio projects, paid work, and a professional reputation.

It is designed for people who may have practical, creative, technical, digital, or vocational skills but do not yet have formal employment history, certificates, previous clients, or a strong professional network. Workify gives them a structured way to show what they can do and connect with meaningful opportunities.

## The problem

Traditional hiring often requires experience before someone can get their first opportunity. This creates a difficult cycle:

`No experience → no opportunity → no work history → continued lack of experience`

Workify is designed to break that cycle. Instead of treating a CV, certificates, or previous employment as the only proof of capability, it centres observable evidence: skills, personal projects, academic work, Workify challenges, client work, completed jobs, and reviews.

## Product principle

```text
Skills → Evidence → Portfolio → Opportunity → Experience → Reputation
```

Workify does not only host a profile. It helps people build one.

## Who Workify serves

### Workers and skill providers

- University and college students
- Recent graduates
- Trainees and self-taught learners
- Digital freelancers and creatives
- Technical and vocational workers
- Early-career professionals looking for more opportunities

Workers can offer skills in areas such as graphic design, web development, video editing, content writing, digital marketing, virtual assistance, photography, tutoring, plumbing, electrical work, carpentry, and other digital or local services.

### Clients and businesses

- Startups
- Small businesses
- Individuals
- Organizations with short-term, project-based, remote, or local work

Clients can post a job or browse worker profiles based on skills, portfolio evidence, availability, reviews, and completed work.

## Core journeys

### Worker journey

1. Create an account and choose a pathway: student, graduate, trainee/self-taught, or worker.
2. Build a skills-based professional profile.
3. Add existing work or complete a guided Workify challenge to create evidence.
4. Turn evidence into portfolio projects with clearly identified sources.
5. Discover and apply for relevant opportunities.
6. Complete real work, receive feedback, and build work history.

### Client journey

1. Create a client account and business profile.
2. Post a role with its required skills, budget, deadline, and work arrangement.
3. Browse talent or review applications.
4. Inspect portfolios, evidence, availability, and reviews.
5. Hire, manage the work, confirm completion, and leave a genuine review.

## Evidence types

Workify distinguishes the source of portfolio evidence so practice work is not presented as client work:

- **Client Work** — work completed for a real client.
- **Personal Project** — work created independently.
- **Academic Project** — work created during education or training.
- **Workify Challenge** — a practice project generated to help demonstrate a specific skill.

## MVP scope

The MVP is intended to support a full worker-to-client marketplace journey.

- Authentication and role-aware onboarding
- Worker and client profiles
- Skills and services
- Portfolio projects and evidence labels
- AI-assisted personalised practice challenges
- Job discovery and job posting
- Applications, hiring, and active work
- Completed-work history and client reviews
- Notifications, reports, moderation, and administration foundations

## Current interface

The frontend currently includes:

- Public Home, Explore Jobs, and About pages
- Login, sign-up, and role-selection onboarding
- Worker and Client dashboards with role-specific navigation
- Worker profile, portfolio, jobs, messages, and settings screens
- Client job posting, talent browsing, job management, messages, and settings screens
- Interactive authenticated notification panel

The current screens use representative data while the backend and database layers are developed.

## Current technology stack

The interface is currently built with the following technologies:

| Technology | Use in Workify |
| --- | --- |
| React | Component-based pages, dashboards, and interactive UI state |
| TypeScript | Safer frontend code and typed component contracts |
| Vite | Local development server and optimized production builds |
| CSS | Responsive Workify design system, layouts, colors, and page styles |
| Lucide React | Consistent interface icons |
| npm | Dependency and script management |
| Git and GitHub | Version control and remote project collaboration |

## Planned production technology

| Area | Planned technology | Purpose |
| --- | --- | --- |
| Frontend | React + TypeScript | Responsive web interface and shared type safety |
| Styling | CSS with reusable component styles | Consistent Workify design system |
| Backend | Node.js + Express | REST API, business rules, and CRUD operations |
| Database | PostgreSQL | Normalized relational data model (up to 3NF) |
| ORM | Prisma | Database models, relations, and queries |
| Authentication | Secure password hashing + JWT/session strategy | Account security and authorization |
| AI | AI API | Personalised evidence-building challenges |
| File storage | Cloud/object storage | Portfolio assets and work submissions |
| Version control | Git + GitHub | Source-code collaboration and history |

## Development sequence

Workify is being developed incrementally to preserve the product journey rather than becoming a disconnected CRUD application.

1. System design and responsive interface development
2. Input handling, validation, and CRUD workflows
3. Normalized database development
4. Data integrity, authentication, authorization, and secure file handling
5. Reports and administrative tools
6. End-to-end testing of worker and client workflows

## Getting started

### Prerequisites

- Node.js 20 or newer
- npm

### Run locally

```bash
npm install
npm run dev
```

Open the local address shown by Vite, normally `http://localhost:5173`.

### Authentication database setup

Authentication uses PostgreSQL and Prisma. This is the only database-backed feature currently implemented.

1. Create a local PostgreSQL database named `workify`.
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL` to your PostgreSQL username, password, host, and database name.
4. Replace `JWT_SECRET` with a long, private random value.
5. Run the initial authentication migration:

```bash
npm run db:generate
npm run db:migrate
```

6. Start the client and authentication API together:

```bash
npm run dev
```

The sign-up process creates an account, hashes the password, records the selected role, and routes the user to the Worker or Client area. Login validates those credentials and restores the role-based session.

### Production build

```bash
npm run build
```

## Repository structure

```text
src/
  components/    Shared interface components
  data/          Static mock data and future API adapters
  pages/         Route-level pages and role dashboards
  styles/        Shared, page-specific, and responsive styles
```

## Guiding rules

- Lack of formal experience must not block a person from starting.
- AI assists users in creating evidence; it does not certify professional competence or make hiring decisions.
- Clients should be able to inspect underlying evidence instead of relying on a single artificial score.
- Remote and local work should both be supported without exposing unnecessary private information.
- Security, validation, authorization, and privacy are required before marketplace data is considered production-ready.

## Status

Workify is in the interface-development stage. The next stages are connecting real authentication, validation, a relational database, secure storage, and marketplace workflows to the existing user experience.
