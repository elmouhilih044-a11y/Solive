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
