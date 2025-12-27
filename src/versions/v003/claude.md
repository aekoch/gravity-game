# v0.0.3 - Full Featured Version

The current main version of Gravity Game with all features.

## Files

- `index.js` - Complete game code
- `index.html` - Standalone entry point (for publishing without menu)
- `vite.config.js` - Build configuration for standalone publishing
- `publish.sh` - Build script with Netlify deployment instructions

## Features

- **Core Gameplay**: Move around square perimeter, stay on safe (green) side when timer expires
- **Spikes**: Random hazards on edges, jump to avoid
- **Jumping**: Up arrow to jump, brief hover if held
- **Lives**: 3 lives per game, restart level on death
- **Rain**: Visual indicator of gravity direction, catch in basket for points
- **Expressions**: Player face changes based on state (normal, happy, annoyed, panic)
- **Sound Effects**: Procedural audio using Web Audio API
  - Boing (jump), cha-ching (catch), splat (spike), womp (death)
  - Tick-tock (gravity warning), tick-tick (panic), victory fanfare
- **Mute Toggle**: Press S in pause menu, persists to localStorage

## Debug Menu

Press **`** (backtick) to open:
- Raindrop shape selection (1-5)
- Size adjustment (- / +)
- Sound testing (Q-U keys)

## Publishing

```bash
./publish.sh
```

Builds to `dist/` folder for Netlify deployment.
