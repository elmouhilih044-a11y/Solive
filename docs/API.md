# Solive REST API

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
