package server

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"robotics-site/api/internal/contact"
	"robotics-site/api/internal/projectrequest"
)

const (
	validProject = `{"name":" Asha ","email":"asha@example.com","company":"","area":"software","description":"Arm stops mid-cycle","website":""}`
	validContact = `{"name":"Asha","email":"asha@example.com","message":"Hello","website":""}`
)

func send(h http.Handler, method, path, contentType, body string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	req.Header.Set("Content-Type", contentType)
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func TestSavesValidSubmissions(t *testing.T) {
	projects, contacts := &projectrequest.MemoryStore{}, &contact.MemoryStore{}
	h := New(Stores{projects, contacts}, NewRateLimiter(1000, false))

	if rec := send(h, "POST", "/api/v1/project-requests", "application/json", validProject); rec.Code != 201 {
		t.Fatalf("project: got %d %s", rec.Code, rec.Body)
	}
	if rec := send(h, "POST", "/api/v1/contact", "application/json; charset=utf-8", validContact); rec.Code != 201 {
		t.Fatalf("contact: got %d %s", rec.Code, rec.Body)
	}
	if got := projects.All(); len(got) != 1 || got[0].Name != "Asha" || got[0].Area != "software" {
		t.Errorf("saved projects = %+v", got)
	}
	if got := contacts.All(); len(got) != 1 || got[0].Message != "Hello" {
		t.Errorf("saved contacts = %+v", got)
	}
}

func TestRejectsInvalidFields(t *testing.T) {
	projects := &projectrequest.MemoryStore{}
	h := New(Stores{projects, &contact.MemoryStore{}}, NewRateLimiter(1000, false))
	tests := map[string]struct{ body, field string }{
		"blank name":         {strings.Replace(validProject, " Asha ", "  ", 1), "name"},
		"line break in name": {strings.Replace(validProject, " Asha ", `Asha\r\nBcc: x@example.com`, 1), "name"},
		"bad email":          {strings.Replace(validProject, "asha@example.com", "asha", 1), "email"},
		"email no dot":       {strings.Replace(validProject, "asha@example.com", "asha@host", 1), "email"},
		"email with name":    {strings.Replace(validProject, "asha@example.com", "Asha <asha@example.com>", 1), "email"},
		"unknown area":       {strings.Replace(validProject, "software", "cooking", 1), "area"},
		"long description":   {strings.Replace(validProject, "Arm stops mid-cycle", strings.Repeat("a", 5001), 1), "description"},
		"null character":     {strings.Replace(validProject, "Arm stops", `Arm\u0000`, 1), "description"},
	}
	for name, tc := range tests {
		t.Run(name, func(t *testing.T) {
			rec := send(h, "POST", "/api/v1/project-requests", "application/json", tc.body)
			var got struct {
				Error struct{ Fields map[string]string }
			}
			if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil {
				t.Fatal(err)
			}
			if rec.Code != 422 || len(got.Error.Fields) != 1 || got.Error.Fields[tc.field] == "" {
				t.Errorf("got %d %v, want 422 for %q only", rec.Code, got.Error.Fields, tc.field)
			}
		})
	}
	if n := len(projects.All()); n != 0 {
		t.Errorf("saved %d invalid requests", n)
	}
}

func TestSpamTrapIsNotSaved(t *testing.T) {
	contacts := &contact.MemoryStore{}
	h := New(Stores{&projectrequest.MemoryStore{}, contacts}, NewRateLimiter(1000, false))
	body := strings.Replace(validContact, `"website":""`, `"website":"spam.example"`, 1)
	if rec := send(h, "POST", "/api/v1/contact", "application/json", body); rec.Code != 201 {
		t.Errorf("got %d, want 201", rec.Code)
	}
	if n := len(contacts.All()); n != 0 {
		t.Errorf("saved %d spam messages", n)
	}
}

func TestRequestErrors(t *testing.T) {
	h := New(Stores{&projectrequest.MemoryStore{}, &contact.MemoryStore{}}, NewRateLimiter(1000, false))
	tests := map[string]struct {
		method, path, contentType, body string
		want                            int
	}{
		"health":        {"GET", "/api/v1/health", "", "", 200},
		"unknown path":  {"GET", "/api/v1/nope", "", "", 404},
		"wrong method":  {"GET", "/api/v1/contact", "", "", 405},
		"not json":      {"POST", "/api/v1/contact", "text/plain", validContact, 415},
		"broken json":   {"POST", "/api/v1/contact", "application/json", `{"name":`, 400},
		"two objects":   {"POST", "/api/v1/contact", "application/json", validContact + validContact, 400},
		"too large":     {"POST", "/api/v1/contact", "application/json", `{"message":"` + strings.Repeat("a", 70<<10) + `"}`, 413},
		"empty contact": {"POST", "/api/v1/contact", "application/json", `{}`, 422},
	}
	for name, tc := range tests {
		t.Run(name, func(t *testing.T) {
			if rec := send(h, tc.method, tc.path, tc.contentType, tc.body); rec.Code != tc.want {
				t.Errorf("got %d %s, want %d", rec.Code, rec.Body, tc.want)
			}
		})
	}
}

type brokenStore struct{}

func (brokenStore) Save(context.Context, contact.Message) error {
	return errors.New("password=secret")
}

func TestStoreFailureHidesDetails(t *testing.T) {
	h := New(Stores{&projectrequest.MemoryStore{}, brokenStore{}}, NewRateLimiter(1000, false))
	rec := send(h, "POST", "/api/v1/contact", "application/json", validContact)
	if rec.Code != 500 || strings.Contains(rec.Body.String(), "secret") {
		t.Errorf("got %d %s", rec.Code, rec.Body)
	}
}
