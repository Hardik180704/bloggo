package main

import (
	"database/sql"
	"net/http"
	"log"
	"errors"
	"context"
	"time"
)

func getPostHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
        id, ok := readPostId(w, r)

		if !ok {
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()

		var post Post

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
			authError(w, http.StatusNotFound, "Post not found")
			return
		}

		if err != nil {
			log.Printf("Get post: %v", err)
			authError(w, http.StatusInternalServerError, "Could not load post")
			return
		}

		authJson(w, http.StatusOK, post)
	}
}
