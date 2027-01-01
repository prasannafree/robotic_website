package server

import (
	"context"
	"os"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"

	"robotics-site/api/internal/contact"
	"robotics-site/api/internal/projectrequest"
	"robotics-site/api/migrations"
)

// Runs only when TEST_DATABASE_URL points at a database you can throw away.
func TestPostgres(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("TEST_DATABASE_URL is not set")
	}
	ctx := context.Background()
	for range 2 { // running migrations twice must be safe
		if err := migrations.Run(ctx, url); err != nil {
			t.Fatal(err)
		}
	}
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()

	count := func(table string) (n int) {
		if err := pool.QueryRow(ctx, "SELECT count(*) FROM "+table).Scan(&n); err != nil {
			t.Fatal(err)
		}
		return n
	}
	projects, contacts := count("project_requests"), count("contact_messages")

	h := New(Stores{projectrequest.NewPostgresStore(pool), contact.NewPostgresStore(pool)}, NewRateLimiter(1000, false))
	if rec := send(h, "POST", "/api/v1/project-requests", "application/json", validProject); rec.Code != 201 {
		t.Fatalf("project: got %d %s", rec.Code, rec.Body)
	}
	if rec := send(h, "POST", "/api/v1/contact", "application/json", validContact); rec.Code != 201 {
		t.Fatalf("contact: got %d %s", rec.Code, rec.Body)
	}
	if count("project_requests") != projects+1 || count("contact_messages") != contacts+1 {
		t.Error("each form should add exactly one row")
	}
}
