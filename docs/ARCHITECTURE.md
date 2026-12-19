# Architecture

The initial milestone is a client-side offline match. The browser owns match state; there is no online server in this phase.

## Runtime layers

1. React shell: main menu, score HUD, pause and full-time overlays.
2. Babylon.js scene: pitch, goals, procedural player development models, ball, lighting, camera and rendering sync.
3. Simulation core: typed match entities, player locomotion, role-aware movement, ball motion, contact, score and clock.
4. Input adapter: keyboard state and one-shot actions translated into simulation controls.

The simulation module imports no React or Babylon.js code. Rendering reads simulation state and updates Babylon transforms.

## Coordinate system

- X is pitch width: -34 to +34 metres.
- Z is pitch length: -52.5 to +52.5 metres.
- Y is vertical height.
- Team 0 attacks toward positive Z; Team 1 attacks toward negative Z.
- Goal width: 7.32 metres. Crossbar height: 2.44 metres.

## Fixed-step simulation

The render loop accumulates elapsed wall-clock time and advances gameplay in 1/60-second steps. Rendering is independent of that simulation rate. Long frames are clamped to prevent an unbounded catch-up loop.

## Future multiplayer boundary

The simulation state and action types are candidates for a shared package. An authoritative server must own timer, physics, positions, possession, goals, events and rewards. Clients should send validated input commands only. This prototype is not network-authoritative and must not be used for ranked play.
