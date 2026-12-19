# Gameplay notes — Phase 1

## Fictional teams

- Northstar FC — blue shirts.
- Redhaven United — red shirts.

Each side contains eleven independent player records: one goalkeeper, four defenders, four midfielders and two attackers. The selected Northstar attacker is keyboard controlled; the rest use simplified role/formation-aware steering.

## Controls

WASD move, Shift sprint, J shoot, K ground pass, L through pass, E long pass/cross, Q switch player, Space contextual touch, Esc pause.

## Ball model

The ball tracks horizontal position, vertical height, horizontal velocity and vertical velocity. Gravity, ground bounce, horizontal drag, basic player contact and simplified goal-frame interactions are evaluated in the simulation step. Passing and shooting modify velocity; they do not snap the ball to a receiver or goal.

This is a simplified custom model, not a production rigid-body solver. Spin, accurate foot contact, full-body deflections and advanced goalkeeper handling are not implemented.

## Scoring and clock

A goal is counted when the ball crosses an end line inside the posts and below the crossbar. Play pauses briefly for a goal announcement, then positions are reset for kickoff. Match duration is configured to three real-time minutes for quick testing. Half-time, extra time and penalty-shootout flow are future work.

## Statistics

Goals, shots, passes and possession time are updated in the simulation. Save totals are present in the stats shape but are not yet connected to reliable goalkeeper-save events.
