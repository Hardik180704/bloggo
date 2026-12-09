package middleware

import (
	"context"
	"database/sql"
	"errors"
	"log"
	"net/http"
	"time"

	"bloggo/backend/auth"
	"bloggo/backend/models"
	"bloggo/backend/web"
)

// RequireAuth resolves the session cookie into the owning user before the
// handler runs. Unknown, expired, or logged-out tokens clear the cookie and
// answer 401.
func RequireAuth(db *sql.DB, next func(http.ResponseWriter, *http.Request, *models.User)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie(auth.CookieName)

		if err != nil || len(cookie.Value) != 64 {
			web.Error(w, http.StatusUnauthorized, "Please log in")
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()

		var user models.User

		err = db.QueryRowContext(ctx, `
			SELECT users.id, users.name, users.email
			FROM sessions
			JOIN users ON users.id = sessions.user_id
			WHERE sessions.token_hash = $1
			AND sessions.expires_at > NOW()
		`, auth.HashToken(cookie.Value)).Scan(&user.ID, &user.Name, &user.Email)

		if errors.Is(err, sql.ErrNoRows) {
			// Unknown, expired, or logged-out token: simply not logged in.
			auth.ClearCookie(w)
			web.Error(w, http.StatusUnauthorized, "Please log in")
			return
		}

		if err != nil {
			log.Printf("Check session: %v", err)
			web.Error(w, http.StatusUnauthorized, "Please log in")
			return
		}

		next(w, r, &user)
	}
}
