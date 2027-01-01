# Solive

Solive is a REST API for construction site management.

## Features

- JWT authentication
- Role-based access control
- Construction site management
- Technical lot management
- Progress tracking
- Daily reports
- Incident and non-conformity management
- Pagination and filtering
- Input validation
- Standardized API responses
- Health monitoring

## Technologies

- NestJS
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT
- bcrypt
- class-validator
- Jest
- Supertest

## Architecture

Controller -> Service -> Prisma -> PostgreSQL

## Project structure

    src/
        auth/
        users/
        chantiers/
        lots/
        rapports/
        incidents/
        common/
            interfaces/
            enums/
            pipes/
            interceptors/
        prisma/
    prisma/
        schema.prisma
        seed.ts
    test/
    docs/

## Installation

Requirements:

- Node.js 24
- npm
- PostgreSQL

Install dependencies:

    npm ci

Create the environment configuration:

    cp .env.example .env

Configure DATABASE_URL and JWT_SECRET.

Generate Prisma Client:

    npx prisma generate

Apply migrations:

    npx prisma migrate deploy

Seed the development database:

    npx tsx prisma/seed.ts

Start the application:

    npm run start:dev

API URL:

    http://localhost:3001/api

## Roles

ADMIN:

- Manage chantiers and lots
- Access reports and incidents
- Manage incident status and closure

CONDUCTEUR:

- Manage chantiers and lots
- Monitor progress
- Manage incident status and closure

CHEF_CHANTIER:

- Access assigned chantiers
- Consult technical lots
- Create daily reports
- Declare incidents

## Development accounts

| Role          | Email                  |
| ------------- | ---------------------- |
| ADMIN         | admin@solive.test      |
| CONDUCTEUR    | conducteur@solive.test |
| CHEF_CHANTIER | chef@solive.test       |

Development password: Test1234!

These accounts must not be used in production.

## Testing

Unit tests:

    npm run test -- --runInBand

End-to-end tests:

    npm run test:e2e -- --runInBand

E2E tests require the running local API and seeded development database.

Coverage:

    npm run test:cov -- --runInBand

TypeScript validation:

    npx tsc --noEmit

Production build:

    npm run build

## Security

- Password hashing with bcrypt
- JWT authentication
- Role-based authorization
- Resource-level access control
- DTO validation
- UUID validation
- CORS configuration
- Environment variables for secrets

## API documentation

See docs/API.md.

## Author

Hajar Elmouhili

YouCode

## Solive REST API

Base URL: http://localhost:3001/api

## Authentication

| Method | Endpoint    | Access        |
| ------ | ----------- | ------------- |
| POST   | /auth/login | Public        |
| GET    | /auth/me    | Authenticated |
| GET    | /health     | Public        |

### Login

Request:

{
"email": "admin@solive.test",
"password": "Test1234!"
}

Protected endpoints require:

Authorization: Bearer TOKEN

## Chantiers

| Method | Endpoint       | Access            |
| ------ | -------------- | ----------------- |
| GET    | /chantiers     | Authenticated     |
| GET    | /chantiers/:id | Authenticated     |
| POST   | /chantiers     | ADMIN, CONDUCTEUR |
| PATCH  | /chantiers/:id | ADMIN, CONDUCTEUR |

Query parameters:

- page
- limit
- search
- statut
- ville

Chantier statuses:

- PLANIFIE
- EN_COURS
- SUSPENDU
- TERMINE

## Lots techniques

| Method | Endpoint                  | Access            |
| ------ | ------------------------- | ----------------- |
| GET    | /chantiers/:id/lots       | Authenticated     |
| POST   | /chantiers/:id/lots       | ADMIN, CONDUCTEUR |
| GET    | /lots/:id                 | Authenticated     |
| PATCH  | /lots/:id                 | ADMIN, CONDUCTEUR |
| GET    | /chantiers/:id/avancement | Authenticated     |

Progress must be between 0 and 100.
Budget must be positive or zero.
Global progress is the average progress of all lots.

## Rapports journaliers

| Method | Endpoint                | Access        |
| ------ | ----------------------- | ------------- |
| GET    | /chantiers/:id/rapports | Authenticated |
| POST   | /chantiers/:id/rapports | CHEF_CHANTIER |
| GET    | /rapports/:id           | Authenticated |

A completed chantier cannot receive new reports.

## Incidents

| Method | Endpoint                 | Access            |
| ------ | ------------------------ | ----------------- |
| GET    | /chantiers/:id/incidents | Authenticated     |
| POST   | /chantiers/:id/incidents | Authenticated     |
| GET    | /incidents/:id           | Authenticated     |
| PATCH  | /incidents/:id/statut    | ADMIN, CONDUCTEUR |
| PATCH  | /incidents/:id/cloturer  | ADMIN, CONDUCTEUR |

Incident types:

- SECURITE
- QUALITE

Severity:

- FAIBLE
- MOYENNE
- CRITIQUE

Status lifecycle:

OUVERTE -> EN_CORRECTION -> CLOTUREE

Closure requires a comment.

## Access control

CHEF_CHANTIER can access only assigned chantiers and their resources.

## Successful response

{
"success": true,
"data": {},
"timestamp": "2027-01-01T00:00:00.000Z"
}

## HTTP status codes

| Code | Description           |
| ---- | --------------------- |
| 200  | Success               |
| 201  | Resource created      |
| 400  | Invalid input         |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Resource not found    |
| 500  | Internal server error |
| 503  | Service unavailable   |

## Users

| Method | Endpoint                  | Access |
| ------ | ------------------------- | ------ |
| GET    | /users?role=CHEF_CHANTIER | ADMIN  |
| POST   | /users                    | ADMIN  |
| PATCH  | /users/:id                | ADMIN  |

## Delete chantier

| Method | Endpoint       | Access            |
| ------ | -------------- | ----------------- |
| DELETE | /chantiers/:id | ADMIN, CONDUCTEUR |
