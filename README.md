# The Borrowed Afternoon — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entered in make.fun's [best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) bounty (16 Dec 2026 edition).

An original, fully offline spot-the-difference game for desktop Chrome.
Seven rooms are each drawn twice; in the second drawing somebody has
borrowed, moved, repainted, or resized a few things. Click every difference
on either picture before the light runs out.

## Play

Serve the game folder and open it in a desktop browser:

```sh
node serve.ts
# then visit http://localhost:8080
```

No build step, no network requests, no external assets — every scene is
drawn with canvas 2D and every sound is synthesized with WebAudio.

## How it plays

- **7 rooms, 56 differences**: Sunny Bakery Window (5) through Clocktower
  Rooftop (11), each with its own palette, objects, and shrinking clock.
- **Differences are real mutations** of the drawing: a colour changes, an
  object vanishes, grows, shrinks, slides, flips, or gains stripes/spots.
- **Gold rings stamp both pictures** at once, with a check badge, a found
  counter, and a big "still hiding" counter that never leaves the HUD.
- **Combo scoring**: chained finds multiply points (×1 up to ×8); a wrong
  click or a hint resets the combo, and wrong clicks cost 4 seconds.
- **Hints** breathe a teal ring around one unfound difference on both sides.
- **Complete states**: start card, playing, pause (pictures dimmed so nobody
  studies for free), room-clear recap naming every change, game over with
  the missed differences pulsing red, and a final win screen.
- **Keyboard + mouse**: click either picture, or move the ring with arrow
  keys (Shift = faster, crossing an edge hops to the other picture) and mark
  with Enter/Space. `H` hint, `P`/`Esc` pause, `R` restart room, `M` mute.
- **Sound**: music-box arpeggio, find stamps that rise with your combo,
  wrong-click thud, low-time ticks — all synthesized, mutable.

## Source layout

| File | Job |
|---|---|
| `game/index.html` | Page structure: HUD, two picture panels, overlay card |
| `game/styles.css` | Layout, HUD, cards, feedback animations |
| `game/js/levels.js` | Seven hand-placed rooms and their difference mutations |
| `game/js/scene.js` | Canvas painters: backdrops, 22 object types, markers |
| `game/js/audio.js` | Synthesized sound effects and music (no audio files) |
| `game/js/main.js` | Game state machine, input, timer, scoring, HUD sync |
| `main.ts` | Build entrypoint: copies `game/` + `screenshots/` to output, writes `dossier.json` |
| `serve.ts` | Local static server for play-testing |
| `vendor/makefun-game.ts` | make.fun kit file, copied unchanged |
| `screenshots/` | Real browser screenshots of the game in play |

Rooms are hand-placed data, so every load — and the build output — is
deterministic. A `?shot=play&scene=4&found=3` query freezes a real
in-progress moment for screenshots and playtests.

## License

MIT — see `LICENSE`. All art, names, and sounds are original to this project.

![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/lyraspectra65-afk/the-borrowed-afternoon-spot-the-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/lyraspectra65-afk/the-borrowed-afternoon-spot-the-difference/reward.svg)
