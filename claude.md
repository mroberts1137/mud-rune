# MUD Rune - ASCII Dungeon Crawler

## Project Overview

MUD Rune is a command-line ASCII art RPG with the following features:

### Core Features
- **Infinite Procedural Map**: Randomly generated dungeon with ASCII art
- **Inventory System**: Player can cycle through and use items
- **Combat System**: Turn-based combat with RPG stats
- **Character Progression**: XP, leveling, and stat growth
- **Dynamic Difficulty**: Monster strength scales with distance from origin

### Combat System
**Stats for Player & Monsters:**
- Level: Determines overall power
- HP: Health points
- Attack: Probability of successful hit
- Strength: Maximum damage potential
- Defense: Probability of avoiding damage
- XP (Player only): Experience points for leveling

**Combat Mechanics:**
- Attack vs Defense determines hit chance
- Successful hits deal 1 to max_strength damage
- Turn-based: player action, then monster action
- Player gains XP for killing monsters

### Map System
- Infinite grid starting at (0,0)
- Procedural generation using seed-based algorithms
- Monster levels scale with distance from origin
- ASCII art representation

### Controls
- Movement: WASD or arrow keys
- Inventory: I to open, cycle through items
- Use item: Enter/Space while item selected
- Combat: Automatic when encountering monsters

## Technical Implementation

### File Structure
```
mud-rune/
├── index.js          # Main game loop and initialization
├── player.js         # Player class and stats
├── monster.js        # Monster generation and AI
├── map.js            # Procedural map generation
├── inventory.js      # Inventory management
├── combat.js         # Combat system
├── ui.js            # ASCII art rendering
└── utils.js         # Utility functions
```

### Development Log
- 2024-12-28: Project initialization - Created git repo and basic structure
- 2024-12-28: Core systems implemented:
  - Player class with stats, inventory, and progression
  - Monster generation with 8 different types
  - Procedural map generation with multiple terrain types
  - Turn-based combat system with hit/miss mechanics
  - ASCII UI with color support and two-column layout
  - Input handling for movement, inventory, and combat
- 2024-12-28: Bug fixes - Fixed syntax error in direction array
- 2024-12-28: Game is fully playable with all requested features!
