<p align="center">
  <a href="https://go.dev">
    <img src="https://go.dev/images/go-logo-blue.svg" alt="Go logo" width="130">
  </a>
</p>

# go-server-basics

A small REST API in Go built as a learning project. Work in progress — this README is updated as the project progresses.

## What's done so far

- HTTP server on `localhost:8080` using Go's `net/http.ServeMux` method-based routing
- `GET /health` — runs `SELECT 1` against the database with a 5s timeout and reports status JSON
- `POST /api/preview` — accepts JSON `{ "title": "...", "body": "..." }`, validates the title, and echoes it back
- `POST /api/auth/register` — validates name/email/password, hashes the password with bcrypt, and inserts the user (returns `409` on duplicate email)
- PostgreSQL connectivity via `pgx/v5` (through `database/sql`) with a 15s connect/ping timeout on startup
- Configuration loaded from a `.env` file with `godotenv`; `DATABASE_URL` is required
- SQL schema for `users`, `sessions`, and `posts` tables (see `schema.sql`)

## Endpoints

| Method | Path                  | Description                                              |
| ------ | --------------------- | -------------------------------------------------------- |
| GET    | `/health`             | Liveness + database connectivity check                   |
| POST   | `/api/preview`        | Validates and echoes post title/body                     |
| POST   | `/api/auth/register`  | Creates a user with a bcrypt-hashed password             |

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

## Roadmap

- User login with session management
- CRUD endpoints for posts
- Request logging, timeouts, and error-handling middleware
- Tests for handlers and database access
