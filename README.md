# AutoParts-X

AutoParts-X is a web application that allows users to browse,
search, manage, and sell automotive parts. The application uses
React, TypeScript, Express, PostgreSQL, Prisma, and Clerk
for authentication.

## Local Setup

### 1. Prerequisites

- Git
- Node.js (tested with v24.12.0)
- npm
- Docker Desktop with Docker Compose
- Access to the team's Clerk development application

### 2. Clone the Repository

```bash
git clone https://github.com/Michaelo233/AutoParts-X.git
cd AutoParts-X
```

### 3. Install Dependencies

From the project root, run:

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside `apps/backend` using the
provided `.env.example` template.

Backend environment variables:

```env
PORT=3000
DATABASE_URL=postgresql://autoparts:autoparts_dev_only@localhost:5433/autoparts?schema=public
FRONTEND_URL=http://localhost:5173
CLERK_SECRET_KEY=sk_test_replace_with_your_secret_key
CLERK_PUBLISHABLE_KEY=pk_test_replace_with_your_publishable_key
```

Create a `.env` file inside `apps/frontend` using the
provided `.env.example` template.

Frontend environment variables:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_CLERK_PUBLISHABLE_KEY=pk_test_replace_with_your_publishable_key
```

Replace the Clerk placeholders with the development API keys
from the team's Clerk dashboard.

Use the same Clerk publishable key in both applications.
The Clerk secret key must only be stored in the backend.

Do not commit actual `.env` files or private credentials
to GitHub.

### 5. Start the PostgreSQL Database

Ensure Docker Desktop is running.

From the project root, run:

```bash
docker compose up -d postgres
```

The PostgreSQL database runs on host port 5433.

### 6. Apply Database Migrations

From the project root, run:

```bash
npm exec --workspace=@autoparts/backend -- prisma migrate deploy --config prisma7.config.ts
```

Generate the Prisma Client:

```bash
npm exec --workspace=@autoparts/backend -- prisma generate --config prisma7.config.ts
```

### 7. Seed the Database (Optional)

For a fresh local development database, run:

```bash
npm exec --workspace=@autoparts/backend -- prisma db seed --config prisma7.config.ts
```

This populates the database with sample categories, parts,
users, listings, and favourites.

**Warning:** The seed script deletes existing database records
before inserting sample data. Do not run it on a database
containing data you want to keep.

### 8. Start the Application

From the project root, run:

```bash
npm run dev
```

Alternatively, start each application in a separate terminal.

Backend:

```bash
npm run start:backend
```

Frontend:

```bash
npm run start:frontend
```

### 9. Access the Application

- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- Swagger API Documentation: http://localhost:3000/api-docs

Guests can browse available products. Users can register or
sign in through Clerk to access authenticated features.

### 10. Port Conflicts

If the default backend port is unavailable, update `PORT`
in the backend `.env` file and `VITE_API_BASE_URL` in the
frontend `.env` file to use the same backend port.

If the frontend port changes, update `FRONTEND_URL`
in the backend `.env` file to match the frontend URL.

Restart the affected applications after changing environment
variables.