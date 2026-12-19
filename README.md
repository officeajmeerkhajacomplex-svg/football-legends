# FOOTBALL LEGENDS

An original browser-based 3D football game foundation. The first milestone is an offline, single-player match prototype built with React, TypeScript and Babylon.js.

**GitHub Pages:** https://officeajmeerkhajacomplex-svg.github.io/football-legends/

> **Project status:** early playable foundation. This is not an AAA or production-ready football simulation. Online multiplayer, career progression, cloud persistence, licensed character animation and advanced football rules are future phases.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local Vite URL. To create a production bundle and run tests:

```bash
npm run build
npm test
```

## Controls

| Input | Action |
|---|---|
| W A S D | Move active player |
| Shift | Sprint |
| J | Shoot |
| K | Ground pass |
| L | Through pass |
| E | Long pass / cross |
| Q | Switch active player |
| Space | Contextual touch |
| Esc | Pause / resume |

## Current foundation

- Babylon.js 3D scene with a marked football pitch, goals, stands and broadcast-style camera.
- Twenty-two individually simulated procedural footballer development models in two fictional teams.
- Independent ball motion with gravity, friction, bounce and basic player contact.
- Fixed-step match simulation and simplified role-aware team positioning.
- Keyboard movement, sprint, player switching, passing and shooting.
- Scoreboard, clock, goal detection, kickoff reset and match end state.
- Simulation code separated from React and the rendering layer.

## GitHub Pages

The deployment workflow builds the Vite app with the repository subpath and publishes the `dist/` folder through GitHub Actions. In repository settings, set **Pages → Build and deployment → Source → GitHub Actions** if it is not already selected. Every push to `main` triggers deployment after a successful build and test run.

## Architecture

- `src/game/simulation.ts`: framework-independent match state, fixed-step movement, basic AI, ball physics, actions and goal rules.
- `src/game/scene.ts`: Babylon.js pitch, stadium, player meshes, ball, camera and rendering synchronization.
- `src/components/FootballGame.tsx`: lifecycle, keyboard input, simulation loop and HUD.
- `src/App.tsx`: game shell and main-menu entry point.

## Important limitations

This is an early development prototype. Procedural humanoids are replaceable placeholders, not production character assets. AI is lightweight and does not yet implement full tactical behaviours. Ball physics use a simplified custom model rather than a production rigid-body football solver. Advanced match rules, fouls, offside, cards, substitutions and full restarts are incomplete.

Not implemented yet:
- Online 1v1, matchmaking, authoritative server or anti-cheat.
- Career, tournament, transfer market, player development or economy.
- Accounts, PostgreSQL, cloud saves or cross-device persistence.
- Skeletal animation library, advanced goalkeeper handling, replay system, commentary or licensed audio.
- Mobile virtual joystick, gamepad remapping or production device profiling.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/GAMEPLAY.md](docs/GAMEPLAY.md) and [docs/ROADMAP.md](docs/ROADMAP.md).

## Originality

FOOTBALL LEGENDS uses fictional clubs and original presentation. Dream League Soccer is a gameplay-quality reference only; this project does not include its logos, assets, protected UI or player likenesses.
