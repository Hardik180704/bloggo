<p align="center">
  <a href="https://go.dev">
    <img src="https://go.dev/images/go-logo-blue.svg" alt="Go logo" width="130">
  </a>
</p>

# go-server-basics

A small REST API in Go built as a learning project. It is deliberately framework-free — just the standard library, a SQL driver, and a few focused dependencies — so the "backend fundamentals" (routing, JSON handling, input validation, database access, auth) stay visible instead of being hidden behind a framework.

Work in progress — this README is updated as the project progresses.

## Features

- HTTP server on `localhost:8080` using Go's `net/http.ServeMux` method-based routing
- `GET /health` — runs `SELECT 1` against the database with a 5s timeout and reports status JSON
- `POST /api/preview` — accepts JSON `{ "title": "...", "body": "..." }`, validates the title, and echoes it back
- `POST /api/auth/register` — validates name/email/password, hashes the password with bcrypt, and inserts the user (returns `409` on duplicate email)
- Consolidated JSON request/response helpers for the auth endpoints with a strict media-type check and a 1 MiB body limit
- PostgreSQL connectivity via `pgx/v5` (through `database/sql`) with a 15s connect/ping timeout on startup
- Configuration loaded from a `.env` file with `godotenv`; `DATABASE_URL` is required
- SQL schema for `users`, `sessions`, and `posts` tables (see `schema.sql`)

## Project layout

| File              | Purpose                                                                      |
| ----------------- | ---------------------------------------------------------------------------- |
| `main.go`         | Entrypoint: loads config, opens the DB, wires routes, runs the HTTP server   |
| `health.go`       | `GET /health` handler (database connectivity check)                          |
| `handlers.go`     | `POST /api/preview` handler                                                  |
| `auth_register.go`| `POST /api/auth/register` handler (validation, bcrypt, insert)               |
| `auth_users.go`   | `User` model and email normalization/validation (`cleanEmail`)               |
| `auth_json.go`    | Shared helpers for auth endpoints: body reading, JSON responses, errors      |
| `database.go`     | `openDB` — opens the pgx connection and pings it with a 15s timeout          |
| `schema.sql`      | Table definitions for `users`, `sessions`, and `posts`                       |

## API reference

All request/response bodies use JSON. Error responses always use the shape `{"error": "message"}`.

### `GET /health`

Verifies both the API process and the database. The handler runs `SELECT 1` with a 5s context timeout.

- `200 OK`

  ```json
  { "status": "available", "database": "connected" }
  ```

- `503 Service Unavailable` — when the database query fails (plain-text error body).

### `POST /api/preview`

A plumbing endpoint for practicing JSON decode/encode round-trips.

Request:

```json
{ "title": "My post", "body": "Something interesting" }
```

Behavior:

- `title` is trimmed; an empty title returns `400 Bad Request` ("Title is required")
- Malformed JSON returns `400 Bad Request` ("Invalid JSON")
- On success the handler echoes the (trimmed) input back as `200 OK`

### `POST /api/auth/register`

Creates a user account. Requires the header `Content-Type: application/json` (otherwise `415`).

Request:

```json
{
  "name": "Hardik",
  "email": "hardik@example.com",
  "password": "at-least-8-chars"
}
```

Validation rules:

| Field      | Rule                                                          | Failure |
| ---------- | ------------------------------------------------------------- | ------- |
| `name`     | 1–100 bytes after trimming                                    | `400`   |
| `email`    | Must parse as a valid address; trimmed and lowercased          | `400`   |
| `password` | 8–72 bytes (bcrypt's 72-byte input limit)                      | `400`   |
| body       | At most 1 MiB                                                  | `400`   |

Success — `201 Created` with the created user (the password hash is never returned):

```json
{ "id": 1, "name": "Hardik", "email": "hardik@example.com" }
```

Errors:

| Status | Reason                                                        |
| ------ | ------------------------------------------------------------- |
| `415`  | Wrong `Content-Type` (must be `application/json`)              |
| `400`  | Malformed JSON, unreadable body, or failed validation          |
| `409`  | Email already registered (Postgres unique constraint `23505`)  |
| `500`  | Unexpected failure while creating the account                  |

## Configuration

The server reads a `.env` file from the project root (gitignored):

```
DATABASE_URL=postgres://user:password@localhost:5432/dbname
```

If `DATABASE_URL` is missing, startup fails immediately. Other settings are currently hardcoded while the project is small:

- Listen address: `localhost:8080`
- Read header timeout: `5s`
- Database ping timeout: `15s`

## Database schema

[`schema.sql`](schema.sql) defines the tables the auth and content features build on:

- **`users`** — identity (name, email), credential (bcrypt `password_hash`), and a creation timestamp. `email` has a `UNIQUE` constraint, which registration relies on for duplicate detection.
- **`sessions`** — token-based login sessions: a hashed token (`token_hash`) as primary key, the owning `users` row, and an `expires_at` timestamp. Deleting a user cascades to their sessions.
- **`posts`** — content owned by a user (`author_id` FK with cascade delete), with `published` and created/updated timestamps. Not exercised by any endpoint yet.

Use the following command to load the schema (or re-apply it safely — it uses `CREATE TABLE IF NOT EXISTS`):

```
psql "$DATABASE_URL" -f schema.sql
```

## Security notes

- Passwords are hashed with **bcrypt** (Go's `golang.org/x/crypto/bcrypt`, default cost) before storage; the plain-text password exists only inside the request handler.
- API responses expose `id`, `name`, and `email` only — the `password_hash` column stays server-side.
- Registration cache-buster header `Cache-Control: no-store` prevents intermediaries from caching auth-related responses.
- Request bodies are capped at 1 MiB on the auth endpoints to blunt oversized-payload abuse.

## Getting started

Prerequisites: Go 1.27+, PostgreSQL.

1. Create a `.env` file in the project root:

   ```
   DATABASE_URL=postgres://user:password@localhost:5432/dbname
   ```

2. Load the schema:

   ```
   psql "$DATABASE_URL" -f schema.sql
   ```

3. Start the server:

   ```
   go run .
   ```

4. Try it out:

   ```sh
   curl -i http://localhost:8080/health

   curl -i -H 'Content-Type: application/json' \
        -d '{"name":"Hardik","email":"hardik@example.com","password":"at-least-8-chars"}' \
        http://localhost:8080/api/auth/register

   curl -i -H 'Content-Type: application/json' \
        -d '{"title":"Hello","body":"World"}' \
        http://localhost:8080/api/preview
   ```

## Roadmap

- User login with session tokens (`sessions` table is already in the schema)
- CRUD endpoints for posts
- Request logging, timeouts, and error-handling middleware
- Tests for handlers and database access
