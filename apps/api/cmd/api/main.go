// Command api serves the website's form endpoints.
package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"robotics-site/api/internal/contact"
	"robotics-site/api/internal/projectrequest"
	"robotics-site/api/internal/server"
)

func main() {
	if err := run(); err != nil {
		slog.Error("api stopped", "error", err)
		os.Exit(1)
	}
}

func run() error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	stores, closeStores, err := openStores(ctx)
	if err != nil {
		return err
	}
	defer closeStores()

	perMinute := 10
	if value := os.Getenv("RATE_LIMIT_PER_MINUTE"); value != "" {
		if perMinute, err = strconv.Atoi(value); err != nil || perMinute < 1 {
			return errors.New("RATE_LIMIT_PER_MINUTE must be a whole number above 0")
		}
	}
	limiter := server.NewRateLimiter(perMinute, os.Getenv("VERCEL") != "")

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           server.New(stores, limiter),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	failed := make(chan error, 1)
	go func() { failed <- srv.ListenAndServe() }()
	slog.Info("api listening", "port", port)

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}
	shutdown, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	return srv.Shutdown(shutdown)
}

func openStores(ctx context.Context) (server.Stores, func(), error) {
	url := os.Getenv("DATABASE_URL")
	if url == "" {
		// Memory is lost on restart, so never accept real submissions into it.
		if os.Getenv("VERCEL") != "" || os.Getenv("APP_ENV") == "production" {
			return server.Stores{}, nil, errors.New("DATABASE_URL is required in production")
		}
		slog.Warn("DATABASE_URL is not set: submissions are kept in memory and lost on restart")
		return server.Stores{
			ProjectRequests: &projectrequest.MemoryStore{},
			Contacts:        &contact.MemoryStore{},
		}, func() {}, nil
	}

	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		return server.Stores{}, nil, err
	}
	return server.Stores{
		ProjectRequests: projectrequest.NewPostgresStore(pool),
		Contacts:        contact.NewPostgresStore(pool),
	}, pool.Close, nil
}
