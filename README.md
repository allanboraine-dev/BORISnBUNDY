# Boris & Bundy — Server Room Defenders

A **Mario Bros.**-inspired arcade game starring **Boris** and **Bundy**, two fearless IT techies defending the Core Data Center from **King Krag** across **5 stages**!

Includes **both**:
1. **Smooth 60 FPS Web Arcade Edition** (`web/`) — high-resolution vector/canvas IT tech characters, server racks with blinking LEDs, fiber-optic warp ports, `UPS` surge block, **5 distinct Magic Mushrooms**, laser shooting, double-jump, Data-Dash, Web Audio chiptune SFX, keyboard + mobile touch controls, and saved high scores.
2. **Blood Programming Language Engine & Native CLI Edition** (`*.blood`) — built in Blood `0.0.28` with 9 passing unit tests.

## Quick Play (Web Arcade Edition)
```bash
node web/server.js
```
Then open:
- **PC:** `http://localhost:8080`
- **Phone (same Wi-Fi):** `http://<your-PC-IP>:8080`

Or double-click `play_arcade.bat` on Windows.

## Controls
| Action | Boris (P1) | Bundy (P2 Co-op) | Mobile Touch |
|---|---|---|---|
| Move | `A` / `D` or `←` / `→` | `J` / `L` | `◀` / `▶` |
| Jump (2x with Jet Shroom) | `W` / `↑` / `Space` | `I` | `JUMP` |
| Shoot (with Fire Shroom) | `F` / `Shift` / `Z` | `O` | `FIRE` |
| Data-Dash | `E` / `C` | `K` | `DASH` |
| Pause / Retry / Mute | `P` / `R` / `M` | — | Top bar |

## 5 Magic Mushrooms
- **Fire Shroom (Orange):** Shoot data-packet lasers that flip enemies and stun King Krag.
- **Jet Shroom (Cyan):** Unlocks Cloud Jump (double-jump in mid-air).
- **Super Shroom (Red):** Bigger hero, `+1` armor hit, higher jump & wider bump wave.
- **Star Shroom (Gold):** 7 seconds of rainbow invincibility & turbo speed.
- **1-Up Shroom (Green):** Extra life (`+1 ♥`) & `+1000 pts`.

## 5 Stages
1. **Stage 1: Patch Panel Alley** — Glitch Bugs
2. **Stage 2: Firewall Junction** — 2-bump Trojan Crabs
3. **Stage 3: Cryo-Cooled Rack** — Slippery cold tiles & fast Worm Packets
4. **Stage 4: Power Grid Gauntlet** — Live Voltage Surges
5. **Stage 5: Core Mainframe (BOSS)** — Defeat **King Krag** (5 HP) to recover the Golden USB Key!
