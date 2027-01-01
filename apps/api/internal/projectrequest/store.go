package projectrequest

import (
	"context"
	"sync"

	"github.com/jackc/pgx/v5/pgxpool"
)

// PostgresStore saves requests in the project_requests table.
type PostgresStore struct{ pool *pgxpool.Pool }

// NewPostgresStore returns a store that uses pool.
func NewPostgresStore(pool *pgxpool.Pool) *PostgresStore { return &PostgresStore{pool} }

// Save inserts one row.
func (s *PostgresStore) Save(ctx context.Context, r Request) error {
	_, err := s.pool.Exec(ctx,
		`INSERT INTO project_requests (name, email, company, area, description) VALUES ($1, $2, $3, $4, $5)`,
		r.Name, r.Email, r.Company, r.Area, r.Description)
	return err
}

// MemoryStore keeps requests until the program stops. For development and tests.
type MemoryStore struct {
	mu    sync.Mutex
	items []Request
}

// Save appends the request.
func (s *MemoryStore) Save(_ context.Context, r Request) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.items = append(s.items, r)
	return nil
}

// All returns a copy of the saved requests.
func (s *MemoryStore) All() []Request {
	s.mu.Lock()
	defer s.mu.Unlock()
	return append([]Request(nil), s.items...)
}
