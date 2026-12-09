package controllers

import (
	"context"
	"database/sql"
	"log"
	"net/http"
	"time"

	"bloggo/backend/auth"
	"bloggo/backend/web"
)

func Logout(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie(auth.CookieName)

		if err == nil {
			ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
			defer cancel()

			_, err = db.ExecContext(ctx, `
				DELETE FROM sessions
				WHERE token_hash = $1
			`, auth.HashToken(cookie.Value))

			if err != nil {
				log.Printf("Delete session: %v", err)
				web.Error(w, http.StatusInternalServerError, "Could not log out")
				return
			}
		}
		auth.ClearCookie(w)
		web.JSON(w, http.StatusOK, map[string]string{"message": "Logged out successfully"})
	}
}
