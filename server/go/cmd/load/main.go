// Command load simulates moving players against a dedicated loopback server.
package main

import (
	"bytes"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"math"
	"net/http"
	"os"
	"strconv"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

const (
	tick        = 100 * time.Millisecond
	nearbyLimit = 100
	stale       = 500 // milliseconds
)

type player struct {
	conn                  *websocket.Conn
	sent, received, fresh int
	ages                  [stale + 1]int
	readErr, writeErr     error
}

func (p *player) move(start time.Time, rounds, spacing, id, count int) error {
	// Spread the sends across each tick. Walk small circles on a grid.
	next := start.Add(tick * time.Duration(id) / time.Duration(count))
	width := int(math.Ceil(math.Sqrt(float64(count))))
	for range rounds {
		time.Sleep(time.Until(next))
		next = next.Add(tick)
		// Use monotonic milliseconds as the sequence number to measure the
		// age of each pose as seen by other players on this machine.
		seq := int(time.Since(start).Milliseconds()) + 1
		t := float64(seq) / 1000
		x := (id%width-width/2)*spacing + int(200*math.Sin(t))
		z := (id/width-width/2)*spacing + int(200*math.Cos(t))
		if err := p.conn.WriteJSON([13]int{seq, x, z, 0, int(t*1800/math.Pi+900) % 3600, 0, 200}); err != nil {
			return err
		}
		p.sent++
	}
	return nil
}

func (p *player) watch(start, end time.Time, count int) error {
	p.conn.SetReadDeadline(end)
	// Reuse buffers across ticks, including the individual [id, frame] rows.
	var buf bytes.Buffer
	var snapshot struct {
		Self, Online int
		Nearby       []json.RawMessage
	}
	seen := make(map[int]bool, nearbyLimit+1)
	for time.Now().Before(end) {
		_, reader, err := p.conn.NextReader()
		if err == nil {
			buf.Reset()
			_, err = buf.ReadFrom(reader)
		}
		if err != nil {
			if os.IsTimeout(err) {
				break
			}
			return err
		}
		now := int(time.Since(start).Milliseconds()) + 1
		if json.Unmarshal(buf.Bytes(), &snapshot) != nil || snapshot.Self < 1 || snapshot.Online < 1 || len(snapshot.Nearby) > nearbyLimit {
			return fmt.Errorf("invalid world snapshot")
		}
		p.received++
		fresh := snapshot.Online == count && len(snapshot.Nearby) == min(nearbyLimit, count-1)
		clear(seen)
		seen[snapshot.Self] = true
		for _, row := range snapshot.Nearby {
			// Only parse the ID and sequence from the server's compact JSON.
			key, frame, _ := bytes.Cut(row[1:], []byte(",["))
			head, _, _ := bytes.Cut(frame, []byte(","))
			id, idErr := strconv.Atoi(string(key))
			seq, seqErr := strconv.Atoi(string(head))
			if idErr != nil || id < 1 || seen[id] || seqErr != nil || seq < 1 || seq > now || bytes.Count(frame, []byte(",")) != 12 {
				return fmt.Errorf("invalid nearby player")
			}
			seen[id] = true
			age := now - seq
			p.ages[min(age, stale)]++
			fresh = fresh && age < stale
		}
		if fresh {
			p.fresh++
		}
	}
	return nil
}

func main() {
	port := flag.Int("port", 3000, "loopback port")
	count := flag.Int("players", 512, "concurrent players")
	rounds := flag.Int("rounds", 150, "updates per player at 10 Hz")
	dense := flag.Bool("dense", false, "put all players within sight of each other")
	flag.Parse()
	if *port < 1 || *port > 65535 || *count < 2 || *rounds < 5 {
		log.Fatal("use a valid port, at least two players and at least five rounds")
	}
	spacing := 1300 // cm, enough peers within 185 m even in the corners
	if *dense {
		spacing = 250
	}
	server := fmt.Sprintf("127.0.0.1:%d", *port)
	headers := http.Header{"Origin": {"http://" + server}}
	dialer := websocket.Dialer{HandshakeTimeout: 5 * time.Second}
	players := make([]player, *count)
	var wg sync.WaitGroup
	for i := range players {
		wg.Go(func() {
			c, _, err := dialer.Dial("ws://"+server+"/api/world/v1", headers)
			if err != nil {
				log.Fatal(err)
			}
			players[i].conn = c
		})
	}
	wg.Wait()
	start := time.Now().Add(tick)
	duration := time.Duration(*rounds) * tick
	end := start.Add(duration)
	for i := range players {
		p := &players[i]
		p.conn.SetWriteDeadline(end.Add(time.Second))
		wg.Go(func() { p.readErr = p.watch(start, end, *count) })
		wg.Go(func() { p.writeErr = p.move(start, *rounds, spacing, i, *count) })
	}
	wg.Wait()
	var ages [stale + 1]int
	total := 0
	sent, received, failed := 0, 0, 0
	goodbye := websocket.FormatCloseMessage(websocket.CloseNormalClosure, "")
	for i := range players {
		p := &players[i]
		p.conn.WriteControl(websocket.CloseMessage, goodbye, end.Add(time.Second))
		p.conn.Close()
		sent += p.sent
		received += p.received
		for ms, n := range p.ages {
			ages[ms] += n
			total += n
		}
		// Require a full roster and recent poses on most ticks per player.
		if p.readErr != nil || p.writeErr != nil || p.fresh < *rounds*8/10 {
			if failed == 0 {
				log.Printf("player %d: read %v, write %v, %d/%d fresh snapshots", i, p.readErr, p.writeErr, p.fresh, *rounds)
			}
			failed++
		}
	}
	fmt.Printf("%d players, %s, %d updates (%.0f/s), %d snapshots (%.0f/s), %d failed players\n",
		*count, duration, sent, float64(sent)/duration.Seconds(), received, float64(received)/duration.Seconds(), failed)
	if total > 0 {
		percentile := func(percent int) string {
			rank := total * percent / 100
			for ms, n := range ages[:stale] {
				rank -= n
				if rank < 0 {
					return fmt.Sprintf("%dms", ms)
				}
			}
			return fmt.Sprintf(">=%dms", stale)
		}
		fmt.Printf("visible pose age: p50 %s, p95 %s, p99 %s\n", percentile(50), percentile(95), percentile(99))
	}
	if failed > 0 {
		os.Exit(1)
	}
}
