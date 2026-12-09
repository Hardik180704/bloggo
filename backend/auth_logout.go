package main

import (
	"database/sql"
	"net/http"
	"context"
	"time"
	"log" 
)

func logoutHandler(db *sql.DB) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie(sessionCookieName)

		if err == nil {
			ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
			defer cancel()

			_, err = db.ExecContext(ctx, `
				DELETE FROM sessions
				WHERE token_hash = $1
			`, hashSessionToken(cookie.Value))

			if err != nil {
				log.Printf("Delete session: %v", err)
				authError(w, http.StatusInternalServerError, "Could not log out")
				return
			}
		}
		clearSessionCookie(w)
		authJson(w, http.StatusOK, map[string]string{"message": "Logged out successfully"})
	}
}