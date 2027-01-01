// Package projectrequest handles enquiries from the Start a Project page.
package projectrequest

import (
	"context"
	"slices"

	"robotics-site/api/internal/web"
)

// Request is one submission of the project form.
type Request struct {
	Name        string `json:"name"`
	Email       string `json:"email"`
	Company     string `json:"company"`
	Area        string `json:"area"`
	Description string `json:"description"`
}

// Store saves project requests.
type Store interface {
	Save(ctx context.Context, r Request) error
}

// allowedAreas must match the ids in apps/web/content/solutions.ts, plus "unsure".
var allowedAreas = []string{"software", "autonomy", "electronics", "mechanical", "unsure"}

func (r *Request) validate() web.FieldErrors {
	errs := web.FieldErrors{}
	errs.Line("name", &r.Name, true, 100)
	errs.Email("email", &r.Email)
	errs.Line("company", &r.Company, false, 150)
	errs.Text("description", &r.Description, true, 5000)
	if !slices.Contains(allowedAreas, r.Area) {
		errs["area"] = "Choose one of the options."
	}
	return errs
}
