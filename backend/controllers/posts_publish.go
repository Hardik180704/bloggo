package controllers

import (
	"context"
	"database/sql"
	"errors"
	"log"
	"net/http"
	"time"

	"bloggo/backend/models"
	"bloggo/backend/web"
)

func PublishPost(db *sql.DB) func(http.ResponseWriter, *http.Request, *models.User) {
	return func(w http.ResponseWriter, r *http.Request, user *models.User) {
		id, ok := ReadPostID(w, r)

		if !ok {
			return
		}

		var input models.PublishInput

		if !web.ReadJSON(w, r, &input) {
			return
		}

		if input.Published == nil {
			web.Error(w, http.StatusBadRequest, "Published must be set to true or false")
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()

		var post models.Post

		err := db.QueryRowContext(ctx, `
			UPDATE posts
			SET published = $1, updated_at = NOW()
			WHERE id = $2 AND author_id = $3
			RETURNING id, author_id, title, body, published, created_at, updated_at
		`, *input.Published, id, user.ID).Scan(
			&post.ID,
			&post.AuthorID,
			&post.Title,
			&post.Body,
			&post.Published,
			&post.CreatedAt,
			&post.UpdatedAt,
		)

		if errors.Is(err, sql.ErrNoRows) {
			web.Error(w, http.StatusNotFound, "Post not found")
			return
		}

		if err != nil {
			log.Printf("Publish post: %v", err)
			web.Error(w, http.StatusInternalServerError, "Could not change publication status")
			return
		}

		web.JSON(w, http.StatusOK, post)
	}
}
