package main

import (
	"database/sql"
	"net/http"
	"time"
	"context"
	"errors"
	"log"

	"golang.org/x/crypto/bcrypt"
)

type LoginInput struct {
	Email string `json:"email"`
	Password string `json:"password"`
}

func loginHandler(db *sql.DB) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
		var input LoginInput

		if !readAuthJson(w, r, &input) {
			return
		}

		email, err := cleanEmail(input.Email)

		if err != nil || len(input.Password) < 8 || len(input.Password) > 72 {
			authError(w, http.StatusUnauthorized, "Invalid email or password")
			return
		}
		
		ctx, cancel := context.WithTimeout(r.Context(), 5 * time.Second)
		defer cancel()

		var user User
		var storedHash string
		err = db.QueryRowContext(ctx, `
			SELECT id, name, email, password_hash
			FROM users
			WHERE email = $1
		`, email).Scan(&user.ID, &user.Name, &user.Email, &storedHash)
		
		if errors.Is(err, sql.ErrNoRows) {
			authError(w, http.StatusUnauthorized, "Invalid email or password")
			return
		}

		if err != nil {
			log.Printf("Find login user: %v", err)
			authError(w, http.StatusUnauthorized, "Could not log in")
			return
		}

		// Compare the provided password with the stored hash
		err = bcrypt.CompareHashAndPassword([]byte(storedHash), []byte(input.Password))
		if err != nil {
			authError(w, http.StatusUnauthorized, "Invalid email or password")
			return
		}

		token, expiresAt, err := createSession(ctx, db, user.ID)

        if err != nil {
			log.Printf("Create session: %v", err)
			authError(w, http.StatusInternalServerError, "Could not log in")
			return
		}

		setSessionCookie(w, token, expiresAt)
		authJson(w, http.StatusOK, user)
	}
}