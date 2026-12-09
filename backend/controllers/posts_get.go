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

func GetPost(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, ok := ReadPostID(w, r)

		if !ok {
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()

		var post models.Post

		err := db.QueryRowContext(ctx,
			`SELECT
			id,
			author_id,
			title, body,
			published,
			created_at,
			updated_at
			FROM posts
			WHERE id = $1 AND published = true
			`, id).Scan(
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
			log.Printf("Get post: %v", err)
			web.Error(w, http.StatusInternalServerError, "Could not load post")
			return
		}

		web.JSON(w, http.StatusOK, post)
	}
}
