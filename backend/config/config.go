package config

import (
	"os"

	"github.com/joho/godotenv"
)

// Load reads the .env file. An error propagates so startup can fail loudly.
func Load() error {
	return godotenv.Load()
}

func DatabaseURL() string {
	return os.Getenv("DATABASE_URL")
}

func FrontendOrigin() string {
	return os.Getenv("FRONTEND_ORIGIN")
}

func CookieSecure() bool {
	return os.Getenv("COOKIE_SECURE") == "true"
}
