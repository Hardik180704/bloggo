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

func DeletePost(db *sql.DB) func(http.ResponseWriter, *http.Request, *models.User) {
	return func(w http.ResponseWriter, r *http.Request, user *models.User) {
		id, ok := ReadPostID(w, r)

		if !ok {
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()

		result, err := db.ExecContext(ctx, `
			DELETE FROM posts
			WHERE id = $1 AND author_id = $2
		`, id, user.ID)

		if err != nil {
			log.Printf("Count deleted posts: %v", err)
			web.Error(w, http.StatusInternalServerError, "Could not delete post")
			return
		}

		count, err := result.RowsAffected()

		if err != nil {
			log.Printf("Count deleted posts: %v", err)
			web.Error(w, http.StatusInternalServerError, "Could not confirm deletion")
			return
		}

		if count == 0 {
			web.Error(w, http.StatusNotFound, "Post not found")
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}
