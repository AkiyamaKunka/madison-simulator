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

func TestGroupOfTwenty(t *testing.T) {
	w := &world{players: make(map[*player]struct{})}
	var group []*player
	for i := range 20 {
		p := w.join(20)
		w.move(p, pose(1, 100*i, 0, 0))
		group = append(group, p)
	}
	w.broadcast(time.Now())
	for _, p := range group {
		var others []*player
		for _, q := range group {
			if q != p {
				others = append(others, q)
			}
		}
		// Stable ties in join order.
		slices.SortStableFunc(others, func(a, b *player) int {
			return (a.x-p.x)*(a.x-p.x) - (b.x-p.x)*(b.x-p.x)
		})
		checkView(t, p, 20, others...)
	}
}

func TestCrowd(t *testing.T) {
	w := &world{players: make(map[*player]struct{})}
	const total = 103
	p := w.join(total)
	w.move(p, pose(1, 0, 0, 0))
	var peers []*player
	for i := range 101 {
		q := w.join(total)
		w.move(q, pose(1, (i+1)*100, 0, 0))
		peers = append(peers, q)
	}
	// Players exactly at spawn overlap the camera and rank after visible walkers.
	w.move(w.join(total), pose(1, 0, 0, 0))
	now := time.Now()
	w.broadcast(now)
	// Leave the first snapshot queued while the 101st walker moves closer.
	w.move(peers[100], pose(2, 150, 0, 0))
	w.broadcast(now.Add(tick))
	checkView(t, p, total, peers[:100]...)
	w.broadcast(now.Add(2 * tick))
	expected := append([]*player{peers[0], peers[100]}, peers[1:99]...)
	checkView(t, p, total, expected...)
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
