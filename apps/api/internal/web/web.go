// Package web holds the JSON and validation helpers shared by the controllers.
package web

import (
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"mime"
	"net/http"
	"net/mail"
	"strings"
	"unicode"
	"unicode/utf8"
)

const maxBody = 64 << 10 // 64 KB

// FieldErrors maps a form field name to the message shown beside it.
type FieldErrors map[string]string

type errorBody struct {
	Message string      `json:"message"`
	Fields  FieldErrors `json:"fields,omitempty"`
}

// JSON writes a JSON response.
func JSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(value); err != nil {
		slog.Error("write response", "error", err)
	}
}

// Error writes {"error": {"message": ...}}.
func Error(w http.ResponseWriter, status int, message string) {
	JSON(w, status, map[string]errorBody{"error": {Message: message}})
}

// Invalid reports which fields need fixing.
func Invalid(w http.ResponseWriter, fields FieldErrors) {
	JSON(w, http.StatusUnprocessableEntity, map[string]errorBody{
		"error": {Message: "Please fix the highlighted fields.", Fields: fields},
	})
}

// ServerError logs the cause and hides it from the visitor.
func ServerError(w http.ResponseWriter, r *http.Request, err error) {
	slog.Error("request failed", "path", r.URL.Path, "error", err)
	Error(w, http.StatusInternalServerError, "We couldn't save your message. Please try again in a moment.")
}

// Decode reads one JSON object into dst. On failure it writes the response and returns false.
func Decode(w http.ResponseWriter, r *http.Request, dst any) bool {
	if kind, _, _ := mime.ParseMediaType(r.Header.Get("Content-Type")); kind != "application/json" {
		Error(w, http.StatusUnsupportedMediaType, "Send the request as JSON.")
		return false
	}
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody))
	err := decoder.Decode(dst)
	if err == nil && !errors.Is(decoder.Decode(&struct{}{}), io.EOF) {
		err = errors.New("unexpected data after the JSON object")
	}
	if err == nil {
		return true
	}
	var tooLarge *http.MaxBytesError
	if errors.As(err, &tooLarge) {
		Error(w, http.StatusRequestEntityTooLarge, "That message is too long.")
	} else {
		Error(w, http.StatusBadRequest, "The request could not be read.")
	}
	return false
}

// Line checks a single-line value. Line breaks are refused so the value is safe to
// use later in places such as an email subject.
func (f FieldErrors) Line(field string, value *string, required bool, max int) {
	f.Text(field, value, required, max)
	if f[field] == "" && strings.ContainsFunc(*value, unicode.IsControl) {
		f[field] = "Use a single line of plain text."
	}
}

// Text trims the value and checks that it is present and short enough.
func (f FieldErrors) Text(field string, value *string, required bool, max int) {
	*value = strings.TrimSpace(*value)
	switch {
	case required && *value == "":
		f[field] = "This field is required."
	case utf8.RuneCountInString(*value) > max:
		f[field] = "This is too long."
	case strings.ContainsRune(*value, 0):
		f[field] = "This contains a character we can't store."
	}
}

// Email checks for a plain address such as name@example.com.
func (f FieldErrors) Email(field string, value *string) {
	f.Line(field, value, true, 254)
	if f[field] != "" {
		return
	}
	address, err := mail.ParseAddress(*value)
	if err != nil || address.Address != *value || !strings.Contains((*value)[strings.LastIndex(*value, "@"):], ".") {
		f[field] = "Enter an email address like name@example.com."
	}
}
