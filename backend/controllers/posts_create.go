package controllers

import (
	"context"
	"database/sql"
	"log"
	"net/http"
	"time"

	"bloggo/backend/models"
	"bloggo/backend/web"
)

func CreatePost(db *sql.DB) func(http.ResponseWriter, *http.Request, *models.User) {
	return func(w http.ResponseWriter, r *http.Request, user *models.User) {
		var input models.PostInput

		if !web.ReadJSON(w, r, &input) {
			return
		}

		err := models.ValidatePost(&input)

		if err != nil {
			web.Error(w, http.StatusBadRequest, err.Error())
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()

		var post models.Post

		err = db.QueryRowContext(ctx, `
			INSERT INTO posts (author_id, title, body)
			VALUES ($1, $2, $3)
			RETURNING id, author_id, title, body, published, created_at, updated_at
		`, user.ID, input.Title, input.Body).Scan(
			&post.ID, &post.AuthorID, &post.Title, &post.Body, &post.Published, &post.CreatedAt, &post.UpdatedAt,
		)

		if err != nil {
			log.Printf("Create post: %v", err)
			web.Error(w, http.StatusInternalServerError, "Could not create post")
			return
		}

		web.JSON(w, http.StatusCreated, post)
	}
}
