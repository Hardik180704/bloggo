package middleware

import (
	"net/http"

	"bloggo/backend/config"
	"bloggo/backend/web"
)

// TrustedBrowserRequest rejects browser-initiated cross-site requests:
// `Sec-Fetch-Site: cross-site` is always refused, and an `Origin` header is
// only accepted when it matches the configured frontend origin.
func TrustedBrowserRequest(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		frontend := config.FrontendOrigin()

		// Reject cross-site browser requests.
		if r.Header.Get("Sec-Fetch-Site") == "cross-site" {
			web.Error(w, http.StatusForbidden, "Cross-site requests are not allowed")
			return
		}

		// Validate Origin whenever the client provides it.
		if origin != "" && origin != frontend {
			web.Error(w, http.StatusForbidden, "Origin is not allowed")
			return
		}

		// Requests without Origin, such as Postman, are allowed.
		next(w, r)
	}
}
