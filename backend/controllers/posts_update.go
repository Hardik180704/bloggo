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

func UpdatePost(db *sql.DB) func(http.ResponseWriter, *http.Request, *models.User) {
	return func(w http.ResponseWriter, r *http.Request, user *models.User) {
		id, ok := ReadPostID(w, r)

		if !ok {
			return
		}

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
			UPDATE posts
			SET title = $1, body = $2, updated_at = NOW()
			WHERE id = $3 AND author_id = $4
			RETURNING id, author_id, title, body, published, created_at, updated_at
		`, input.Title, input.Body, id, user.ID).Scan(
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
			log.Printf("Update post: %v", err)
			web.Error(w, http.StatusInternalServerError, "Could not update post")
			return
		}

		web.JSON(w, http.StatusOK, post)
	}
}
