package controllers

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

	"golang.org/x/crypto/bcrypt"
)

type LoginInput struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func Login(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var input LoginInput

		if !web.ReadJSON(w, r, &input) {
			return
		}

		email, err := models.CleanEmail(input.Email)

		if err != nil || len(input.Password) < 8 || len(input.Password) > 72 {
			web.Error(w, http.StatusUnauthorized, "Invalid email or password")
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()

		var user models.User
		var storedHash string
		err = db.QueryRowContext(ctx, `
			SELECT id, name, email, password_hash
			FROM users
			WHERE email = $1
		`, email).Scan(&user.ID, &user.Name, &user.Email, &storedHash)

		if errors.Is(err, sql.ErrNoRows) {
			web.Error(w, http.StatusUnauthorized, "Invalid email or password")
			return
		}

		if err != nil {
			log.Printf("Find login user: %v", err)
			web.Error(w, http.StatusUnauthorized, "Could not log in")
			return
		}

		// Compare the provided password with the stored hash
		err = bcrypt.CompareHashAndPassword([]byte(storedHash), []byte(input.Password))
		if err != nil {
			web.Error(w, http.StatusUnauthorized, "Invalid email or password")
			return
		}

		token, expiresAt, err := auth.CreateSession(ctx, db, user.ID)

		if err != nil {
			log.Printf("Create session: %v", err)
			web.Error(w, http.StatusInternalServerError, "Could not log in")
			return
		}

		auth.SetCookie(w, token, expiresAt)
		web.JSON(w, http.StatusOK, user)
	}
}
