# versions/

Contains all playable versions of Gravity Game.

## Version Structure

Each version folder contains:
- `index.js` - Main game module exporting `init(onExit)` and `cleanup()`

## Versions

| Version | Description |
|---------|-------------|
| v001 | 3D Three.js version - player moves between cube faces |
| v002 | 2D Canvas version - player moves around square perimeter |
| v003 | Full-featured 2D version with sounds, spikes, jumping, expressions |

## Adding a New Version

1. Create folder `vXXX/`
2. Create `index.js` with:
   ```js
   export function init(onExit) { /* setup game, call onExit to return to menu */ }
   export function cleanup() { /* remove DOM elements, event listeners */ }
   ```
3. Add button in `src/main.js`
