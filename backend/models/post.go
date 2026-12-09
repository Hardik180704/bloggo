package models

import (
	"errors"
	"strings"
	"time"
)

type Post struct {
	ID        int64     `json:"id"`
	AuthorID  int64     `json:"author_id"`
	Title     string    `json:"title"`
	Body      string    `json:"body"`
	Published string    `json:"published"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type PostInput struct {
	Title string `json:"title"`
	Body  string `json:"body"`
}

type PublishInput struct {
	Published *bool `json:"published"`
}

func ValidatePost(input *PostInput) error {
	input.Title = strings.TrimSpace(input.Title)
	input.Body = strings.TrimSpace(input.Body)

	if input.Title == "" || len(input.Title) > 200 {
		return errors.New("Title must be 1 - 200 bytes")
	}

	if input.Body == "" || len(input.Body) > 10000 {
		return errors.New("Body must be 1 - 10000 bytes")
	}

	return nil
}
