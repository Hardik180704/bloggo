<p align="center">
  <a href="https://go.dev">
    <img src="https://go.dev/images/go-logo-blue.svg" alt="Go logo" width="130">
  </a>
</p>

# Bloggo

A tiny publishing platform, built full-stack: **Bloggo**, a Next.js 16 frontend in [`frontend/`](frontend/) on top of a framework-free Go REST API in [`backend/`](backend/). The backend has no framework on purpose — just the standard library, a SQL driver, and a few focused dependencies — so the fundamentals (routing, JSON handling, input validation, database access, session auth, CSRF and CORS) stay visible instead of being hidden behind a framework.

Authors draft posts privately, publish with one click, unpublish just as fast, and read everyone's latest work in a public feed — cookie sessions with hashed server-side tokens, bcrypt password hashing, and ownership checks enforced in the SQL itself.

<p align="center">
  <img src="docs/screenshots/dashboard.png" width="860" alt="Bloggo dashboard - greeting, onboarding checklist, quick actions and the articles feed" />
</p>
<p align="center">
  <em>The Bloggo dashboard — greeting hero, onboarding checklist, quick actions, and the articles feed</em>
</p>

| My posts                                                                                       | Editor                                                                                     |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| ![My posts - all drafts and published posts](docs/screenshots/my-posts.png)                      | ![Editor - write, edit, publish and delete posts](docs/screenshots/editor.png)              |
| <em>My posts — manage every draft and published post with inline actions</em>                    | <em>The editor — write, then publish or delete with one click</em>                          |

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
- `GET /api/posts/{id}` — single published post by ID (drafts are invisible here)
- `GET /api/me/posts` — protected endpoint listing the current user's latest 50 posts, drafts included
- `PUT /api/posts/{id}` — updates the title/body of the logged-in user's post
- `PATCH /api/posts/{id}/publish` — flips the publish flag of the logged-in user's post
- `DELETE /api/posts/{id}` — deletes the logged-in user's post
- Middleware: a browser-request check (`trustedBrowserRequest`) on the CSRF-sensitive endpoints, session authentication for protected routes (`requireAuth`), and a CORS wrapper (`allowFrontend`) around the whole server
- Consolidated JSON request/response helpers for the auth endpoints with a strict media-type check and a 1 MiB body limit
- PostgreSQL connectivity via `pgx/v5` (through `database/sql`) with a 15s connect/ping timeout on startup
- Configuration loaded from a `.env` file with `godotenv`; `DATABASE_URL` is required
- SQL schema for `users`, `sessions`, and `posts` tables (see `backend/schema.sql`)

## Project layout

All Go sources live in [`backend/`](backend/), organized by responsibility; the Next.js frontend in [`frontend/`](frontend/).

```
backend/
├── main.go                 # Entrypoint: config, DB, route wiring, HTTP server
├── schema.sql              # Tables: users, sessions, posts
├── config/                 # .env loading + typed accessors (DATABASE_URL, FRONTEND_ORIGIN, COOKIE_SECURE)
├── database/               # Open — pgx driver + 15s ping timeout
├── models/                 # User / Post types, inputs, and validation
├── auth/                   # Session tokens, hashing, and cookie helpers
├── controllers/            # HTTP handlers: health, preview, auth flow, posts CRUD
├── middleware/             # RequireAuth, TrustedBrowserRequest, CORS (AllowFrontend)
└── web/                    # Shared JSON responses, API errors, strict body reading
```

## Configuration

The server reads a `.env` file from the backend directory (gitignored):

```
DATABASE_URL=postgres://user:password@localhost:5432/dbname
FRONTEND_ORIGIN=http://localhost:5173
COOKIE_SECURE=true
```

| Variable          | Required | Setting                                                        |
| ----------------- | -------- | -------------------------------------------------------------- |
| `DATABASE_URL`    | yes      | PostgreSQL connection string; startup fails without it         |
| `FRONTEND_ORIGIN` | no       | Allowed browser origin for CORS headers and origin checks       |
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
psql "$DATABASE_URL" -f backend/schema.sql
```

## Security notes

- Passwords are hashed with **bcrypt** (Go's `golang.org/x/crypto/bcrypt`, default cost) before storage; the plain-text password exists only inside the request handler.
- Login compares the supplied password against the stored hash and never distinguishes a wrong email from a wrong password in its response.
- Session tokens are 32 cryptographically random bytes (crypto/rand); only their **SHA-256 hash is stored** in the database, so a database leak does not expose usable session tokens.
- Session cookies are `HttpOnly`, `SameSite=Lax`, scoped to `/`, valid for 7 days, and flagged `Secure` when `COOKIE_SECURE=true` — the raw token is only in the browser, the hash only in the DB.
- Logout **deletes the session row**, so the token is invalidated for everyone holding it — clearing the browser cookie alone would leave the token usable until expiry.
- The mutating endpoints sit behind a browser-request check that weeds out cross-site requests: `Sec-Fetch-Site: cross-site` is always rejected, and an `Origin` header is only accepted when it matches `FRONTEND_ORIGIN` (CSRF protection; see [Middleware](#middleware)).
- The server as a whole speaks **CORS only to `FRONTEND_ORIGIN`**: no `Access-Control-Allow-Origin` headers are emitted for any other origin, and matching browser origins can send credentialed (cookie) requests. A foreign site's browser-side scripts can therefore neither invoke nor read the API cross-site.
- Every post-mutation endpoint filters by the logged-in user's ID in the SQL itself (`WHERE author_id = $user` or `WHERE id AND author_id`), so ownership cannot be bypassed by crafting a request.
- API responses expose `id`, `name`, and `email` only — password hashes and session tokens stay server-side.
- Auth endpoints send `Cache-Control: no-store` so intermediaries don't cache responses, and cap request bodies at 1 MiB.

## Getting started

Prerequisites: Go 1.27+, Node.js 20+, PostgreSQL.

1. Create a `backend/.env` file:

   ```
   DATABASE_URL=postgres://user:password@localhost:5432/dbname
   ```

2. Load the schema:

   ```
   psql "$DATABASE_URL" -f backend/schema.sql
   ```

3. Start the API:

   ```
   cd backend && go run .
   ```

4. Start the frontend (new terminal):

   ```
   cd frontend && npm install && npm run dev
   ```

5. Try it out. The mutating endpoints check `Sec-Fetch-Site`/`Origin`, which curl does not send, so plain curl is accepted (a browser frontend instead sets `FRONTEND_ORIGIN`):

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
   curl -i http://localhost:8080/api/posts/1
   curl -i -b cookies.txt http://localhost:8080/api/me/posts

   # edit, publish, and delete your post
   curl -i -b cookies.txt -H 'Content-Type: application/json' -X PUT \
        -d '{"title":"Hello (edited)","body":"World (edited)"}' \
        http://localhost:8080/api/posts/1

   curl -i -b cookies.txt -H 'Content-Type: application/json' -X PATCH \
        -d '{"published":true}' \
        http://localhost:8080/api/posts/1/publish

   curl -i -b cookies.txt -X DELETE http://localhost:8080/api/posts/1

   # end the session again
   curl -i -b cookies.txt http://localhost:8080/api/auth/logout

   curl -i -H 'Content-Type: application/json' \
        -d '{"title":"Hello","body":"World"}' \
        http://localhost:8080/api/preview
   ```

## Roadmap

- Request logging, timeouts, and error-handling middleware
- Tests for handlers and database access
