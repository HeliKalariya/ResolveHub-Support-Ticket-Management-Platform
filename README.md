# ResolveHub

> **Support. Track. Resolve.**

ResolveHub is a full-stack support ticket management platform built as a portfolio and interview-preparation project. It lets customers raise and track tickets, support staff manage their assigned queue, and an administrator manage users, ticket assignment, and analytics.

> This is a learning/portfolio application. It demonstrates secure application fundamentals, but it is not presented as production-ready security infrastructure.

## Features

### Authentication and account security

- Email/password registration and login
- BCrypt password hashing; passwords are never returned by the API
- JWT authentication for protected REST endpoints
- Role-based backend authorization for `USER`, `SUPPORT`, and `ADMIN`
- Six-digit email verification code for self-registered users
- Resend verification-code flow
- Google sign-in using Spring Security OAuth 2.0
- Password change for USER and SUPPORT accounts
- Admin-created USER/SUPPORT accounts using a temporary password

### Tickets and comments

- Create, view, edit, and delete tickets
- Ticket categories, priorities, statuses, timestamps, creator, and assignee
- Search/filter-ready ticket list endpoints
- Ticket comments and conversation history
- Status flow for support staff: `OPEN → IN_PROGRESS → RESOLVED → CLOSED`
- Support staff may only work on their own assigned tickets
- Admin can assign tickets, change priority/status, and delete tickets safely with comments

### Dashboards and administration

- Role-aware dashboards for USER, SUPPORT, and ADMIN
- Ticket statistics by status, priority, and category
- Admin user management: invite USER/SUPPORT, change role, enable/disable accounts
- Professional React dashboard UI with protected routes, responsive layouts, badges, tables, forms, loading/error states, and role-aware navigation

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, TypeScript, React Router, Axios, Tailwind CSS, Lucide React |
| Backend | Java 21, Spring Boot 3, Spring Web, Spring Data JPA, Spring Security, Jakarta Validation, Maven |
| Security | JWT, BCrypt, Spring Security OAuth2 Client, JavaMailSender |
| Database | MySQL and Hibernate/JPA |

## Architecture

The backend uses a straightforward layered architecture designed to be easy to explain in an interview:

```text
Controller  →  Service  →  Repository  →  MySQL
     ↓              ↓
    DTOs       Entities / business rules
```

- **Controllers** expose REST endpoints and validate requests using `@Valid`.
- **Services** contain business rules, authorization checks, status-transition rules, and application logic.
- **Repositories** use Spring Data JPA to access MySQL.
- **Entities** describe database tables and relationships.
- **DTOs** provide safe request/response shapes, preventing passwords and circular JPA relationships from reaching the frontend.
- **Security** handles JWT validation, authenticated users, OAuth login, and API authorization.
- **Exception handling** returns consistent JSON errors instead of stack traces.

## Project structure

```text
ResolveHub/
├── frontend/                         # React/Vite client
│   ├── src/
│   │   ├── components/               # Shared UI, layout, ticket components
│   │   ├── context/                  # Authentication state
│   │   ├── pages/                    # Login, dashboard, tickets, admin pages
│   │   ├── services/                 # Axios API service layer
│   │   └── ...
│   └── .env.example
│
├── backend/                          # Spring Boot API
│   └── src/main/java/com/resolvehub/backend/
│       ├── config/                   # CORS, security, bootstrap admin
│       ├── controller/               # REST endpoints
│       ├── dto/                      # API request/response objects
│       ├── entity/                   # JPA entities
│       ├── enums/                    # Roles, status, priority, category
│       ├── exception/                # Centralized error handling
│       ├── repository/               # Spring Data repositories
│       ├── security/                 # JWT and Google OAuth code
│       └── service/                  # Business logic
│
└── README.md
```

## Roles and permissions

| Action | USER | SUPPORT | ADMIN |
| --- | :---: | :---: | :---: |
| Register/login | ✓ | ✓ | Bootstrap account |
| Create tickets | ✓ | ✓ | ✓ |
| View own tickets | ✓ | ✓ | ✓ |
| View assigned queue | — | ✓ | — |
| Update assigned status/priority | — | ✓ | ✓ |
| Comment on accessible tickets | ✓ | ✓ | ✓ |
| Assign tickets | — | — | ✓ |
| View all tickets | — | — | ✓ |
| Invite USER/SUPPORT accounts | — | — | ✓ |
| Enable/disable users | — | — | ✓ |
| View analytics | — | — | ✓ |

## Prerequisites

Install the following before running the project:

- Java 21
- Maven 3.9+
- Node.js 20+
- MySQL 8+
- npm

## Database setup

1. Start MySQL.
2. Create a database:

```sql
CREATE DATABASE resolvehub;
```

3. Create your local backend configuration file at:

```text
backend/src/main/resources/application-local.properties
```

This file is ignored by Git. Use your own values; never commit it.

