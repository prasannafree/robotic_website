// Package server connects URLs to controllers.
package server

import (
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"

	"robotics-site/api/internal/contact"
	"robotics-site/api/internal/projectrequest"
	"robotics-site/api/internal/web"
)

// Stores are the places submissions are saved.
type Stores struct {
	ProjectRequests projectrequest.Store
	Contacts        contact.Store
}

// New returns the API's routes.
func New(stores Stores, limiter *RateLimiter) http.Handler {
	r := chi.NewRouter()
	r.Use(middleware.Logger, middleware.Recoverer, middleware.Timeout(10*time.Second))
	r.NotFound(func(w http.ResponseWriter, _ *http.Request) {
		web.Error(w, http.StatusNotFound, "Not found.")
	})
	r.MethodNotAllowed(func(w http.ResponseWriter, _ *http.Request) {
		web.Error(w, http.StatusMethodNotAllowed, "Method not allowed.")
	})
	r.Route("/api/v1", func(r chi.Router) {
		r.Get("/health", func(w http.ResponseWriter, _ *http.Request) {
			web.JSON(w, http.StatusOK, map[string]string{"status": "ok"})
		})
		r.Group(func(r chi.Router) {
			r.Use(limiter.Middleware)
			r.Post("/project-requests", projectrequest.Create(stores.ProjectRequests))
			r.Post("/contact", contact.Create(stores.Contacts))
		})
	})
	return r
}
