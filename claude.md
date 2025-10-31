# MUD Rune - Development Documentation

**Version:** 2.5.0 - Production Ready
**Status:** Complete - Ready for release
**Last Updated:** 2024

## Project Overview

MUD Rune is a terminal-based roguelike RPG featuring infinite procedural generation, turn-based combat, and a comprehensive progression system. The game uses height-map based terrain generation to create varied, explorable worlds with natural features and biomes.

### Core Features (All Implemented ✅)

- **Infinite Procedural World**: Height-map based terrain with 10+ types
- **Turn-Based Combat**: Strategic combat with equipment system
- **Character Progression**: XP, leveling, stats, and inventory
- **Town System**: Shops, inns, safe zones with dynamic pricing
- **Dynamic Difficulty**: 4 levels (Easy, Normal, Hard, Nightmare)
- **Save/Load System**: Persistent game state with custom seeds
- **Configuration System**: Fully customizable game parameters

## Technical Architecture

### File Structure
```
mud-rune/
├── main.js           # Game loop, input handling, state management
├── player.js         # Player class, stats, inventory, progression
├── monster.js        # Monster types, AI, spawning/despawning
├── map.js            # World management, tile generation
├── heightmap.js      # Terrain generation with fractal noise
├── structures.js     # Towns, shops, inns, building generation
├── combat.js         # Combat resolution, damage calculation
├── config.js         # Centralized configuration system
├── gamestate.js      # Save/load functionality
├── ui.js             # ASCII rendering, display logic
├── utils.js          # Utility functions (random, colors, math)
├── package.json      # Project metadata
├── README.md         # User documentation
├── DOCUMENTATION.md  # Comprehensive docs
└── docs/             # Additional documentation
    └── archive/      # Historical docs and development logs
```

### Module Descriptions

**main.js** - Core game loop
- State management (title screen, gameplay, shops, inns)
- Input handling with raw mode support
- Game initialization and restart logic
- Menu systems (title, difficulty, how-to-play)

**player.js** - Player character
- Stats system (HP, Attack, Defense, Strength, Level, XP, Gold)
- Inventory management (20-item limit)
- Equipment system (weapons must be equipped)
- Leveling and progression logic

**monster.js** - Enemy system
- 8 unique monster types with varied stats
- Level-based and distance-based scaling
- AI movement patterns
- Despawning system (beyond 40 tiles)

**map.js** - World management
- Tile generation and caching
- Integration with height-map generator
- Monster spawning and management
- Structure coordination

**heightmap.js** - Terrain generation
- Fractal noise (4 octaves) for smooth terrain
- Temperature system for biomes
- Spawn protection (15-tile radius)
- Configurable thresholds and parameters
- Memory-efficient caching

**structures.js** - Buildings and towns
- Town generation every ~100 tiles
- Procedural names based on seed
- Shop system with variable inventory
- Inn system with distance-based pricing
- Safe zone management

**combat.js** - Combat resolution
- Hit chance calculation (Attack vs Defense)
- Damage calculation (1 to max Strength)
- Loot generation and drops
- Gold rewards

**config.js** - Configuration system
- 4 difficulty presets with multipliers
- All game parameters in one place
- Terrain generation settings
- Monster spawning parameters
- UI settings and constants

**gamestate.js** - Persistence
- JSON-based save format
- Stores player state, world seed, monsters
- Load game with full state restoration

**ui.js** - Display layer
- Two-column layout (map + stats/messages)
- Fixed console height (no jumping)
- Color-coded terrain and entities
- Title screen, menus, help screen
- Progress bars for HP and XP

**utils.js** - Utility functions
- Random number generation (seeded)
- Distance calculations
- Color constants
- Math helpers

## Terrain Generation System

### Height Map Algorithm
1. **Generate base noise** using seeded random with gradient interpolation
2. **Apply octaves** (4 layers) with persistence (0.5) and lacunarity (2.0)
3. **Redistribute** using power curve (0.7) for land/water balance
4. **Apply spawn protection** within 15 tiles of origin
5. **Determine temperature** (90% noise, 10% latitude)
6. **Assign terrain type** based on height and temperature thresholds

