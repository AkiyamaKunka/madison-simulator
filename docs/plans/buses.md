# Real Madison buses

*Part of [our plan](../plan.md) for the game Madverse. In the game since December 31, 2026.*

Every bus follows a real Metro route, on the real streets, at the time Metro's timetable has for it right now in Madison.

![Route 80 at Memorial Union, with the card at the stop](pictures/buses.jpg)

## What you get

- **Sixteen routes:** A, B, C, D, E, F, J, O, R, 28, 38, 65, 80, 81, 82 and 84. They replace two buses on one straight piece of University Avenue.
- **Real frequency:** from noon to 1 pm on a class day, 20 to 25 buses go west on most of University Avenue and as many go east on Johnson Street. In the morning rush up to 37 are on the map at once.
- **Madison's clock:** weekdays, Fridays, weekends, UW breaks and holidays have their own times. On a class day the last trip ends at 2:16 am.
- **Real driving:** buses stop at their stops, at red lights, at stop signs and for people. One that was held up catches up later.
- **The same bus for friends,** in the same place, unless traffic or a visitor holds it up.
- **Two kinds of bus:** 60 feet with a bend on A, B, F and nearly every 80, 40 feet on the others. Route and destination are on the front. No Metro logo.
- **You can ride.** Press Enter at an open door, ask for a stop, get off there. This works on every route when you play alone.
- **At night** the signs, the cabins and the lamps are lit.
- **152 stops** with a sign that lists the routes. A small card shows the next buses.

## Choices

| Question | Choice |
|---|---|
| Which time? | Madison's real day and hour. Before dawn there are no buses, on weekends and in breaks there are fewer, and the card says why. |
| Detours? | The normal published routes. |
| Long buses on the 80? | Yes. The City plans them there. |

## Left out

- Route 75, the school routes, live positions, bus sound and raised Rapid stations.
- **Rounder street corners.** Back wheels cut the square corners a little. The repair is built but not sent, because it touches a file that [#346](https://github.com/odysa/madverse/pull/346) changes.

## Where it stands

In the game: hxu296, a maintainer, played it and merged [the pull request](https://github.com/odysa/madverse/pull/354) for [issue 353](https://github.com/odysa/madverse/issues/353) on December 31. All 175 checks passed.

Small repairs found by playing it afterwards are sent as [a second pull request](https://github.com/odysa/madverse/pull/425) and wait for a review: clearer words where a bus leaves the map, drivers who wait for someone at the sign, lamps that follow a hill, and seven posts out of the way of turning buses.

The times match the City's printed tables, apart from a few special cases that the notes in the pull request name. In about 2,000 simulated hours no bus ran a red light or left early.

What still isn't right:

- Walkers and cyclists don't see the buses and sometimes walk or ride into the side of one.
- Route 80 has the wrong times on December 31, 2026.
- At a few stops on State Street, somebody close to the curb still holds up the bus, for four and a half minutes at most.

## Good to know

- The timetable ends on March 6, 2027. The game then keeps the old times until somebody enters new ones.
- Real buses are often late. The game shows the timetable, not live positions.
- It is a big part of the game: about 11,700 lines, almost half of them timetable data.
- Tried at phone size on a Mac, not on a real phone.

Sources: [Metro's timetables](https://www.cityofmadison.com/metro/routes-schedules), [the City's open transit data](https://maps.cityofmadison.com/arcgis/rest/services/Public/OPEN_DATA_TRANS/MapServer) and [OpenStreetMap](https://www.openstreetmap.org/copyright). Which routes call at a stop was first read on Metro's Bus Tracker.
