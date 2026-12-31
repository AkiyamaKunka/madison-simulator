# Five motorcycles

*Part of [our plan](../plan.md) for the game Madverse. In the game since December 31, 2026.*

Ride a motorcycle on Madison's real streets. Each one pulls, brakes and sounds as close to the real one as we can measure.

![The five motorcycles on University Avenue](pictures/motorcycles.jpg)

## What you get

| Motorcycle | Power | 0–60 mph | Quarter mile | Top speed | Turning circle |
|---|---|---|---|---|---|
| Kawasaki Ninja 650 KRT | 67 hp | 3.5 s* | 12.4 s* | 120 mph | 5.6 m |
| Honda Gold Wing Tour | 125 hp | 4.2 s* | 12.9 s* | 112 mph | 6.8 m |
| Ducati Panigale V4 R | 206 hp | 3.1 s* | 10.0 s* | 186 mph* | 7.3 m* |
| BMW S 1000 RR | 205 hp | 3.2 s* | 10.4 s* | 188 mph | 6.9 m* |
| Harley-Davidson Fat Boy | 103 hp | 3.9 s* | 12.7 s* | 118 mph | 6.2 m |

These are the targets. The game comes within .2 seconds and 2 mph of them. Times start after the first foot, as on a US drag strip. \* Estimate, or measured on a close relative of this version.

- **Real streets only:** about 51 miles. State Street, Library Mall, paths and parking lots are closed to them, and no wheel leaves the street.
- **Riding:** **W** and **Shift** open the throttle, and there is no 45 mph cap. **W** alone holds the posted limit until [the riding update](https://github.com/odysa/madverse/pull/433) is merged. Then **W** alone is full throttle.
- **Brakes and gears** (same update): **Space** stops from 60 mph in 125 to 131 feet, like the road tests. **S** squeezes the brakes and takes 143 to 148 feet. The gears change by themselves, as a rider would change them.
- **Learning it** (same update): how to ride shows for three seconds after getting on, and the page with the five motorcycles lists all controls.
- **Automatic brakes** for cars, people, dead ends and the edge of the map. Bends, red lights and stop signs are up to you.
- **Sound** worked out from each engine's cylinders, firing order and exhaust, without recordings. We compared it with pictures of published recordings, mostly of similar engines.
- **From outside:** press **C**, or tap the standing person on a phone, to see the motorcycle and its rider. Drag to look from every side. The mouse wheel brings you closer.
- **Turning round:** hold **A** or **D** at a stop. No motorcycle turns on the spot anymore. Each needs the circle of the real one.
- **Getting on:** press **7** or tap **Moto** within 200 m of an open street. Do it again to choose another motorcycle.

## Choices

| Question | Choice |
|---|---|
| Real brands? | Yes, with plain lettering and no logos. We have no connection with the makers. odysa first asked for one without a brand ([#77](https://github.com/odysa/madverse/issues/77)), then merged both. |
| What do friends see? | A bicycle for now, in the right place. |

## Where it stands

The five are in the game. Three pull requests were merged: [the plain one](https://github.com/odysa/madverse/pull/368), [the five](https://github.com/odysa/madverse/pull/369), and [the outside view with the real turning circles](https://github.com/odysa/madverse/pull/399). All 158 checks passed, and all five were looked at from outside in Chrome.

Waiting for a maintainer: [the riding update](https://github.com/odysa/madverse/pull/433), sent on December 31. All 170 checks pass on our computer.

**Later:** a route and **Follow** on the map.

## Good to know

- We found no magazine test of exactly these versions. The figures come from makers, road tests of close relatives and our own estimates.
- Ducati prints 208 hp and 197 mph for the V4 R. The first is metric horsepower, the second belongs to the stronger European version.
- Exact engine sound would need recordings of the real motorcycles.
- Kawasaki and Honda publish the turning circle. The Fat Boy's comes from a road test. The other two are estimates, from the Ducati's steering angle and from a road test of an older BMW.

Sources include Cycle World's tests of the [Kawasaki Z650](https://www.cycleworld.com/kawasaki-z650-vs-suzuki-sv650-vs-yamaha-fz-07-comparison-test/), [Gold Wing](https://www.cycleworld.com/story/bikes/2020-honda-gold-wing-tour-dct-dyno-test-review) and [BMW](https://www.cycleworld.com/how-much-power-does-2020-bmw-s-1000-rr-make), and [Ducati's own figures](https://www.ducati.com/us/en/bikes/panigale/panigale-v4-r).