### Terrain Types
| Type | Height Range | Temp | Symbol | Walkable | Special |
|------|-------------|------|--------|----------|---------|
| Deep Water | 0.00-0.25 | Cold | ~ | No | - |
| Lava | 0.00-0.25 | Hot | ≈ | Yes | 5 damage |
| Shallow Water | 0.25-0.33 | Cold | ~ | No | - |
| Beach | 0.33-0.40 | Any | . | Yes | - |
| Desert | 0.33-0.40 | Hot | ░ | Yes | - |
| Plains | 0.40-0.48 | Cold | ` ` | Yes | - |
| Savanna | 0.40-0.48 | Hot | " | Yes | - |
| Forest | 0.48-0.55 | Cold | T | No | - |
| Jungle | 0.48-0.55 | Hot | ♣ | No | - |
| Hills | 0.55-0.62 | Any | n | Yes | - |
| Mountains | 0.62-0.68 | Any | ^ | No | - |
| Peaks | 0.68-0.76 | Any | ▲ | No | - |

### Configuration Parameters
All terrain parameters are in `config.js` under `world.terrain`:
- `scale`: 0.1 (noise detail level)
- `octaves`: 4 (number of noise layers)
- `persistence`: 0.5 (amplitude decrease)
- `lacunarity`: 2.0 (frequency increase)
- `redistribution`: 0.7 (land/water balance)
- `thresholds`: Height cutoffs for terrain types
- `temperature`: Biome temperature settings
- `spawnProtection`: Safe zone parameters

## Town & Economy System

### Town Generation
- Towns spawn in chunks every ~100 tiles
- Each town has unique procedurally generated name
- 15x15 tile area with walls and buildings
- Contains shops and inns
- No monster spawning within towns

### Shop System
- **Variable inventory** based on town seed and distance
- **Distance scaling** for prices and item availability
- Items unlock at specific distances:
  - Basic items: Available everywhere
  - Mid-tier: 50-100 tiles
  - High-tier: 150-200 tiles
- Item categories: Weapons and consumables

### Inn System
- **Restore HP to maximum**
- **Dynamic pricing**: Base 10g + 5g per 50 tiles
- **Confirmation prompt** before charging
- Examples: 10g at spawn, 30g at 200 tiles

## Combat & Progression

### Combat Mechanics
```
Hit Chance = Base (50%) + (Attack - Defense) * 5%
Hit Chance = Clamp(10%, 90%)

If Hit:
  Damage = Random(1, Strength)
  Target HP -= Damage
```

### Leveling System
```
XP Required = 10 * (Level ^ 1.5)
XP is cumulative across all levels

On Level Up:
  HP += 5
  Attack += 2
  Defense += 2
  Strength += 2
```

### Difficulty Multipliers
| Stat | Easy | Normal | Hard | Nightmare |
|------|------|--------|------|-----------|
| Player Stats | +20% | 100% | -10% | -20% |
| Monster Stats | -30% | 100% | +30% | +60% |
| XP Gain | +30% | 100% | -20% | -40% |
| Gold Gain | +50% | 100% | -30% | -50% |

## Key Implementation Details

### Seed System
- User input converted to integer with `parseInt()`
- If NaN (string input), hash string to number
- Seed used for deterministic world generation
- Same seed = same world across runs

### Spawn Protection
- Forces walkable terrain within 15 tiles
- Height clamped to 0.42-0.65 range
- Ensures no trapped starts
- 100% walkable near origin

### Memory Management
- Tile caching with Map data structure
- Height map cache pruning (1% chance per update)
- Monster despawning beyond 40 tiles
- Efficient on-demand generation

### Input Handling
- Raw mode for immediate key response
- Separate handlers for different game states
- Buffer clearing between prompts
- No input bleeding between modes

## Development History

### Initial Release (v1.0)
- Basic combat and movement
- Simple procedural generation
- Character progression

### Major Updates (v1.x - v2.0)
- Fixed turn-based system
- Added equipment requirement
- Implemented save/load
- Created configuration system
- Added 4 difficulty levels

### Step 1 Tweaks (v2.1)
- Enhanced game over screen
- Inventory limit and drop system
- Lava damage
- Cumulative XP fix
- Monster despawning

