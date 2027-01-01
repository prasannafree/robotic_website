package projectrequest

import (
	"net/http"

	"robotics-site/api/internal/web"
)

// Create handles POST /api/v1/project-requests.
func Create(store Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var input struct {
			Request
			Website string `json:"website"` // spam trap, always empty for people
		}
		if !web.Decode(w, r, &input) {
			return
		}
		if input.Website == "" {
			if errs := input.validate(); len(errs) > 0 {
				web.Invalid(w, errs)
				return
			}
			if err := store.Save(r.Context(), input.Request); err != nil {
				web.ServerError(w, r, err)
				return
			}
		}
		web.JSON(w, http.StatusCreated, map[string]string{"status": "received"})
	}
}
