package contact

import (
	"context"
	"sync"

	"github.com/jackc/pgx/v5/pgxpool"
)

// PostgresStore saves messages in the contact_messages table.
type PostgresStore struct{ pool *pgxpool.Pool }

// NewPostgresStore returns a store that uses pool.
func NewPostgresStore(pool *pgxpool.Pool) *PostgresStore { return &PostgresStore{pool} }

// Save inserts one row.
func (s *PostgresStore) Save(ctx context.Context, m Message) error {
	_, err := s.pool.Exec(ctx,
		`INSERT INTO contact_messages (name, email, message) VALUES ($1, $2, $3)`,
		m.Name, m.Email, m.Message)
	return err
}

// MemoryStore keeps messages until the program stops. For development and tests.
type MemoryStore struct {
	mu    sync.Mutex
	items []Message
}

// Save appends the message.
func (s *MemoryStore) Save(_ context.Context, m Message) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.items = append(s.items, m)
	return nil
}

// All returns a copy of the saved messages.
func (s *MemoryStore) All() []Message {
	s.mu.Lock()
	defer s.mu.Unlock()
	return append([]Message(nil), s.items...)
}
