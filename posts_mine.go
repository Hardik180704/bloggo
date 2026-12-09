package main

import (
	"database/sql"
	"net/http"
	"context"
	"time"
	"log"
)

func myPostsHandler(db *sql.DB) authenticatedHandler {
    return func(w http.ResponseWriter, r *http.Request, user User) {
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()

		rows, err := db.QueryContext(ctx, `
			SELECT id, author_id, title, body, published, created_at, updated_at
			FROM posts
			WHERE author_id = $1
			ORDER BY created_at DESC, id DESC
			LIMIT 50
		`, user.ID)

		if err != nil {
			log.Printf("List my posts: %v", err)
			authError(w, http.StatusInternalServerError, "Could not load posts")
			return
		}

		defer rows.Close()

		posts := []Post{}
		for rows.Next() {
			var post Post

			err := rows.Scan(
				&post.ID, 
				&post.AuthorID, 
				&post.Title, 
				&post.Body, 
				&post.Published, 
				&post.CreatedAt, 
				&post.UpdatedAt,
			)

			if err != nil {
				log.Printf("Scan posts: %v", err)
				authError(w, http.StatusInternalServerError, "Could not load posts")
				return
			}

			posts = append(posts, post)
		}

		if err := rows.Err(); err != nil {
			log.Printf("List my posts: %v", err)
			authError(w, http.StatusInternalServerError, "Could not load posts")
			return
		}

		authJson(w, http.StatusOK, posts)
    }
}