package server

import (
	"net"
	"net/http"
	"net/netip"
	"sync"
	"time"

	"robotics-site/api/internal/web"
)

// RateLimiter caps how many submissions one visitor can send per minute.
// Counts live in this process, so with several instances the real cap is higher.
// Pair it with a firewall rule in production.
type RateLimiter struct {
	perMinute int
	// trustProxy reads the visitor's address from X-Real-IP. Only turn it on behind
	// a proxy that overwrites that header, as Vercel does, or visitors can fake it.
	trustProxy bool

	mu      sync.Mutex
	started time.Time
	counts  map[string]int
}

// NewRateLimiter returns a limiter that allows perMinute submissions per visitor.
func NewRateLimiter(perMinute int, trustProxy bool) *RateLimiter {
	return &RateLimiter{perMinute: perMinute, trustProxy: trustProxy, counts: map[string]int{}}
}

func (l *RateLimiter) allow(visitor string, now time.Time) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	if now.Sub(l.started) >= time.Minute {
		l.started = now
		clear(l.counts) // also keeps memory bounded
	}
	l.counts[visitor]++
	return l.counts[visitor] <= l.perMinute
}

func (l *RateLimiter) visitor(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		host = r.RemoteAddr
	}
	if real := r.Header.Get("X-Real-IP"); l.trustProxy && real != "" {
		host = real
	}
	addr, err := netip.ParseAddr(host)
	if err != nil {
		return "unknown"
	}
	addr = addr.Unmap().WithZone("")
	if addr.Is6() { // one IPv6 visitor usually controls a whole /64
		if prefix, err := addr.Prefix(64); err == nil {
			return prefix.String()
		}
	}
	return addr.String()
}

// Middleware rejects requests over the limit with 429.
func (l *RateLimiter) Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !l.allow(l.visitor(r), time.Now()) {
			w.Header().Set("Retry-After", "60")
			web.Error(w, http.StatusTooManyRequests, "You've sent several messages in a short time. Please wait a minute and try again.")
			return
		}
		next.ServeHTTP(w, r)
	})
}
