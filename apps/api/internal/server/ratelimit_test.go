package server

import (
	"net/http/httptest"
	"testing"
	"time"

	"robotics-site/api/internal/contact"
	"robotics-site/api/internal/projectrequest"
)

func TestRateLimitReturns429(t *testing.T) {
	contacts := &contact.MemoryStore{}
	h := New(Stores{&projectrequest.MemoryStore{}, contacts}, NewRateLimiter(3, false))
	for i := range 5 {
		want := 201
		if i >= 3 {
			want = 429
		}
		if rec := send(h, "POST", "/api/v1/contact", "application/json", validContact); rec.Code != want {
			t.Errorf("request %d: got %d, want %d", i+1, rec.Code, want)
		}
	}
	if n := len(contacts.All()); n != 3 {
		t.Errorf("saved %d, want 3", n)
	}
	if rec := send(h, "GET", "/api/v1/health", "", ""); rec.Code != 200 {
		t.Errorf("health should not be limited, got %d", rec.Code)
	}
}

func TestRateLimitResetsAndSeparatesVisitors(t *testing.T) {
	l, now := NewRateLimiter(1, false), time.Now()
	if !l.allow("a", now) || l.allow("a", now) || !l.allow("b", now) {
		t.Error("each visitor should get one request")
	}
	if !l.allow("a", now.Add(time.Minute)) {
		t.Error("the limit should reset after a minute")
	}
}

func TestVisitorAddress(t *testing.T) {
	tests := map[string]struct {
		remote, realIP string
		trust          bool
		want           string
	}{
		"direct":               {"203.0.113.7:1234", "", false, "203.0.113.7"},
		"faked header ignored": {"203.0.113.7:1234", "198.51.100.1", false, "203.0.113.7"},
		"trusted proxy":        {"10.0.0.1:1234", "198.51.100.1", true, "198.51.100.1"},
		"ipv6 grouped by /64":  {"[2001:db8::1]:1234", "", false, "2001:db8::/64"},
		"unreadable address":   {"10.0.0.1:1234", "nonsense", true, "unknown"},
	}
	for name, tc := range tests {
		t.Run(name, func(t *testing.T) {
			r := httptest.NewRequest("POST", "/", nil)
			r.RemoteAddr = tc.remote
			r.Header.Set("X-Real-IP", tc.realIP)
			if got := NewRateLimiter(1, tc.trust).visitor(r); got != tc.want {
				t.Errorf("got %q, want %q", got, tc.want)
			}
		})
	}
}
