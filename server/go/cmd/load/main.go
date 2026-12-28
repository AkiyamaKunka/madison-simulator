// Command load simulates moving players against a dedicated loopback server.
package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"math"
	"net/http"
	"os"
	"slices"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

const tick = 100 * time.Millisecond

type player struct {
	conn                  *websocket.Conn
	sent, received, fresh int
	ages                  []int
	readErr, writeErr     error
}

func (p *player) move(start time.Time, rounds, spacing, id, count int) error {
	// Spread the sends across each tick. Walk small circles on a grid.
	next := start.Add(tick * time.Duration(id) / time.Duration(count))
	for range rounds {
		time.Sleep(time.Until(next))
		next = next.Add(tick)
		// Use monotonic milliseconds as the sequence number to measure the
		// age of each pose as seen by other players on this machine.
		seq := int(time.Since(start).Milliseconds()) + 1
		t := float64(seq) / 1000
		x := (id%32-16)*spacing + int(200*math.Sin(t))
		z := (id/32%32-16)*spacing + int(200*math.Cos(t))
		if err := p.conn.WriteJSON([13]int{seq, x, z, 0, int(t*1800/math.Pi+900) % 3600, 0, 200}); err != nil {
			return err
		}
		p.sent++
	}
	return nil
}

func (p *player) watch(start, end time.Time, count int) error {
	p.conn.SetReadDeadline(end)
	for time.Now().Before(end) {
		var snapshot struct {
			Self, Online int
			Nearby       [][2]json.RawMessage
		}
		if err := p.conn.ReadJSON(&snapshot); err != nil {
			if os.IsTimeout(err) {
				break
			}
			return err
		}
		now := int(time.Since(start).Milliseconds()) + 1
		if snapshot.Self < 1 || snapshot.Online < 1 || len(snapshot.Nearby) > 8 {
			return fmt.Errorf("invalid world snapshot")
		}
		p.received++
		fresh := snapshot.Online == count && len(snapshot.Nearby) == min(8, count-1)
		seen := map[int]bool{snapshot.Self: true}
		for _, row := range snapshot.Nearby {
			var id int
			var frame []int
			if json.Unmarshal(row[0], &id) != nil || id < 1 || seen[id] ||
				json.Unmarshal(row[1], &frame) != nil || len(frame) != 13 || frame[0] < 1 || frame[0] > now {
				return fmt.Errorf("invalid nearby player")
			}
			seen[id] = true
			age := now - frame[0]
			p.ages = append(p.ages, age)
			fresh = fresh && age < 500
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
	spacing := 2200 // centimetres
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
	var ages []int
	sent, received, failed := 0, 0, 0
	goodbye := websocket.FormatCloseMessage(websocket.CloseNormalClosure, "")
	for i := range players {
		p := &players[i]
		p.conn.WriteControl(websocket.CloseMessage, goodbye, end.Add(time.Second))
		p.conn.Close()
		sent += p.sent
		received += p.received
		ages = append(ages, p.ages...)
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
	if len(ages) > 0 {
		slices.Sort(ages)
		fmt.Printf("visible pose age: p50 %dms, p95 %dms, p99 %dms\n", ages[len(ages)/2], ages[len(ages)*95/100], ages[len(ages)*99/100])
	}
	if failed > 0 {
		os.Exit(1)
	}
}
