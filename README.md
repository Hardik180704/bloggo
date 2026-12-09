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
- `POST /api/auth/login` — verifies credentials with bcrypt and issues a session cookie (7-day token, stored hashed in the `sessions` table)
- `POST /api/auth/logout` — deletes the current server-side session and clears the session cookie
- `GET /api/auth/me` — protected endpoint that resolves the current user from the session cookie
- `POST /api/posts` — protected endpoint that validates title/body and inserts a post owned by the logged-in user
- `GET /api/posts` — public feed of the latest 50 published posts, newest first
- `GET /api/me/posts` — protected endpoint listing the current user's latest 50 posts, drafts included
- Middleware: a browser-request check (`trustedBrowserRequest`) on the mutating endpoints and session authentication for protected routes (`requireAuth`)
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
| `auth_login.go`   | `POST /api/auth/login` handler (bcrypt check, session creation)              |
| `auth_sessions.go`| Session tokens and cookies: generation, hashing, set/clear cookie           |
| `auth_logout.go`  | `POST /api/auth/logout` handler (delete session row, clear cookie)           |
| `auth.middleware.go`| `requireAuth` session middleware, `meHandler`, browser-request check   |
| `posts.go`        | `Post` model, create-input validation, and post-ID path parsing        |
| `posts_create.go` | `POST /api/posts` handler (auth required, validation, insert)          |
| `posts_list.go`   | `GET /api/posts` handler (public, published posts only)                |
| `posts_mine.go`   | `GET /api/me/posts` handler (auth required, the user's own posts)      |
| `posts_get.go`    | Placeholder for the single-post handler (work in progress)             |
| `auth_users.go`   | `User` model and email normalization/validation (`cleanEmail`)         |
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

### `POST /api/auth/login`

Authenticates a user and starts a session. Requires the header `Content-Type: application/json` (otherwise `415`).

Request:

```json
{
  "email": "hardik@example.com",
  "password": "at-least-8-chars"
}
```

Flow:

1. The email is normalized (trimmed, lowercased) and validated
2. The user's bcrypt `password_hash` is looked up by email and compared against the supplied password
3. On success a fresh session is created and its token is issued as a cookie

Success — `200 OK` with the user and a `Set-Cookie` header:

```json
{ "id": 1, "name": "Hardik", "email": "hardik@example.com" }
```

Errors:

| Status | Reason                                                        |
| ------ | ------------------------------------------------------------- |
| `415`  | Wrong `Content-Type` (must be `application/json`)              |
| `400`  | Malformed JSON or unreadable body                              |
| `401`  | Invalid credentials (unknown email, wrong password, bad format) |
| `500`  | Unexpected failure while creating the session                  |

Failures return a single generic message — `"Invalid email or password"` — so the endpoint does not reveal whether an email is registered.

### `POST /api/auth/logout`

Ends the current session. Like the other mutating endpoints it is wrapped in the browser-request check middleware.

Flow: if a session cookie is present, its session row is deleted from the database; the session cookie is cleared either way, which makes the endpoint safe to call repeatedly and when not logged in.

- `200 OK`

  ```json
  { "message": "Logged out successfully" }
  ```

- `500` — when the session deletion fails.

Deleting the server-side row means logging out also invalidates the token itself, not just the browser cookie.

### `GET /api/auth/me`

Returns the user tied to the current session cookie. The route is wrapped in the `requireAuth` middleware, which validates the session against the database.

- `200 OK`

  ```json
  { "id": 1, "name": "Hardik", "email": "hardik@example.com" }
  ```

- `401` — no session cookie, a malformed token, or a failed session check (`Please log in`)
- `500` — unknown or expired session (`Could not check session`)

An unknown or expired token resolves to no session; the response also clears the stale cookie so the browser stops sending it.

### `POST /api/posts`

Creates a post owned by the logged-in user. The route is wrapped in the browser-request check and `requireAuth`, and requires the header `Content-Type: application/json` (otherwise `415`).

Request:

```json
{ "title": "My post", "body": "Something interesting" }
```

Validation rules (both fields are trimmed first):

| Field   | Rule                              | Failure |
| ------- | --------------------------------- | ------- |
| `title` | 1–200 bytes after trimming        | `400`   |
| `body`  | 1–10 000 bytes after trimming     | `400`   |

Success — `201 Created` with the created post:

```json
{
  "id": 1,
  "author_id": 1,
  "title": "My post",
  "body": "Something interesting",
  "published": "false",
  "created_at": "2026-12-09T08:31:16Z",
  "updated_at": "2026-12-09T08:31:16Z"
}
```

Posts are created unpublished (`published: "false"`), so they stay out of the public feed until published.

Errors:

| Status | Reason                                                        |
| ------ | ------------------------------------------------------------- |
| `401`  | Not logged in (missing/invalid session, failed session check)  |
| `403`  | Cross-site or wrong-`Origin` browser request                   |
| `415`  | Wrong `Content-Type` (must be `application/json`)              |
| `400`  | Malformed JSON, unreadable body, or failed validation          |
| `500`  | Unexpected failure while creating the post                     |

### `GET /api/posts`

Public feed of the latest 50 published posts, newest first. No session or middleware required.

- `200 OK` with a JSON array (an empty array when nothing is published):

  ```json
  [
    {
      "id": 1,
      "author_id": 1,
      "title": "My post",
      "body": "Something interesting",
      "published": "true",
      "created_at": "2026-12-09T08:31:16Z",
      "updated_at": "2026-12-09T08:31:16Z"
    }
  ]
  ```

- `500` — when the posts could not be loaded.

### `GET /api/me/posts`

Lists the current user's latest 50 posts, newest first — drafts included. Wrapped in the browser-request check and `requireAuth`; a post not owned by the caller never appears here.

- `200 OK` with the same post JSON shape as `GET /api/posts` (an empty array when the user has no posts)
- `401` — not logged in
- `403` — cross-site or wrong-`Origin` browser request
- `500` — when the posts could not be loaded

### Middleware

Two handlers wrap the routes registered in `main.go`:

- **`trustedBrowserRequest`** — applied to the mutating endpoints (auth `register`/`login`/`logout`, `POST /api/posts`, `GET /api/me/posts`). It rejects requests whose `Sec-Fetch-Site` header says `cross-site`, and when the client sends an `Origin` header, that origin must exactly match `FRONTEND_ORIGIN` — anything else gets `403 Forbidden`. Requests without an `Origin` header (curl, Postman) pass straight through. Fake cross-site browser requests get caught by the `Sec-Fetch-Site` check, so even a spoofed origin cannot pass off a browser request.
- **`requireAuth`** — wraps protected endpoints (`GET /api/auth/me`, `POST /api/posts`, `GET /api/me/posts`). It validates the session cookie, looks up the matching non-expired session joined with its user, and hands the `User` to the wrapped handler. If the session check itself fails, the client sees `401 Please log in` rather than a server-error.

## Configuration

The server reads a `.env` file from the project root (gitignored):

```
DATABASE_URL=postgres://user:password@localhost:5432/dbname
FRONTEND_ORIGIN=http://localhost:5173
COOKIE_SECURE=true
```

| Variable          | Required | Setting                                                        |
| ----------------- | -------- | -------------------------------------------------------------- |
| `DATABASE_URL`    | yes      | PostgreSQL connection string; startup fails without it         |
| `FRONTEND_ORIGIN` | no       | The only `Origin` browser requests may send to the wrapped endpoints    |
| `COOKIE_SECURE`   | no       | `true` marks session cookies as `Secure` (HTTPS deployments)   |

Other settings are currently hardcoded while the project is small:

- Listen address: `localhost:8080`
- Read header timeout: `5s`
- Database ping timeout: `15s`

## Database schema

[`schema.sql`](schema.sql) defines the tables the auth and content features build on:

- **`users`** — identity (name, email), credential (bcrypt `password_hash`), and a creation timestamp. `email` has a `UNIQUE` constraint, which registration relies on for duplicate detection.
- **`sessions`** — token-based login sessions: a hashed token (`token_hash`) as primary key, the owning `users` row, and an `expires_at` timestamp. Login creates rows here; deleting a user cascades to their sessions.
- **`posts`** — content owned by a user (`author_id` FK with cascade delete), with `published` and created/updated timestamps. Posts are created unpublished by `POST /api/posts`, the public feed lists `published` rows, and drafts show up only in the author's `GET /api/me/posts`.

Use the following command to load the schema (or re-apply it safely — it uses `CREATE TABLE IF NOT EXISTS`):

```
psql "$DATABASE_URL" -f schema.sql
```

## Security notes

- Passwords are hashed with **bcrypt** (Go's `golang.org/x/crypto/bcrypt`, default cost) before storage; the plain-text password exists only inside the request handler.
- Login compares the supplied password against the stored hash and never distinguishes a wrong email from a wrong password in its response.
- Session tokens are 32 cryptographically random bytes (crypto/rand); only their **SHA-256 hash is stored** in the database, so a database leak does not expose usable session tokens.
- Session cookies are `HttpOnly`, `SameSite=Lax`, scoped to `/`, valid for 7 days, and flagged `Secure` when `COOKIE_SECURE=true` — the raw token is only in the browser, the hash only in the DB.
- Logout **deletes the session row**, so the token is invalidated for everyone holding it — clearing the browser cookie alone would leave the token usable until expiry.
- The mutating endpoints sit behind a browser-request check that weeds out cross-site requests: `Sec-Fetch-Site: cross-site` is always rejected, and an `Origin` header is only accepted when it matches `FRONTEND_ORIGIN` (CSRF protection; see [Middleware](#middleware)).
- API responses expose `id`, `name`, and `email` only — password hashes and session tokens stay server-side.
- Auth endpoints send `Cache-Control: no-store` so intermediaries don't cache responses, and cap request bodies at 1 MiB.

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

4. Try it out. The mutating endpoints check `Sec-Fetch-Site`/`Origin`, which curl does not send, so plain curl is accepted (a browser frontend instead sets `FRONTEND_ORIGIN`):

   ```sh
   curl -i http://localhost:8080/health

   curl -i -H 'Content-Type: application/json' \
        -d '{"name":"Hardik","email":"hardik@example.com","password":"at-least-8-chars"}' \
        http://localhost:8080/api/auth/register

   curl -i -c cookies.txt -H 'Content-Type: application/json' \
        -d '{"email":"hardik@example.com","password":"at-least-8-chars"}' \
        http://localhost:8080/api/auth/login

   # who am I? (uses the session cookie saved by the login call)
   curl -i -b cookies.txt http://localhost:8080/api/auth/me

   # create a post (saved as a draft; the author is the logged-in user)
   curl -i -b cookies.txt -H 'Content-Type: application/json' \
        -d '{"title":"Hello","body":"World"}' \
        http://localhost:8080/api/posts

   # the public feed (published posts only) and your own posts (drafts included)
   curl -i http://localhost:8080/api/posts
   curl -i -b cookies.txt http://localhost:8080/api/me/posts

   # end the session again
   curl -i -b cookies.txt http://localhost:8080/api/auth/logout

   curl -i -H 'Content-Type: application/json' \
        -d '{"title":"Hello","body":"World"}' \
        http://localhost:8080/api/preview
   ```

## Roadmap

- Remaining posts endpoints: get, update, and delete a single post; publishing a post
- Request logging, timeouts, and error-handling middleware
- Tests for handlers and database access
