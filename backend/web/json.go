package web

import (
	"encoding/json"
	"io"
	"log"
	"mime"
	"net/http"
)

func ReadJSON(w http.ResponseWriter, r *http.Request, destination any) bool {
	contentType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || contentType != "application/json" {
		Error(w, http.StatusUnsupportedMediaType, "Content-Type must be application/json")
		return false
	}

	r.Body = http.MaxBytesReader(w, r.Body, 1048576)
	defer r.Body.Close()

	body, err := io.ReadAll(r.Body)
	if err != nil {
		Error(w, http.StatusBadRequest, "Failed to read request body")
		return false
	}

	err = json.Unmarshal(body, destination)
	if err != nil {
		Error(w, http.StatusBadRequest, "Failed to parse request body")
		return false
	}

	return true
}

// JSON answers with a JSON body and cache-busting headers.
func JSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)

	err := json.NewEncoder(w).Encode(value)

	if err != nil {
		log.Printf("write json response: %v", err)
	}
}

func Error(w http.ResponseWriter, status int, message string) {
	JSON(w, status, map[string]string{"error": message})
}
