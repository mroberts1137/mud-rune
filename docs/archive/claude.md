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

- Movement: WASD or arrow keys (walk into monsters to attack)
- Inventory: I to toggle display
- Equip weapon: E key (required for combat)
- Cycle items: Tab key
- Use consumable: Space key
- Drop item: X key (drops selected item)
- Save game: P key
- Main menu: Q key

## Technical Implementation

### File Structure

```
mud-rune/
├── index.js          # Main game loop, title screen, and input handling
├── player.js         # Player class with stats, inventory, and equipment
├── monster.js        # Monster generation, AI, and types
├── map.js            # Procedural map generation and management
├── combat.js         # Combat resolution and damage calculation
├── gamestate.js      # Save/load functionality
├── ui.js             # ASCII art rendering and displays
├── utils.js          # Utility functions (random, colors, math)
├── package.json      # Project metadata
├── README.md         # Complete game documentation
├── QUICKSTART.md     # Quick start guide for players
├── FEATURES.md       # Complete feature list and roadmap
└── claude.md         # This file - development log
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
- 2024-12-28: Major improvements based on feedback:
  - **Fixed turn-based system**: Monsters now only move during player actions, eliminating the bug where monsters would accumulate moves
  - **Combat on collision**: Walk into monsters to attack them automatically
  - **Equipment system**: Added proper weapon equipping (E key) - must equip to use in combat
  - **Better balance**: Monster level scaling more gradual (distance/15 vs distance/5)
  - **Fewer monsters**: Reduced spawn rate and max count for better gameplay
  - **Cleaner visuals**: Floor tiles now use space, added decorative borders
  - **Title screen**: Full menu system with New Game, Load Game, Quit
  - **Save/Load**: Complete save game functionality
  - **Seed system**: Players can set custom seeds for world generation
  - **Removed world item spawns**: Preparing for future shop system
- 2024-12-28: Additional bug fixes and gold system:
  - **Fixed collision detection**: Players and monsters can no longer overlap
  - **UI alignment fix**: Right column text now properly aligned
  - **Gold currency**: Added gold drops from monsters, displayed in UI, saved in game state
- 2024-12-28: Version 1.2 bug fixes:
  - **Save key conflict**: Changed S to P (S was moving down)
  - **Monster movement fix**: No longer lock in adjacent tiles
  - **Input buffer fix**: Menu keys don't bleed into text prompts
- 2024-12-28: Version 2.0 major update - Configuration system:
  - **Complete config system**: All game parameters now in config.js
  - **4 difficulty levels**: Easy/Normal/Hard/Nightmare with balanced multipliers
  - **Difficulty selection**: Choose difficulty when starting new games
  - **All systems refactored**: Player, monsters, world, combat, UI use config
  - **Extensible framework**: Easy to add new difficulties or modify parameters
- 2024-12-XX: Version 2.1 - Step 1 Tweaks completed:
  - **Enhanced Game Over screen**: Detailed final stats including XP, gold, distance, and equipment
  - **Inventory system**: 20 item limit with drop functionality (X key)
  - **Lava damage**: Walking on lava now deals 5 HP damage per tile
  - **Cumulative XP**: XP properly tracks total values with level-specific progress display
  - **Cleaner combat**: Removed hit probability display from combat messages
  - **Monster despawning**: Automatically remove monsters beyond 40 tiles from player
  - **Better item handling**: Loot drops on ground if inventory is full
  - **Quality of life**: Inventory count display, improved UI messages
  - **XP Fix**: Corrected XP system to use cumulative totals properly
- 2024-12-XX: Version 2.2 - Step 2 Towns completed:
  - **Two-pass world generation**: Terrain generated first, then structures using same seed
  - **Town system**: Towns spawn every 100 tiles with walls, entrances, and buildings
  - **Safe zones**: Monsters cannot spawn in towns
  - **Shop system**: Buy items with gold - potions and weapons available
  - **Inn system**: Rest to restore HP for 10 gold
  - **Interactive tiles**: Enter key to interact with shops and inns
  - **Unique names**: Each town has procedurally generated name based on seed
  - **Structure generator**: Efficient on-demand structure generation

## Next Steps

### ✅ Step 1 - Tweaks (COMPLETED)

### ✅ Step 2 - Towns (COMPLETED)

- ✅ Enhanced Game Over screen with detailed stats
- ✅ Inventory limit (20 items) and "drop item" option (X key)
- ✅ Lava damage (5 HP per tile) when player walks on it
- ✅ Removed attack hit probability display from combat
- ✅ XP is now cumulative, not resetting every level
- ✅ Despawn monsters beyond 40 tiles from player

### Step 2 - Towns

- ✅ Add towns, inns, shops
- ✅ World generation should happen in layers, where first the terrain is generated, then structures are added in a second pass, using the same seed.

### Step 3 - Tweaks to towns

- Add more shop items with variety from town to town, and increase inn price as you explore further from spawn.
- Add a confirmation message showing the price to inns when interacting before sleeping.
- Ensure the number of vertical lines in the console is fixed so the screen doesn't jump when new messages are added. This also means that messages should be removed before a new message is added to avoid the brief 6th message displaying which shifts the layout.

### Step 4 - Better world generation

- Dungeons - procedural generation using Binary Space Partition. There should be an entrance on the world map, and chests inside along with stronger monsters
- World map terrain generation - A smooth random height map
  ├── Altitude above moutain threshold -> mountain
  └── Altitude below sea level threshold -> water or lava based on biome temperature
