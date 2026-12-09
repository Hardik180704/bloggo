package controllers

import (
	"net/http"

	"bloggo/backend/models"
	"bloggo/backend/web"
)

func Me(w http.ResponseWriter, _ *http.Request, user *models.User) {
	web.JSON(w, http.StatusOK, user)
}
