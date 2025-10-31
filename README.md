# MUD Rune

**Version 2.5.0** - A roguelike ASCII dungeon crawler with infinite procedural generation

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org/)

## Overview

MUD Rune is a terminal-based roguelike RPG featuring:
- **Infinite procedural worlds** with height-map based terrain generation
- **Turn-based combat** with equipment and progression systems
- **Town system** with shops and inns for trading and recovery
- **Dynamic difficulty** that scales with exploration distance
- **4 difficulty levels** from Easy to Nightmare
- **Save/load system** with custom seed support

## Quick Start

```bash
# Install (Node.js 14+ required)
npm install

# Run the game
npm start

# Or directly
node main.js
```

## Features

### Core Gameplay
- Explore an infinite, procedurally generated world
- Turn-based combat against 8 different monster types
- Character progression with XP and leveling
- Inventory system with 20-item capacity
- Equipment system (weapons must be equipped to be used)

### World Generation
- **Height-map terrain** using fractal noise for realistic landscapes
- **Temperature-based biomes** creating varied environments
- **10+ terrain types**: Water, lava, beaches, plains, forests, jungles, hills, mountains
- **Deterministic seeds** for reproducible worlds
- **Safe spawn zones** ensuring playable starting areas

### Towns & Economy
- Towns appear every ~100 tiles with procedurally generated names
- **Shops** sell weapons and potions (inventory varies by location)
- **Inns** restore HP (price scales with distance from spawn)
- Safe zones where monsters cannot spawn

### Difficulty Levels
- **Easy**: More forgiving for new players (+30% stats, -30% monster strength)
- **Normal**: Balanced experience
- **Hard**: Challenge for experienced players (+30% monster strength)
- **Nightmare**: Brutal difficulty (+60% monster strength)

## Controls

### Movement
- `WASD` or `Arrow Keys` - Move character
- Walk into monsters to attack automatically

### Combat & Equipment
- `E` - Equip/unequip weapon (required for combat!)
- `I` - Toggle inventory display
- `Tab` - Cycle through items
- `Space` - Use consumable item (potions)
- `X` - Drop selected item

### Interaction
- `Enter` - Interact with shops and inns when adjacent

### System
- `P` - Save game
- `Q` - Return to main menu / Quit
- `Ctrl+C` - Force quit

## Game Mechanics

### Combat System
- Turn-based: Player acts, then monsters respond
- **Attack stat** determines hit chance
- **Strength stat** determines damage (1 to max)
- **Defense stat** helps avoid hits
- Gain XP and gold from defeated enemies

### Character Progression
- Gain XP by defeating monsters
- Level up increases all stats
- XP requirements increase per level
- No level cap - grow infinitely stronger

### Terrain Types
| Symbol | Type | Effect |
|--------|------|--------|
| ` ` | Plains | Walkable, safe |
| `~` | Water | Impassable |
| `≈` | Lava | Walkable, 5 damage per step |
| `.` | Beach | Walkable |
| `░` | Desert | Walkable |
| `"` | Savanna | Walkable |
| `T` | Forest | Blocks movement |
| `♣` | Jungle | Blocks movement |
| `n` | Hills | Walkable |
| `^` | Mountains | Blocks movement |
| `▲` | Peaks | Blocks movement |
| `#` | Town walls | Safe zone |

### Towns
- `$` - Shop entrance (buy items)
- `I` - Inn entrance (restore HP)
- Safe zones with walls and buildings
- Unique names and layouts per town

## Configuration

All game parameters can be adjusted in `config.js`:

- **Difficulty multipliers** - Customize difficulty levels
- **Terrain generation** - Adjust terrain distribution and features
- **Monster spawning** - Control frequency and strength
- **Combat balance** - Tune hit chances and damage
- **Economy** - Adjust prices and loot rates

## Technical Details

### Architecture
```
mud-rune/
├── main.js          # Game loop and state management
├── player.js        # Player character and progression
├── monster.js       # Enemy types and AI
├── map.js           # World management
├── heightmap.js     # Terrain generation
├── structures.js    # Towns and buildings
├── combat.js        # Combat resolution
├── config.js        # Game configuration
├── gamestate.js     # Save/load system
├── ui.js            # Display and rendering
└── utils.js         # Utility functions
```

### Terrain Generation
- **Fractal noise** with 4 octaves for natural features
- **Temperature system** creates hot/cold biomes
- **Spawn protection** ensures safe starting area
- **Efficient caching** with automatic memory management

### Save System
- Saves to `savegame.json` in game directory
- Stores complete game state including:
  - Player position, stats, and inventory
  - World seed for terrain regeneration
  - Difficulty level
  - Monster positions

## Tips & Strategies

### For Beginners
1. **Always equip a weapon** before exploring (press E)
2. **Save often** using P key
3. **Stay near spawn** initially - monsters get stronger with distance
4. **Use towns** as safe havens and supply points
5. **Keep potions** for emergencies

### Advanced Tactics
- **Kite monsters** to fight them one at a time
- **Use terrain** - monsters can't cross water or mountains
- **Plan routes** between towns for safe resupply
- **Manage inventory** - drop weak items for better loot
- **Gold strategy** - save for distant inn visits

### Exploration
- Terrain difficulty increases with distance
- Towns are roughly 100 tiles apart
- Better items available in distant town shops
- Lava appears in hot biomes (temperature-based)

## Development

### Running Tests
```bash
node tests/verify_improvements.js
```

### Modifying Configuration
Edit `config.js` to customize:
- Terrain generation parameters
- Difficulty multipliers
- Monster spawn rates
- Combat balance
- UI settings

### Adding Content
- **New monster types**: Edit `monster.js`
- **New items**: Modify shop lists in `config.js`
- **Terrain types**: Extend `heightmap.js`

## Troubleshooting

**Game won't start:**
- Ensure Node.js 14+ is installed
- Run `npm install` if needed

**Can't see colors:**
- Use a terminal with ANSI color support
- Try Windows Terminal, iTerm2, or modern terminal emulators

**Save file issues:**
- Check file permissions in game directory
- Delete `savegame.json` if corrupted

**Performance issues:**
- Close other applications
- Reduce terminal window size
- Check system resources

## Version History

### v2.5.0 (Current)
- Refactored terrain generation with config system
- Improved seed handling with string-to-number conversion
- Added "How to Play" screen
- Changed plains character to space for cleaner visuals
- Adjusted terrain thresholds for better balance
- Production-ready code cleanup

### v2.4.0
- Height-map based terrain generation
- Temperature-based biome system
- 10+ terrain types with varied features
- Fixed seed system for reproducible worlds
- Spawn protection for safe starts

### v2.3.0
- Variable shop inventory by town
- Distance-based inn pricing
- Inn confirmation prompts
- Fixed UI console height

### v2.2.0
- Town system with shops and inns
- Two-pass world generation
- Safe zones in towns
- Interactive buildings

## License

MIT License - See LICENSE file for details

## Credits

**Developed by:** Claude AI Assistant
**Game Design:** Procedural generation with roguelike mechanics
**Inspiration:** Classic roguelikes and MUD games

## Links

- [Documentation](DOCUMENTATION.md) - Complete game documentation
- [Development Log](docs/archive/claude.md) - Development history
- [GitHub Issues](../../issues) - Report bugs or request features

---

**Enjoy your adventure in MUD Rune!**

For questions, suggestions, or bug reports, please open an issue.
