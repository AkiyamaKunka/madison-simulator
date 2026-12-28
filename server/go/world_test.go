package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/gorilla/websocket"
)

func pose(seq, x, z, interior int) []int {
	return []int{seq, x, z, 0, 0, 0, 0, 0, interior, 0, 0, 0, 0}
}

func checkView(t *testing.T, p *player, total int, peers ...*player) {
	t.Helper()
	select {
	case b := <-p.out:
		var got struct {
			Self, Online int
			Nearby       []json.RawMessage
		}
		if json.Unmarshal(b, &got) != nil || got.Self != p.id || got.Online != total || got.Nearby == nil || len(got.Nearby) != len(peers) {
			t.Fatalf("unexpected snapshot %s", b)
		}
		for i, q := range peers {
			if !slices.Equal(got.Nearby[i], q.row) {
				t.Fatalf("want peer %s at index %d, got %s", q.row, i, b)
			}
		}
	default:
		t.Fatal("missing snapshot")
	}
}

func TestView(t *testing.T) {
	w := &world{players: make(map[*player]struct{})}
	now := time.Now()
	place := func(x, z, interior int) *player {
		p := w.join(16)
		w.move(p, pose(1, x, z, interior))
		return p
	}
	a := place(-100, 50, 0)
	b := place(-100+radius, 50, 0)
	c := place(-100, 51, 1)
	place(-100-radius, 51, 0)
	place(120000, -100000, 0)
	w.join(16) // no valid frame yet
	w.broadcast(now)
	checkView(t, a, 5, b)
	checkView(t, c, 5)
	w.move(b, pose(1, 120000, 0, 0))
	w.broadcast(now.Add(tick))
	if b.x != radius-100 || len(a.out) != 0 {
		t.Fatal("stale frame changed view")
	}
	w.broadcast(now.Add(5 * time.Second))
	checkView(t, c, 5)
	checkView(t, a, 5, b)
	w.move(b, pose(2, -100, 0, 1))
	w.broadcast(now.Add(6 * time.Second))
	checkView(t, a, 5)
	checkView(t, c, 5, b)
	w.leave(b)
	w.broadcast(now.Add(7 * time.Second))
	checkView(t, c, 4)
}

func TestCrowd(t *testing.T) {
	w := &world{players: make(map[*player]struct{})}
	p := w.join(16)
	w.move(p, pose(1, -15000, -10000, 0))
	var peers []*player
	for i := range 10 {
		q := w.join(16)
		w.move(q, pose(1, -15000+100*(5-i/2), -10000, 0))
		peers = append(peers, q)
	}
	now := time.Now()
	w.broadcast(now)
	// Leave the first snapshot queued while moving a player closer.
	w.move(peers[0], pose(2, -15150, -10000, 0))
	w.broadcast(now.Add(tick))
	checkView(t, p, 11, peers[8], peers[9], peers[6], peers[7], peers[4], peers[5], peers[2], peers[3])
	w.broadcast(now.Add(2 * tick))
	checkView(t, p, 11, peers[8], peers[9], peers[0], peers[6], peers[7], peers[4], peers[5], peers[2])
}

func TestCrowdedSpawn(t *testing.T) {
	w := &world{players: make(map[*player]struct{})}
	p := w.join(16)
	w.move(p, pose(1, 0, 0, 0))
	for range nearbyLimit {
		w.move(w.join(16), pose(1, 0, 0, 0))
	}
	q := w.join(16)
	w.move(q, pose(1, 300, 0, 0))
	w.broadcast(time.Now())
	if p.last.nearby[0] != q.stamp {
		t.Fatal("hidden avatars displaced visible walker")
	}
}

func TestSockets(t *testing.T) {
	w := &world{players: make(map[*player]struct{})}
	s := httptest.NewServer(w.handler(1, "https://example.com, https://game.example"))
	defer s.Close()
	dial := func(origin string) *websocket.Conn {
		t.Helper()
		c, r, err := websocket.DefaultDialer.Dial("ws"+strings.TrimPrefix(s.URL, "http")+path, http.Header{"Origin": {origin}})
		if origin != "https://game.example" {
			if err == nil || r == nil || r.StatusCode != http.StatusForbidden {
				t.Fatalf("did not reject origin %q", origin)
			}
			return nil
		}
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() { c.Close() })
		c.SetReadDeadline(time.Now().Add(3 * time.Second))
		return c
	}
	dial("")
	dial("https://game.example.invalid")
	a := dial("https://game.example")
	if err := a.WriteJSON(pose(1, 0, 0, 0)); err != nil {
		t.Fatal(err)
	}
	// Exercise the real read/write loops, including admission and cleanup.
	wait := func(count int) {
		t.Helper()
		until := time.Now().Add(2 * time.Second)
		for time.Now().Before(until) {
			w.mu.Lock()
			n := 0
			for p := range w.players {
				if p.seq > 0 {
					n++
				}
			}
			w.mu.Unlock()
			if n == count {
				return
			}
			time.Sleep(time.Millisecond)
		}
		t.Fatalf("timed out waiting for %d players", count)
	}
	wait(1)
	w.broadcast(time.Now())
	if _, _, err := a.ReadMessage(); err != nil {
		t.Fatal(err)
	}
	b := dial("https://game.example")
	if _, _, err := b.ReadMessage(); !websocket.IsCloseError(err, websocket.CloseTryAgainLater) {
		t.Fatalf("expected full, got %v", err)
	}
	if err := a.WriteMessage(websocket.TextMessage, make([]byte, 211)); err != nil {
		t.Fatal(err)
	}
	if _, _, err := a.ReadMessage(); !websocket.IsCloseError(err, websocket.CloseMessageTooBig) {
		t.Fatalf("expected size limit, got %v", err)
	}
	wait(0)
}
