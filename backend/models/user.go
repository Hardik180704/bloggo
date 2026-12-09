package models

import (
	"errors"
	"net/mail"
	"strings"
)

type User struct {
	ID    int64  `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
}

func CleanEmail(value string) (string, error) {
	email := strings.ToLower(strings.TrimSpace(value))
	address, err := mail.ParseAddress(email)

	if err != nil {
		return "", errors.New("Enter a valid email address")
	}

	if address.Address != email {
		return "", errors.New("Enter a valid email address")
	}

	return email, nil
}
