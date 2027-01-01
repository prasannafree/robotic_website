// Package contact handles general messages from the Contact page.
package contact

import (
	"context"

	"robotics-site/api/internal/web"
)

// Message is one submission of the contact form.
type Message struct {
	Name    string `json:"name"`
	Email   string `json:"email"`
	Message string `json:"message"`
}

// Store saves messages.
type Store interface {
	Save(ctx context.Context, m Message) error
}

func (m *Message) validate() web.FieldErrors {
	errs := web.FieldErrors{}
	errs.Line("name", &m.Name, true, 100)
	errs.Email("email", &m.Email)
	errs.Text("message", &m.Message, true, 5000)
	return errs
}
