# src/

Source code for Gravity Game.

## Files

- `main.js` - Main menu system that allows selecting and loading different game versions

## Folders

- `versions/` - Contains all game versions (v001, v002, v003)

## Architecture

The menu (`main.js`) dynamically imports version modules and calls their `init(onExit)` function. Each version is self-contained and exports `init` and `cleanup` functions.