```properties
server.port=8081

spring.datasource.url=jdbc:mysql://localhost:3306/resolvehub?useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD

app.jwt.secret=REPLACE_WITH_A_LONG_RANDOM_SECRET_OF_AT_LEAST_32_CHARACTERS
app.jwt.expiration-ms=86400000

app.bootstrap.admin.name=ResolveHub Admin
app.bootstrap.admin.email=admin@example.com
app.bootstrap.admin.password=YOUR_ADMIN_PASSWORD
app.bootstrap.admin.reset-password-on-start=false

# Required for verification emails
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=YOUR_GMAIL_ADDRESS
spring.mail.password=YOUR_GMAIL_APP_PASSWORD
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
app.verification.expiration-minutes=30

# Required for Google sign-in
app.frontend-url=http://localhost:5173
spring.security.oauth2.client.registration.google.client-id=YOUR_GOOGLE_CLIENT_ID
spring.security.oauth2.client.registration.google.client-secret=YOUR_GOOGLE_CLIENT_SECRET
spring.security.oauth2.client.registration.google.scope=openid,profile,email
```

Hibernate creates/updates tables during development through:

```properties
spring.jpa.hibernate.ddl-auto=update
```

## Run locally

### 1. Start the backend

From the repository root:

```powershell
cd backend
mvn -Dspring-boot.run.profiles=local spring-boot:run
```

The backend starts at `http://localhost:8081`.

### 2. Start the frontend

In a second terminal:

```powershell
cd frontend
npm install
```

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

Ensure `.env` contains:

```properties
VITE_API_URL=http://localhost:8081/api
```

Then run:

```powershell
npm run dev
```

Open `http://localhost:5173`.

## Bootstrap administrator

On the first backend startup, ResolveHub creates one administrator from these local configuration values:

```properties
app.bootstrap.admin.email=...
app.bootstrap.admin.password=...
```

Use those exact values on the login page. The administrator is not publicly registrable; it invites USER and SUPPORT accounts from **People**.

To deliberately reset the existing bootstrap admin password during local development, temporarily set:

```properties
app.bootstrap.admin.reset-password-on-start=true
```

Restart the backend once, then change it back to `false`.

## Email verification

A normal public registration creates an unverified USER account and sends a six-digit code. The account cannot log in until the code is entered on the verification page.

For Gmail SMTP, use a **Google App Password** rather than your normal Gmail password. Google OAuth client setup must use this redirect URI:

```text
http://localhost:8081/login/oauth2/code/google
```

## API overview

All private API endpoints require:

```http
Authorization: Bearer <jwt-token>
```

| Area | Endpoints |
| --- | --- |
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/verify-email`, `POST /api/auth/resend-verification` |
| Google OAuth | `GET /oauth2/authorization/google` |
| Dashboard | `GET /api/dashboard/stats` |
| Tickets | `POST /api/tickets`, `GET /api/tickets/my`, `GET /api/tickets/assigned`, `GET /api/tickets`, `GET/PUT/DELETE /api/tickets/{id}` |
| Ticket actions | `PATCH /api/tickets/{id}/status`, `PATCH /api/tickets/{id}/priority`, `PATCH /api/tickets/{id}/assign/{userId}` |
| Comments | `GET/POST /api/tickets/{ticketId}/comments` |
| Current user | `GET /api/users/me`, `PATCH /api/users/me/password` |
| Admin users | `POST /api/users`, `GET /api/users`, `GET /api/users/support`, `PUT /api/users/{id}`, `PATCH /api/users/{id}/role`, `PATCH /api/users/{id}/status` |

## Validation and error handling

The backend uses Jakarta Bean Validation annotations such as `@NotBlank`, `@Email`, `@NotNull`, `@Size`, and `@Pattern`.

Invalid input returns a safe JSON error response similar to:

```json
{
  "timestamp": "2026-08-30T00:00:00Z",
  "status": 400,
  "message": "email: must be a well-formed email address",
  "path": "/api/auth/login"
}
```

## Verification performed

The current project was live-tested against the local backend for:

- JWT authentication and unauthenticated API rejection
- Request validation failures
- Admin invitation, USER/SUPPORT login, and account deactivation
- Role-based authorization
- Ticket creation, assignment, status transitions, priorities, comments, and deletion
- Password changes
- Frontend production build (`npm run build`)
- Backend compilation (`mvn test`)

## Testing notes and future improvements

- The project currently has no committed JUnit/MockMvc test classes; `mvn test` compiles successfully but reports no automated tests to run.
- Add service and controller tests before treating the application as production-ready.
- Email delivery and Google OAuth should be manually tested with your own configured Gmail and Google Cloud credentials.
- Pagination, audit history persistence, file attachments, password reset, rate limiting, and deployment configuration are good next enhancements.

## Security notes

- Do not commit `application-local.properties`, `.env`, or OAuth/SMTP/JWT/database secrets.
- Use a long random JWT secret in every environment.
- Use a separate database account and secrets for deployed environments.
- This project is intended for learning and portfolio use, not as a production security guarantee.

## Useful commands

```powershell
# Backend compilation/test phase
cd backend
mvn test

# Frontend production build
cd frontend
npm run build

# Start frontend development server
npm run dev
```#   R e s o l v e H u b - S u p p o r t - T i c k e t - M a n a g e m e n t - P l a t f o r m  
 