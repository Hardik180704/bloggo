package main

import (
	"errors"
	"github.com/joho/godotenv"
	"log"
	"net/http"
	"os"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
)

func main() {

	if err := run(); err != nil {
		log.Print(err)
		os.Exit(1)
	}
}

func run() error {
	if err := godotenv.Load(); err != nil {
		return err
	}

	url := os.Getenv("DATABASE_URL")
	if url == "" {
		return errors.New("DATABASE_URL is required")
	}

	db, err := openDB(url)
	if err != nil {
		return err
	}
	defer db.Close()

	mux := http.NewServeMux()

	mux.HandleFunc("GET /health", healthHandler(db))

	mux.HandleFunc("POST /api/preview", previewHandler)

	mux.HandleFunc("POST /api/auth/register", trustedBrowserRequest(registerHandler(db)))

	mux.HandleFunc("POST /api/auth/login", trustedBrowserRequest(loginHandler(db)))

	mux.HandleFunc("POST /api/auth/logout", trustedBrowserRequest(logoutHandler(db)))

	mux.HandleFunc("GET /api/auth/me", requireAuth(db, meHandler))

	mux.HandleFunc("POST /api/posts", trustedBrowserRequest(requireAuth(db, createPostHandler(db))))

	mux.HandleFunc("GET /api/posts", listPostsHandler(db))

	mux.HandleFunc("GET /api/posts/{id}", getPostHandler(db))

	mux.HandleFunc("PUT /api/posts/{id}", requireAuth(db, updatePostHandler(db)))

	mux.HandleFunc("PATCH /api/posts/{id}/publish", trustedBrowserRequest(requireAuth(db, publishPostHandler(db))))

	mux.HandleFunc("DELETE /api/posts/{id}", trustedBrowserRequest(requireAuth(db, deletePostHandler(db))))

	mux.HandleFunc("GET /api/me/posts", requireAuth(db, myPostsHandler(db)))

	server := &http.Server{
		Addr:              "localhost:8080",
		Handler:           allowFrontend(mux),
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Println("API running at http://localhost:8080")

	return server.ListenAndServe()
}