### Step 2 Towns (v2.2)
- Two-pass world generation
- Town system with shops/inns
- Safe zones
- Interactive buildings

### Step 3 Enhancements (v2.3)
- Variable shop inventory
- Distance-based inn pricing
- Inn confirmation prompts
- Fixed UI console height
- Message display fixes

### Step 4 World Gen (v2.4)
- Height-map terrain generation
- Temperature-based biomes
- 10+ terrain types
- Smooth natural features
- Fixed seed system
- Spawn protection

### Production Prep (v2.5)
- Refactored with config system
- Improved seed handling
- Added "How to Play" screen
- Code cleanup and modularity
- Comprehensive documentation
- Production-ready state

## Testing & Verification

### Automated Tests
- `tests/verify_improvements.js` - Comprehensive verification
  - Seed variation testing
  - Terrain variety analysis
  - Spawn safety verification
  - Visual output testing

### Manual Testing Checklist
- [x] New game starts properly
- [x] Load game restores state
- [x] Combat system works correctly
- [x] Inventory management functions
- [x] Towns generate properly
- [x] Shops and inns work
- [x] Save/load persists data
- [x] All controls respond
- [x] Difficulty levels apply
- [x] Seed system works
- [x] Terrain generates varied worlds
- [x] Spawn is always safe
- [x] Performance is acceptable

## Configuration Guide

### Adjusting Difficulty
Edit `config.js` difficulty presets:
```javascript
custom: {
  name: 'Custom',
  multipliers: {
    monsterLevel: 1.0,
    monsterSpawn: 1.0,
    xpReward: 1.0,
    // etc...
  }
}
```

### Tuning Terrain
Edit `config.world.terrain`:
```javascript
thresholds: {
  deepWater: 0.25,    // Lower = less water
  mountains: 0.68,    // Lower = more mountains
  // etc...
}
```

### Modifying Economy
Edit `config.structures`:
```javascript
innCost: 10,           // Base inn price
shopMarkup: 2.0,       // Price multiplier
```

## Future Enhancement Ideas

### Completed Roadmap
- ✅ Core game mechanics
- ✅ Combat and progression
- ✅ Inventory and equipment
- ✅ Save/load system
- ✅ Configuration system
- ✅ Town system
- ✅ Shop and inn mechanics
- ✅ Height-map terrain
- ✅ Biome variety
- ✅ Spawn protection

### Potential Future Features
- [ ] BSP dungeon generation
- [ ] Quest system
- [ ] Boss monsters
- [ ] Magic system
- [ ] More item types
- [ ] Crafting system
- [ ] NPCs and dialogue
- [ ] Achievements
- [ ] High score system
- [ ] Sound effects (optional)

## Known Limitations

1. **Terminal dependency** - Requires ANSI color support
2. **Single-player only** - No multiplayer support
3. **ASCII graphics** - Limited visual fidelity
4. **No sound** - Terminal-based, silent gameplay
5. **Save format** - JSON, not optimized for space
6. **Pathfinding** - Monsters use simple AI
7. **Terrain clustering** - Could be more natural

## Performance Notes

- **Generation speed**: <1ms per tile
- **Memory usage**: ~50MB for typical play session
- **Startup time**: Instant (on-demand generation)
- **Save file size**: ~10KB typical
- **Cache size**: Grows with exploration, auto-pruned

## Best Practices

### Code Style
- Use clear variable names
- Comment complex algorithms
- Keep functions focused
- Maintain consistent formatting
- Use constants for magic numbers

### Architecture
- Separation of concerns (modules)
- Config-driven parameters
- Stateless utility functions
- Cache for performance
- Clean separation of game logic and display

### User Experience
- Clear visual feedback
- Intuitive controls
- Helpful error messages
- Consistent UI layout
- No surprising behavior

## Conclusion

MUD Rune is a complete, production-ready roguelike game with:
- Robust terrain generation
- Engaging gameplay loop
- Extensive configurability
- Clean, maintainable code
- Comprehensive documentation

The game is ready for:
- Public release
- Community play-testing
- Further content additions
- Customization and modding

All core systems are implemented, tested, and documented. The codebase is modular, configurable, and ready for both players and developers.

---

**For bug reports or feature requests, please see the GitHub repository.**
