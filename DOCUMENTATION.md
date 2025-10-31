# MUD Rune - Complete Documentation

## Version 2.3 - Towns Enhancement Update

### Table of Contents
1. [Overview](#overview)
2. [Quick Start](#quick-start)
3. [Game Features](#game-features)
4. [Controls](#controls)
5. [Technical Architecture](#technical-architecture)
6. [Configuration Guide](#configuration-guide)
7. [Development Roadmap](#development-roadmap)
8. [Changelog](#changelog)

---

## Overview

MUD Rune is a command-line ASCII art RPG with infinite procedural world generation, turn-based combat, and town systems with shops and inns. The game features a robust configuration system, save/load functionality, and progressive difficulty scaling.

### Core Features
- **Infinite Procedural Map**: Randomly generated world with ASCII art
- **Town System**: Safe zones with shops and inns every 100 tiles
- **Combat System**: Turn-based combat with RPG stats
- **Character Progression**: XP, leveling, and stat growth
- **Inventory Management**: 20-item limit with drop functionality
- **Dynamic Difficulty**: Monster strength scales with distance
- **Configuration System**: 4 difficulty levels with customizable parameters
- **Save/Load System**: Persistent game state

---

## Quick Start

### Installation
```bash
# Clone the repository
git clone [repository-url]
cd mud-rune

# Run the game
npm start
# or
node main.js
```

### Requirements
- Node.js 14.0.0 or higher
- Terminal with ANSI color support

### First Time Playing
1. Run `npm start` to launch the game
2. Select "New Game" from the main menu
3. Choose your difficulty level (Easy/Normal/Hard/Nightmare)
4. Optionally set a custom world seed
5. Use WASD or arrow keys to move
6. Walk into monsters to attack them
7. Press E to equip weapons before combat
8. Find towns (marked with #) for safety, shopping, and rest

---

## Game Features

### Combat System

**Player & Monster Stats:**
- **Level**: Overall power level
- **HP**: Health points (damage capacity)
- **Attack**: Hit chance modifier
- **Strength**: Maximum damage potential
- **Defense**: Dodge chance modifier
- **XP**: Experience points (player only)

**Combat Mechanics:**
- Turn-based: Player acts, then monsters respond
- Walk into monsters to initiate combat
- Attack vs Defense determines hit success
- Successful hits deal 1 to max_strength damage
- Gain XP and gold from defeated monsters
- Must equip weapons (E key) to use them in combat

### World Generation

**Height Map System:**
- Fractal noise generates smooth, realistic terrain
- Multiple octaves create detail at different scales
- Temperature varies by latitude (Y-coordinate)
- Biome-appropriate features based on height and temperature

**Terrain Types:**
- `~` Water (cold regions, blocks movement)
- `≈` Lava (hot regions, walkable but 5 damage)
- `.` Plains/Beach (basic walkable terrain)
- `░` Desert (hot dry regions)
- `"` Savanna (warm grasslands)
- `T` Forest (temperate woods)
- `♣` Jungle (hot humid forests)
- `n` Hills (elevated terrain)
- `^` Mountains (blocks movement)
- `▲` Peaks (snow-capped mountains)
- `#` Town walls (safe zones)

**Structure System:**
- Towns spawn every 100 tiles in cardinal directions
- Each town has unique procedurally generated name
- Towns contain shops ($) and inns (I)
- Monsters cannot spawn within towns
- Two-pass generation: terrain first, then structures

### Inventory & Items

**Item Types:**
- **Weapons**: Increase attack strength when equipped
- **Potions**: Consumable HP restoration items
- **Gold**: Currency for shops and inns

**Management:**
- 20-item maximum capacity
- Tab key cycles through items
- Space uses consumables
- X drops selected item
- E equips/unequips weapons

### Town Features

**Shops ($):**
- Buy health potions (price scales with distance)
- Purchase weapons (variety changes by town)
- Press Enter when adjacent to interact

**Inns (I):**
- Restore full HP for gold
- Price increases with distance from spawn
- Confirmation prompt shows price before purchase

### Difficulty Levels

**Easy:**
- Player: High HP (120), strong stats
- Monsters: Weak (-30% stats)
- XP: Fast leveling (+50%)

**Normal:**
- Player: Standard HP (100), balanced stats
- Monsters: Standard stats
- XP: Normal progression

**Hard:**
- Player: Reduced HP (80), lower stats
- Monsters: Enhanced (+30% stats)
- XP: Slower leveling (-30%)

**Nightmare:**
- Player: Low HP (60), minimal stats
- Monsters: Powerful (+60% stats)
- XP: Very slow leveling (-50%)

---

## Controls

### Movement
- **WASD / Arrow Keys**: Move in four directions
- **Collision**: Walk into monsters to attack

### Inventory
- **I**: Toggle inventory display
- **Tab**: Cycle through items
- **Space**: Use selected consumable
- **X**: Drop selected item
- **E**: Equip/unequip weapon

### Interaction
- **Enter**: Interact with shops and inns

### System
- **P**: Save game
- **Q**: Return to main menu
- **Ctrl+C**: Force quit

---

## Technical Architecture

### File Structure
```
mud-rune/
├── main.js          # Main game loop and input handling
├── player.js        # Player class and progression
├── monster.js       # Monster generation and AI
├── map.js          # Procedural world generation
├── structures.js    # Town and building generation
├── combat.js       # Combat resolution system
├── gamestate.js    # Save/load functionality
├── config.js       # Game configuration and difficulty
├── ui.js           # ASCII rendering and displays
├── utils.js        # Utility functions
├── package.json    # Project metadata
├── DOCUMENTATION.md # This file
└── tests/          # Test files directory
```

### Module Descriptions

**main.js**
- Game initialization and main loop
- Input handling and state management
- Title screen and menu system

**player.js**
- Player stats and inventory management
- Equipment system
- Experience and leveling logic

**monster.js**
- Monster type definitions
- AI movement patterns
- Spawning and despawning logic

**map.js**
- Procedural terrain generation
- Chunk-based world system
- Seed-based deterministic generation

**structures.js**
- Town placement and generation
- Shop and inn functionality
- Building interior layouts

**combat.js**
- Combat resolution calculations
- Damage and hit determination
- Loot drop generation

**config.js**
- Difficulty presets
- Game parameters
- Customizable settings

---

## Configuration Guide

### Modifying Difficulty

Edit `config.js` to adjust game parameters:

```javascript
DIFFICULTIES: {
  custom: {
    name: 'Custom',
    player: {
      baseHP: 150,
      baseAttack: 75,
      // ... other stats
    },
    monster: {
      statMultiplier: 0.8,
      spawnRate: 0.03,
      // ... other settings
    }
  }
}
```

### Key Configuration Options

**Player Settings:**
- `baseHP`: Starting health points
- `baseAttack/Defense/Strength`: Initial combat stats
- `xpMultiplier`: Experience gain rate

**Monster Settings:**
- `statMultiplier`: Global stat scaling
- `spawnRate`: Chance of monster spawning
- `maxCount`: Maximum monsters per chunk
- `levelScaling`: Distance-based scaling factor

**World Settings:**
- `chunkSize`: Size of world chunks
- `viewDistance`: Visible map radius
- `townSpacing`: Distance between towns

---

## Development Roadmap

### ✅ Completed Features
- Core game loop and controls
- Combat system with equipment
- Procedural world generation
- Save/load functionality
- Configuration system
- Town system with shops and inns
- Inventory management with limits
- Monster despawning system
- Lava damage mechanics

### ✅ Step 3 - Town Enhancements (Completed)
- ✅ Variable shop inventory by town (items vary based on town seed and distance)
- ✅ Distance-based inn pricing (increases by 5 gold per 50 tiles)
- ✅ Price confirmation for inn services (Y/N prompt before payment)
- ✅ Fixed console height for stable UI (prevents jumping when messages added)

### 🔧 Step 4 - World Generation (In Progress)
- ✅ Height map based terrain generation using fractal noise
- ✅ Temperature system based on latitude (Y-coordinate)
- ✅ Biome-appropriate terrain (lava in hot regions, water in cold)
- ✅ Multiple terrain types with smooth transitions
- 🔲 Dungeons with Binary Space Partition generation

### 📋 Planned Features (Step 4)
- **Dungeons**: BSP-generated interiors with chests
- **Enhanced World Generation**: Height-map based terrain
- **Biomes**: Temperature-based terrain variation
- **Quest System**: NPCs with objectives
- **Boss Monsters**: Unique challenges with special rewards
- **Magic System**: Spells and mana mechanics

---

## Changelog

### Version 2.3 (Current)
- Reorganized project structure with /tests and /docs folders
- Consolidated all documentation into single DOCUMENTATION.md file
- Renamed index.js to main.js for clarity
- Implemented Step 3 town enhancements:
  - Shop inventory now varies by town (based on seed and distance)
  - More powerful items available in distant towns
  - Inn prices scale with distance (base + 5g per 50 tiles)
  - Inn confirmation prompt shows price before charging
  - Fixed UI console height to prevent screen jumping
  - Message log pre-removes oldest messages to prevent overflow

### Version 2.2
- Implemented town system with shops and inns
- Added two-pass world generation
- Created safe zones in towns
- Added interactive tile system

### Version 2.1
- Enhanced game over screen with detailed stats
- Added inventory limit and drop functionality
- Implemented lava damage
- Fixed XP system to use cumulative totals
- Added monster despawning

### Version 2.0
- Complete configuration system
- Four difficulty levels
- All systems refactored to use config

### Version 1.2
- Fixed save key conflict (S → P)
- Improved monster movement AI
- Fixed input buffer issues

### Version 1.1
- Fixed turn-based combat system
- Added equipment system
- Implemented save/load functionality
- Added title screen and menus

### Version 1.0
- Initial release
- Basic combat and movement
- Procedural map generation
- Character progression system

---

## Tips & Strategies

### Combat Tips
- Always equip your best weapon before combat
- Kite monsters to fight one at a time
- Use terrain to block monster movement
- Save potions for emergencies

### Exploration Tips
- Towns appear every 100 tiles in cardinal directions
- Mark your path to avoid getting lost
- Avoid lava unless necessary (5 damage per tile)
- Monster difficulty increases with distance

### Economy Tips
- Save gold for inn visits when far from spawn
- Stock up on potions before long journeys
- Compare weapon stats before purchasing
- Drop weak items to make room for better loot

---

## Troubleshooting

### Common Issues

**Game won't start:**
- Ensure Node.js 14+ is installed
- Check terminal supports ANSI colors

**Can't see colors:**
- Try a different terminal emulator
- Enable ANSI color support in settings

**Save game not working:**
- Check file permissions in game directory
- Ensure savegame.json is not corrupted

**Performance issues:**
- Reduce view distance in config.js
- Lower monster spawn rate
- Clear terminal buffer periodically

---

## Credits & License

**Created by:** Claude AI Assistant
**License:** MIT
**Version:** 2.3
**Last Updated:** 2024

For bug reports and feature requests, please refer to the repository issues page.
