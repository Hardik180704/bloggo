package main

import (
	"context"
	"database/sql"
	"errors"
	"log"
	"net/http"
	"os"
	"time"
)

type authenticatedHandler func(http.ResponseWriter, *http.Request, User)

func requireAuth(db *sql.DB, next authenticatedHandler) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie(sessionCookieName)

		if err != nil || len(cookie.Value) != 64 {
			authError(w, http.StatusUnauthorized, "Please log in")
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()

		var user User

		err = db.QueryRowContext(ctx, `
			SELECT users.id, users.name, users.email
			FROM sessions
			JOIN users ON users.id = sessions.user_id
			WHERE sessions.token_hash = $1 
			AND sessions.expires_at > NOW()
		`, hashSessionToken(cookie.Value)).Scan(&user.ID, &user.Name, &user.Email)

		if errors.Is(err, sql.ErrNoRows) {
			// Unknown, expired, or logged-out token: simply not logged in.
			clearSessionCookie(w)
			authError(w, http.StatusUnauthorized, "Please log in")
			return
		}

		if err != nil {
			log.Printf("Check session: %v", err)
			authError(w, http.StatusUnauthorized, "Please log in")
			return
		}

		next(w, r, user)
	}
}

func meHandler(w http.ResponseWriter, _ *http.Request, user User) {
	authJson(w, http.StatusOK, user)
}

func trustedBrowserRequest(next http.HandlerFunc) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        origin := r.Header.Get("Origin")
        frontend := os.Getenv("FRONTEND_ORIGIN")

        // Reject cross-site browser requests.
        if r.Header.Get("Sec-Fetch-Site") == "cross-site" {
            authError(w, http.StatusForbidden, "Cross-site requests are not allowed")
            return
        }

        // Validate Origin whenever the client provides it.
        if origin != "" && origin != frontend {
            authError(w, http.StatusForbidden, "Origin is not allowed")
            return
        }

        // Requests without Origin, such as Postman, are allowed.
        next(w, r)
    }
}
