package main

import (
	"errors"
	"log"
	"net/http"
	"os"
	"time"

	"bloggo/backend/config"
	"bloggo/backend/controllers"
	"bloggo/backend/database"
	"bloggo/backend/middleware"

	_ "github.com/jackc/pgx/v5/stdlib"
)

func main() {
	if err := run(); err != nil {
		log.Print(err)
		os.Exit(1)
	}
}

func run() error {
	if err := config.Load(); err != nil {
		return err
	}

	url := config.DatabaseURL()
	if url == "" {
		return errors.New("DATABASE_URL is required")
	}

	db, err := database.Open(url)
	if err != nil {
		return err
	}
	defer db.Close()

	mux := http.NewServeMux()

	mux.HandleFunc("GET /health", controllers.Health(db))

	mux.HandleFunc("POST /api/preview", controllers.Preview)

	mux.HandleFunc("POST /api/auth/register", middleware.TrustedBrowserRequest(controllers.Register(db)))

	mux.HandleFunc("POST /api/auth/login", middleware.TrustedBrowserRequest(controllers.Login(db)))

	mux.HandleFunc("POST /api/auth/logout", middleware.TrustedBrowserRequest(controllers.Logout(db)))

	mux.HandleFunc("GET /api/auth/me", middleware.RequireAuth(db, controllers.Me))

	mux.HandleFunc("POST /api/posts", middleware.TrustedBrowserRequest(middleware.RequireAuth(db, controllers.CreatePost(db))))

	mux.HandleFunc("GET /api/posts", controllers.ListPosts(db))

	mux.HandleFunc("GET /api/posts/{id}", controllers.GetPost(db))

	mux.HandleFunc("PUT /api/posts/{id}", middleware.RequireAuth(db, controllers.UpdatePost(db)))

	mux.HandleFunc("PATCH /api/posts/{id}/publish", middleware.TrustedBrowserRequest(middleware.RequireAuth(db, controllers.PublishPost(db))))

	mux.HandleFunc("DELETE /api/posts/{id}", middleware.TrustedBrowserRequest(middleware.RequireAuth(db, controllers.DeletePost(db))))

	mux.HandleFunc("GET /api/me/posts", middleware.RequireAuth(db, controllers.MyPosts(db)))

	server := &http.Server{
		Addr:              "localhost:8080",
		Handler:           middleware.AllowFrontend(mux),
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Println("API running at http://localhost:8080")

	return server.ListenAndServe()
}
