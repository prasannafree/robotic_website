// Command migrate creates the database tables. It is safe to run more than once.
package main

import (
	"context"
	"log"
	"os"
	"time"

	"robotics-site/api/migrations"
)

func main() {
	url := os.Getenv("DATABASE_URL")
	if url == "" {
		log.Fatal("DATABASE_URL is not set")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	if err := migrations.Run(ctx, url); err != nil {
		log.Fatal(err)
	}
	log.Print("database tables are ready")
}
