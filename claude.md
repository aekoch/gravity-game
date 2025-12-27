# Gravity Game

A 2D puzzle game where you must stay on the "safe" side of a square as gravity changes direction.

## Project Structure

```
gravity-game/
├── index.html          # Main entry point (menu system)
├── src/
│   ├── main.js         # Menu system, version selector
│   └── versions/       # Game versions
│       ├── v001/       # 3D Three.js version
│       ├── v002/       # 2D Canvas version
│       └── v003/       # Current version with full features
```

## Development

```bash
npm install
npm run dev     # Start dev server
npm run build   # Build for production
```

## Versions

- **v0.0.1**: Original 3D version using Three.js
- **v0.0.2**: 2D Canvas rewrite with rain visual
- **v0.0.3**: Full-featured version with sounds, spikes, jumping, and more
