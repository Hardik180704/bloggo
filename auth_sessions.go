package main

import (
	"crypto/sha256"
	"encoding/hex"
	"database/sql"
	"crypto/rand"
	"net/http" 
	"context"
	"os"
	"time"
)

const sessionCookieName = "go_blog_session"
const sessionLifeTime = 7 * 24 * time.Hour

func hashSessionToken(token string) string {
    sum := sha256.Sum256([]byte(token))
    return hex.EncodeToString(sum[:])
}

func createSession(ctx context.Context, db *sql.DB, userID int64) (string, time.Time, error) {
    bytes := make([]byte, 32)

	_, err := rand.Read(bytes)
	if err != nil {
		return "", time.Time{}, err
	}

	token := hex.EncodeToString(bytes)
    expiresAt := time.Now().Add(sessionLifeTime)

	_, err = db.ExecContext(ctx, `
		INSERT INTO sessions (token_hash, user_id, expires_at)
		VALUES ($1, $2, $3)
	`, 
	hashSessionToken(token), 
	userID, 
	expiresAt)

	if err != nil {
		return "", time.Time{}, err
	}

	return token, expiresAt, nil
}

func setSessionCookie(w http.ResponseWriter, token string, expiresAt time.Time) {
	http.SetCookie(w, &http.Cookie{
		Name: sessionCookieName,
		Value: token,
		Path: "/",
		HttpOnly: true,
		Secure: os.Getenv("COOKIE_SECURE") == "true",
		SameSite: http.SameSiteLaxMode,
		Expires: expiresAt,
		MaxAge: int(sessionLifeTime / time.Second),
	})
}

func clearSessionCookie(w http.ResponseWriter) {
	http.SetCookie(w, &http.Cookie{
		Name: sessionCookieName,
		Value: "",
		Path: "/",
		HttpOnly: true,
		Secure: os.Getenv("COOKIE_SECURE") == "true",
		SameSite: http.SameSiteLaxMode,
		Expires: time.Unix(1, 0),
		MaxAge: -1,
	})
}