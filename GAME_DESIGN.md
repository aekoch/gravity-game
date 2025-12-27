# Gravity Game - Design Properties

## Scene
- A small cube (player platform) inside a larger outer cube (rain boundary)

## Rain
- 200 balls spawning continuously
- Falls toward current gravity direction
- Bounces off outer cube walls
- Stays fixed in world space (does not rotate with player cube)
- 

## Gravity
- Changes to a random direction every 4 seconds
- Can pull toward any of the 6 faces

## Player
- White sphere, always visually on top of the small cube
- Position is fixed; the cube rotates beneath them

## Controls
- Arrow keys rotate the cube under the player by 90 degrees
- Rain/world stays fixed; only the cube rotates

## Perspective
- Camera is locked to the player's head
- Cube rotates beneath player; rain stays in world space

## Loss Condition
- When gravity changes, player must be standing on the face gravity pulls toward
- If on any other face, player "falls off" and loses

## Goal
- Rotate the cube so you're standing on the face the rain is falling toward
- Survive each gravity change

## Score
- +1 for each gravity change survived
