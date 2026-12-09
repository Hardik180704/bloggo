package controllers

import (
	"net/http"
	"strconv"

	"bloggo/backend/web"
)

func ReadPostID(w http.ResponseWriter, r *http.Request) (int64, bool) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)

	if err != nil || id < 1 {
		web.Error(w, http.StatusBadRequest, "Post ID must be a positive integer")
		return 0, false
	}

	return id, true
}
