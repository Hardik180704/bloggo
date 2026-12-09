package controllers

import (
	"context"
	"database/sql"
	"errors"
	"log"
	"net/http"
	"strings"
	"time"

	"bloggo/backend/models"
	"bloggo/backend/web"

	"github.com/jackc/pgx/v5/pgconn"
	"golang.org/x/crypto/bcrypt"
)

type RegisterInput struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

func Register(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var input RegisterInput

		if !web.ReadJSON(w, r, &input) {
			return
		}

		input.Name = strings.TrimSpace(input.Name)
		if input.Name == "" || len(input.Name) > 100 {
			web.Error(w, http.StatusBadRequest, "Name must be 1-100 bytes")
			return
		}

		email, err := models.CleanEmail(input.Email)

		if err != nil {
			web.Error(w, http.StatusBadRequest, err.Error())
			return
		}

		if len(input.Password) < 8 || len(input.Password) > 72 {
			web.Error(w, http.StatusBadRequest, "Password must be 8 - 72 bytes")
			return
		}

		hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)

		if err != nil {
			log.Printf("hash password: %v", err)
			web.Error(w, http.StatusInternalServerError, "Could not create account")
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()

		var user models.User

		err = db.QueryRowContext(ctx, `
			INSERT INTO users (name, email, password_hash)
			VALUES ($1, $2, $3)
			RETURNING id, name, email
		`, input.Name, email, string(hash)).Scan(&user.ID, &user.Name, &user.Email)

		if err != nil {
			var databaseError *pgconn.PgError
			if errors.As(err, &databaseError) && databaseError.Code == "23505" {
				web.Error(w, http.StatusConflict, "Email address is already registered")
				return
			}
			log.Printf("insert user: %v", err)
			web.Error(w, http.StatusInternalServerError, "Could not create account")
			return
		}

		web.JSON(w, http.StatusCreated, user)
	}
}
