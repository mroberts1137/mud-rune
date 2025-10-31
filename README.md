# MUD Rune - ASCII Dungeon Crawler

Version 2.4.0 - A command-line roguelike RPG with infinite procedural generation

## Quick Start

```bash
npm start
# or
node main.js
```

## Features

- **Infinite Procedural World** - Explore an endless world with varied terrain
- **Town System** - Safe havens with shops and inns every 100 tiles
- **Turn-Based Combat** - Strategic combat with RPG stats
- **Character Progression** - Level up and grow stronger
- **Dynamic Economy** - Prices and items vary by location
- **Save/Load System** - Persistent game state
- **4 Difficulty Levels** - From Easy to Nightmare

## Controls

- **Movement**: WASD or Arrow Keys
- **Combat**: Walk into monsters to attack
- **Inventory**: I (toggle), Tab (cycle), Space (use), X (drop)
- **Equipment**: E to equip/unequip weapons
- **Interaction**: Enter (shops/inns)
- **System**: P (save), Q (menu)

## Documentation

See [DOCUMENTATION.md](DOCUMENTATION.md) for complete game documentation, including:
- Detailed gameplay mechanics
- Technical architecture
- Configuration guide
- Development roadmap
- Full changelog

## Project Structure

```
mud-rune/
├── main.js          # Main game loop
├── player.js        # Player mechanics
├── monster.js       # Enemy AI and generation
├── map.js          # World generation
├── structures.js    # Towns and buildings
├── combat.js       # Combat system
├── config.js       # Game configuration
├── ui.js           # Display and rendering
├── gamestate.js    # Save/load system
├── utils.js        # Utility functions
├── tests/          # Test files
├── docs/archive/   # Legacy documentation
└── DOCUMENTATION.md # Complete game docs
```

## Recent Updates (v2.4.0)

### Step 4 - World Generation (Partial)
- **Height Map Terrain**: Realistic terrain using fractal noise generation
- **Temperature System**: Biomes vary by latitude with hot/cold regions
- **10+ Terrain Types**: Water, lava, deserts, forests, jungles, mountains, and more
- **Smooth Transitions**: Natural-looking terrain with coherent features
- **Performance Optimized**: Efficient caching and memory management

### Previous Updates (v2.3.0)
- Variable shop inventory per town
- Distance-based inn pricing
- UI stability improvements
- Project reorganization

## Requirements

- Node.js 14.0.0 or higher
- Terminal with ANSI color support

## License

MIT

## Author

Claude AI Assistant

---

For detailed information, see [DOCUMENTATION.md](DOCUMENTATION.md)
