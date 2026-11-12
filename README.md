# Workify

Workify is a Kenyan skills-to-opportunity marketplace for students, graduates, trainees, self-taught workers, and small businesses. It helps people turn practical skills into visible evidence, portfolios, conversations, and approved job opportunities.

```text
Skills → Evidence → Portfolio → Opportunity → Experience → Reputation
```

## Table of Contents

- [What the system does](#what-the-system-does)
  - [Workers](#workers)
  - [Clients](#clients)
  - [Administrators](#administrators)
- [AI daily challenges](#ai-daily-challenges)
- [Technology](#technology)
- [Database model](#database-model)
- [Local setup](#local-setup)
  - [Prerequisites](#prerequisites)
  - [1. Install dependencies](#1-install-dependencies)
  - [2. Configure environment variables](#2-configure-environment-variables)
  - [3. Apply database migrations and seed demo data](#3-apply-database-migrations-and-seed-demo-data)
  - [4. Run the application](#4-run-the-application)
  - [Production build](#production-build)
- [Testing and quality assurance](#testing-and-quality-assurance)
- [Deployment](#deployment)
  - [Live services](#live-services)
  - [Render API deployment](#render-api-deployment)
  - [Vercel frontend deployment](#vercel-frontend-deployment)
  - [Seed the production demonstration database](#seed-the-production-demonstration-database)
  - [Deployment notes](#deployment-notes)
- [Main routes](#main-routes)
- [API highlights](#api-highlights)
- [Current scope and safety notes](#current-scope-and-safety-notes)
- [Team](#team)
- [Repository](#repository)

## What the system does

### Workers

- Register as a student, graduate, or trainee/self-taught worker.
- Select genuine skills from a searchable 39-skill library or add a custom skill.
- Maintain a database-backed profile, availability, and skills list.
- View approved jobs, apply, and open a private job-linked conversation with the client.
- Receive one daily portfolio challenge based on one randomly selected saved skill.
- Mark a challenge complete and publish evidence as a clearly labelled **Workify Challenge** portfolio item.

### Clients

- Register as an employer/client.
- Post jobs in KSh with a category, work arrangement, budget, and deadline.
- See their own job posts and application counts.
- Report a job where necessary.

### Administrators

- View real database counts and users.
- Approve pending jobs so they become visible to workers.
- Close, reject, or reopen job posts.
- Review reports from workers or clients; resolve, dismiss, or remove the related job.

## AI daily challenges

Daily challenges are built around one saved worker skill, never a generic profile label. A random skill is selected when the day’s challenge is created.

Examples:

- **Welding:** practise a clean T-joint weld and submit photographs/video plus a short process note.
- **Web Development:** build a fictional car-sales landing page and submit desktop/mobile screenshots with a GitHub or deployed-site link.
- **Photography:** create an edited product-photo set and include evidence of the editing process.

The server uses Gemini when `GEMINI_API_KEY` is configured. If no key is available or Gemini is unavailable, Workify uses safe, skill-specific local challenge templates so the workflow remains demonstrable.

AI-generated challenges are practice work. They are not professional certification, hiring decisions, or client work.

## Technology

| Area | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Styling | CSS and responsive component/page styles |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | bcrypt password hashing and JWT |
| AI | Google Gemini API (optional) with local fallback templates |
| Production frontend | Vercel |
| Production API and database | Render Web Service and Render PostgreSQL |
| Production media storage | Cloudinary |
| Icons | Lucide React |
| Development | npm, Git, GitHub |

## Database model

The PostgreSQL database currently includes:

- `User` and `WorkerProfile`
- `Job` and `JobApplication`
- `Conversation` and `Message`
- `PortfolioItem`
- `DailyChallenge`
- `Report` and `Notification`

Important relationships:

- A job belongs to a client.
- A worker application belongs to one job and creates one private client-worker conversation.
- A daily challenge belongs to one worker and one calendar date.
- A portfolio item can link to one completed daily challenge.
- A report belongs to its reporter and can link to a job.

## Local setup

### Prerequisites

- Node.js 20 or newer
- PostgreSQL 15 or newer
- npm

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and set your own values:

```env
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/workify?schema=public"
JWT_SECRET="a-long-private-random-value"
ADMIN_SETUP_SECRET="a-separate-long-private-value"
CLIENT_ORIGIN="http://localhost:5173"
API_PORT=3001

# Optional: enables Gemini-generated daily challenges
GEMINI_API_KEY="your-google-ai-studio-key"
GEMINI_MODEL="gemini-2.5-flash-lite"

# Required in production for permanent profile and portfolio images
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-api-key"
CLOUDINARY_API_SECRET="your-cloudinary-api-secret"
```

Never commit `.env` or expose API keys, database passwords, or JWT secrets.

### 3. Apply database migrations and seed demo data

```bash
npx prisma migrate deploy
npm run db:generate
npm run db:seed
```

The seed creates 51 demonstration users, 60 varied client-owned jobs, and sample job conversations. Its demo password is:

```text
Workify2026!
```

Example accounts:

```text
Worker: agnes.nyambura@workify.demo
Client: kevin.mwangi@workify.demo
Admin:  admin.amina@workify.demo
```

### 4. Run the application

```bash
npm run dev
```

Open `http://localhost:5173`.

### Production build

```bash
npm run build
```

## Testing and quality assurance

Workify uses Vitest, React Testing Library, Supertest, Playwright and V8 coverage reporting. API tests replace Prisma with an isolated mock client, so they never write to the Render production database. Playwright covers public browser navigation, while `.env.test` is reserved for a separate test database.

```bash
npm test                 # unit, component and API tests
npm run test:coverage    # terminal and HTML coverage reports
npm run test:e2e         # public browser journey
npm run test:db          # migrations only for .env.test DATABASE_URL
npm run build            # type-check and production build
```

Latest verified baseline: **35 automated tests passed** (34 Vitest plus 1 Playwright), with **63.22% line coverage**. See [TESTING.md](./TESTING.md) for commands, suite structure, coverage detail, safety boundaries and known limitations.

## Deployment

Workify is deployed as separate frontend, API, database, and media services. This keeps the React application fast while allowing the API to safely hold secrets and connect privately to PostgreSQL.

```text
Browser
  → Vercel: React/Vite frontend
  → Render: Express API
  → Render PostgreSQL: users, jobs, applications, conversations and evidence metadata
  → Cloudinary: profile photos and portfolio-evidence images
  → Google Gemini: optional daily-challenge generation
```

### Live services

- Frontend: [workify-delta.vercel.app](https://workify-delta.vercel.app/)
- API: [workify-api-ff1x.onrender.com](https://workify-api-ff1x.onrender.com/)

### Render API deployment

1. Create a Render PostgreSQL database and a Render Web Service from this repository.
2. Use the same Render region for both services.
3. Configure the web service:

```text
Build Command: npm install && npx prisma@6.19.2 generate
Start Command: npm start
```

4. Add the following environment variables to the **Web Service** (never commit them):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Render PostgreSQL **Internal Database URL** |
| `JWT_SECRET` | Long private secret used to sign login sessions |
| `ADMIN_SETUP_SECRET` | Separate private secret for initial administrator setup |
| `GEMINI_API_KEY` | Optional Google Gemini API key |
| `GEMINI_MODEL` | `gemini-2.5-flash-lite` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `CLIENT_ORIGIN` | `http://localhost:5173,https://workify-delta.vercel.app` |
| `NODE_ENV` | `production` |

`npm start` runs `prisma migrate deploy` before starting Express, so the production database schema is created automatically. Do not use `prisma migrate reset` in production.

### Vercel frontend deployment

Import this GitHub repository as a Vite project in Vercel, then use:

```text
Install Command: npm install
Build Command: npm run build
Output Directory: dist
```

Add this Vercel environment variable:

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | `https://workify-api-ff1x.onrender.com` |

The frontend sends `/api/...` requests to this URL in production. Only values prefixed with `VITE_` are exposed to the browser, so never put secrets in Vercel frontend variables.

### Seed the production demonstration database

Migrations create empty tables; they do not copy local users or jobs. To add demonstration data to Render PostgreSQL from a local terminal, temporarily use the database's **External Database URL**:

```cmd
set "DATABASE_URL=postgresql://YOUR_RENDER_EXTERNAL_DATABASE_URL"
npm run db:seed
set DATABASE_URL=
```

The seed is idempotent for its demonstration records. It creates 51 users, 60+ varied client-owned jobs, applications, private conversations, and sample messages. Do not paste database URLs into source files, screenshots, or public chats.

### Deployment notes

- Cloudinary is required in production because Render web-service files are ephemeral; local image uploads are intended only for development.
- Render's free web service can sleep after inactivity, so the first request after idle time can be slower. Open the application shortly before a demonstration.
- Rotate any database URL, Cloudinary key, Gemini key, or other secret if it is ever exposed.

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/explore-jobs` | Public job exploration |
| `/login`, `/signup` | Authentication and onboarding |
| `/home` | Worker post-login home with daily challenge |
| `/worker/profile` | Database-backed worker profile and skills |
| `/worker/portfolio` | Portfolio evidence and completed challenge publishing |
| `/worker/jobs` | Approved jobs and applications |
| `/worker/messages` | Private job conversations |
| `/client/post-job` | Client job submission for review |
| `/client/jobs` | Client-owned job records |
| `/admin/jobs` | Job moderation |
| `/admin/reports` | Report review and moderation actions |

## API highlights

| Endpoint | Purpose |
| --- | --- |
| `POST /api/auth/register` | Create client/worker account and worker profile skills |
| `POST /api/auth/login` | Authenticate and return a JWT session |
| `GET/PATCH /api/worker/profile` | Read/update the logged-in worker profile |
| `GET /api/worker/daily-challenge` | Create or return that worker’s daily focused challenge |
| `PATCH /api/worker/daily-challenge/:challengeId` | Complete or skip a challenge |
| `GET/POST /api/worker/portfolio` | Read portfolio evidence or publish a new item |
| `POST /api/jobs` | Client posts a pending-review job |
| `PATCH /api/admin/jobs/:jobId/status` | Admin moderates a job |
| `POST /api/reports` | Worker/client reports a job |
| `GET/PATCH /api/admin/reports` | Admin reviews reports and takes action |

## Current scope and safety notes

- Jobs are visible to workers only after administrator approval.
- Private conversations are limited to the job’s client and worker.
- Workify Challenges are visibly separated from real client work.
- Evidence can include an external link and an uploaded image. Production images are stored in Cloudinary; local development falls back to the `uploads/` folder.
- Production deployment should add stronger rate limiting, email verification, file scanning, audit logs, payment handling, and a secure secrets platform.

## Team

<!-- Replace the placeholder rows below with your real team details. -->

| Name | Role | Responsibilities | GitHub |
| --- | --- | --- | --- |
| Ralph Katua| System development | Design and development of the Workify system: frontend, API, database, testing, and deployment | [@kamuyaaa](https://github.com/kamuyaaa) |
| Maria Ambani | Documentation | Project documentation: README, user and technical guides, and testing and deployment notes | [@indosio8](https://github.com/indosio8) |

## Repository

[github.com/kamuyaaa/Workify](https://github.com/kamuyaaa/Workify)
