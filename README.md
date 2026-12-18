# Task Manager

A full-stack task manager. Users can sign up, sign in and manage their own tasks (create, edit, delete, mark complete or incomplete). Sessions survive a page refresh through rotating refresh tokens.

**Frontend:** React, TypeScript, Vite, MUI, React Router, React Hook Form + Zod, Axios   
**Backend:** NestJS, TypeScript, Prisma 7, MySQL 8, JWT, bcrypt   
**Infrastructure:** MySQL in Docker

## Contents

- [Task Manager](#task-manager)
  - [Contents](#contents)
  - [Prerequisites](#prerequisites)
  - [Running the project](#running-the-project)
    - [1. Database](#1-database)
    - [2. Backend](#2-backend)
    - [3. Frontend](#3-frontend)
  - [Testing](#testing)
  - [Project structure](#project-structure)
  - [API reference](#api-reference)
  - [Design decisions](#design-decisions)
  - [Security notes](#security-notes)
  - [Future work](#future-work)
  - [Use of AI](#use-of-ai)

## Prerequisites

- Node.js 20 or newer and npm
- Docker Desktop (for the database)
- Git
- Postman desktop app (only to run the API collection)

## Running the project

### 1. Database

```bash
git clone https://github.com/isis-ashraf/Task-Manager-application.git
cd Task-Manager-application
docker compose up -d
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Set `JWT_SECRET` in `.env` to a random value:

```bash
node -p "require('crypto').randomBytes(32).toString('hex')"
```

Then run the migrations, generate the Prisma client and start the server:

```bash
npx prisma migrate deploy
npx prisma generate
npm run start:dev
```

The API runs on `http://localhost:3000`. `prisma generate` is required because the generated client is not committed. `.env` is only read at startup, so restart the server after changing it.

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Use `localhost` rather than `127.0.0.1`, because CORS and the refresh cookie are tied to that hostname.

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

## Testing

**Postman.** `postman/Task-Manager.postman_collection.json` covers every endpoint, including the error cases (400, 401, 404, 409). Import it into the Postman desktop app (the web version cannot reach `localhost`) and run the collection in order. Signup creates a unique email on each run, Signin and Refresh store the access token, and Create task stores the task id, so nothing has to be copied by hand. The refresh cookie is handled by Postman's cookie jar.

**Build and tests.**

```bash
cd backend && npm run build && npm test
cd frontend && npm run build && npm run lint
```

## Project structure

```
.
├── docker-compose.yaml
├── postman/                  
├── backend/
│   ├── prisma/               
│   └── src/
│       ├── main.ts           
│       ├── prisma/           
│       ├── users/            
│       ├── auth/             
│       └── tasks/            
└── frontend/
    └── src/
        ├── api/              
        ├── context/          
        ├── components/       
        ├── pages/            
        ├── schemas/          
        └── types/
```

The backend is layered as controller → service → Prisma. Controllers only handle HTTP and delegate, services hold the logic. On the frontend, pages use components and the API layer, and never call Axios directly.

## API reference

Base URL: `http://localhost:3000`. Task routes need `Authorization: Bearer <accessToken>`. Refresh and logout use the `refresh_token` cookie.

| Method | Path | Auth | Description | Success | Errors |
|---|---|---|---|---|---|
| POST | `/auth/signup` | No | Create an account | 201 | 400, 409 email in use |
| POST | `/auth/signin` | No | Returns an access token, sets the refresh cookie | 200 | 400, 401 |
| POST | `/auth/refresh` | Cookie | Rotates the refresh token, returns a new access token and the user | 200 | 401 |
| POST | `/auth/logout` | Cookie | Revokes the refresh token, clears the cookie | 204 | |
| GET | `/tasks` | Bearer | List the caller's tasks, newest first | 200 | 401 |
| POST | `/tasks` | Bearer | Create a task | 201 | 400, 401 |
| PATCH | `/tasks/:id` | Bearer | Update title, description and/or `completed` | 200 | 400, 401, 404 |
| DELETE | `/tasks/:id` | Bearer | Delete a task | 204 | 400, 401, 404 |

Request and response examples are in the Postman collection.

**Validation.** Email must be valid (trimmed and lowercased). Full name is required. Passwords need at least 8 characters with a letter, a number and a special character (checked on signup only). Task title is required, max 255 characters. Description is optional, max 2000. The same rules run in Zod on the frontend and in class-validator DTOs on the backend. The frontend check is for UX, the backend check is the one that protects the API.

**Errors** use the NestJS format: `{ "statusCode": 409, "message": "Email already in use", "error": "Conflict" }`. For validation errors, `message` is an array with one entry per failed rule.

## Design decisions

The application uses a few core design principles to keep the implementation structured, maintainable and secure.

| Area | Design choice |
|---|---|
| Backend architecture | NestJS modules and dependency injection, with controllers handling requests and services managing business logic.    
|
| Database | Prisma with MySQL, using typed queries and migrations. Prisma 7 uses the MariaDB driver adapter for database connectivity.   
 |
| Authentication | Short-lived JWT access tokens and HTTP-only refresh-token cookies, with refresh-token rotation and revocation. 
|
| Data security | Passwords are hashed with bcrypt. Refresh tokens are stored as SHA-256 hashes, and task ownership is enforced using the authenticated user's ID. 
|
| Validation | Zod validates frontend input, while class-validator DTOs enforce validation on the backend.
 |
| Frontend architecture | Reusable components, an API layer and shared Axios interceptors centralize communication and authentication handling. 
|
| Development environment | Docker provides a consistent MySQL setup, while the Postman collection supports repeatable API testing. 
|


## Security notes

- Passwords are hashed with bcrypt (10 rounds) and never returned.
- All task routes are behind `JwtAuthGuard`.
- The validation pipe uses `whitelist: true`, so unexpected body fields are stripped.
- CORS allows one origin (`http://localhost:5173`) with credentials enabled.
- `.env` files are git-ignored and the `.env.example` files only hold placeholders.
- `allowPublicKeyRetrieval: true` is set on the database adapter because MySQL 8 needs it over a non-TLS local connection. In production the connection should use TLS and this option should be removed.
- Not implemented: rate limiting and lockout on signin, email verification, password reset.

## Future work

- Add unit tests for authentication, refresh-token and task services, along with end-to-end tests for the authentication flow.   
- Add Swagger documentation for the API.   
- Implement rate limiting and account lockout for signin attempts.   
- Add email verification and password reset functionality.   
- Introduce calenders, filtering and search for tasks.   
- Set up a CI pipeline and production-ready Dockerfiles.   
- Improve the UI/UX with more consistent styling, and responsive layouts

## Use of AI

I used Claude (Anthropic) as a mentor while building this. It explained some of backend concepts and suggested the order of work and code, including the refresh token flow and the Postman collection. I ran everything myself and checked it by hand: signup, signin, the guard rejecting missing tokens, a second user not seeing the first user's tasks, the session surviving a page refresh, logout invalidating the refresh token, and a full run of the Postman collection.

