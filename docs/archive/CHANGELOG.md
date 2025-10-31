# MUD Rune - Changelog

## Version 2.0 - 2024-12-28

### Major New Features
- **Complete Configuration System**: All game parameters now configurable via `config.js`
- **Difficulty Levels**: Four balanced difficulty settings with different gameplay modifiers
  - **Easy**: 30% weaker monsters, more rewards, stronger starting stats
  - **Normal**: Balanced baseline experience
  - **Hard**: 30% stronger monsters, fewer rewards, challenging gameplay
  - **Nightmare**: 60% stronger monsters, brutal difficulty for experts
- **Difficulty Selection Screen**: Choose difficulty when starting new games
- **Configuration Documentation**: Comprehensive guide for customizing game parameters

### Configuration Parameters
- **Player Stats**: Starting values, level up gains, XP scaling
- **Monster System**: Spawn rates, level scaling, AI behavior, stat growth
- **World Generation**: Terrain noise parameters, special terrain chances
- **Combat Balance**: Hit chances, damage calculation, loot drop rates  
- **UI Settings**: Viewport size, progress bar lengths, message limits

### Technical Improvements
- All game systems refactored to use centralized configuration
- Difficulty multipliers applied dynamically to base parameters
- Configuration state saved/loaded with game files
- Runtime configuration access via GameConfig class

### Files Refactored
- All core game files now use configuration parameters
- Clean separation between base parameters and difficulty modifiers
- Extensible system for adding new difficulties or parameters

## Version 1.2 - 2024-12-28

### Bug Fixes
- **Fixed save key conflict**: Changed save key from S to P (S was used for moving down)
- **Fixed monster movement lock**: Monsters no longer get stuck in upper-left adjacent tile
  - Monsters stop moving when adjacent to player (already in attack range)
  - Improved pathfinding with multiple fallback directions
  - Better diagonal and cardinal movement attempts
- **Fixed input buffer issue**: Menu key no longer appears in seed prompt
  - Added delay and buffer clearing before text input
  - Clean transition from menu to text entry

### Technical Improvements
- Enhanced monster AI pathfinding logic
- Better turn sequencing for combat and movement
- Improved render timing to show correct positions

## Version 1.1 - 2024-12-28

### Bug Fixes
- **Fixed critical collision bug**: Players and monsters can no longer walk on top of each other
  - All monster movement functions now check for player position
  - Prevents monsters from becoming unattackable by standing under player
  - Added player parameter to all movement validation functions
- **Fixed UI alignment issue**: Right column text now properly aligned regardless of content
  - Set consistent left column width to 60 characters
  - Ensures controls and other UI elements align properly

### New Features
- **Gold currency system**: 
  - Monsters drop gold when defeated (2x level + random variance)
  - Gold displayed in player status panel
  - Gold saved and loaded with game state
  - Preparation for future shop system

### Technical Changes
- Updated `monster.js`: Added player collision checks to all movement functions
- Updated `player.js`: Added gold property and addGold() method
- Updated `combat.js`: Added generateGoldDrop() function
- Updated `ui.js`: Improved column alignment, added gold display
- Updated `gamestate.js`: Save/load gold with player state
- Updated `index.js`: Display gold gain messages

## Version 1.0 - 2024-12-28

### Core Features
- ✅ Infinite procedurally generated dungeon world
- ✅ Turn-based combat system with RPG stats
- ✅ Character progression with XP and leveling
- ✅ Inventory and equipment management
- ✅ 8 unique monster types
- ✅ Distance-based difficulty scaling
- ✅ ASCII art graphics with ANSI colors

### Major Systems

#### Combat System
- Walk into monsters to initiate combat
- Must equip weapon before attacking (E key)
- Turn-based: player action → monster action
- Hit chance based on Attack vs Defense (50% ± 5% per point)
- Variable damage: 1 to Strength stat
- XP rewards and loot drops from defeated enemies

#### World Generation
- Infinite map with coordinate-based seeding
- Multiple terrain types: floors, walls, lava, water
- Monster spawning scaled by distance from origin
- Gradual difficulty curve (level per ~15 tiles)
- Procedural dungeon layout

#### Progression System
- Level up by gaining XP from kills
- Stats increase on level up: HP, Attack, Strength, Defense
- XP requirements scale by 1.5x per level
- Equipment provides stat bonuses

#### User Interface
- Title screen with menu system
- Two-column layout: map + stats
- Bordered map display
- Message log with color-coded feedback
- Inventory with equipment status
- Real-time stat display with progress bars

#### Save System
- Save game with S key
- Load from title screen
- Saves: position, stats, inventory, monsters, seed
- One save slot (mudrune_save.json)

#### Seed System
- Custom seed input for reproducible worlds
- Random seed generation option
- Consistent world generation per seed

### Monster Types

1. **Rat** (Level 1-2) - Gray, passive scavenger
2. **Goblin** (Level 1-5) - Green, aggressive warrior
3. **Orc** (Level 3-8) - Red, brutish fighter
4. **Spider** (Level 3-8) - Magenta, fast and venomous
5. **Troll** (Level 6-12) - Yellow, massive tank
6. **Wraith** (Level 6-15) - Cyan, ethereal undead
7. **Dragon** (Level 10+) - Red, ancient beast
8. **Demon** (Level 10+) - Magenta, hellspawn

### Balance Changes

#### From Initial Version to v1.0:
- **Monster Scaling**: Changed from distance/5 to distance/15 (more gradual)
- **Monster Cap**: Reduced from 20 to 8 maximum alive monsters
- **Spawn Rate**: Increased minimum spawn interval from 2s to 5s
- **Turn System**: Fixed to prevent monster movement accumulation
- **Combat**: Changed from "use item" to collision-based
- **Equipment**: Added requirement to equip weapons before use

### Bug Fixes
- ✅ Fixed syntax error in direction array initialization
- ✅ Fixed monsters moving while player idle (turn-based violation)
- ✅ Fixed monsters appearing suddenly after accumulated movement
- ✅ Fixed combat working with unequipped weapons

### Known Limitations
- Single save slot only
- No multiplayer support
- Terminal size dependent display
- Limited item variety (preparing for shop system)

### Files Changed
- `index.js` - Added title screen, save/load, fixed turn system
- `player.js` - Added equipment system and equipped weapon tracking
- `monster.js` - Adjusted level scaling formula
- `map.js` - Reduced spawn rates, removed world items, changed floor tile
- `ui.js` - Added title screen, borders, equipment indicators
- `gamestate.js` - NEW: Save/load functionality
- `combat.js` - Modified to check equipped weapon
- `utils.js` - No changes
- `package.json` - No changes

### Documentation
- `README.md` - Comprehensive game guide
- `QUICKSTART.md` - New player quick start
- `FEATURES.md` - Complete feature list
- `claude.md` - Development log
- `CHANGELOG.md` - This file

### Statistics
- **Total Lines of Code**: ~1,600+
- **Total Files**: 13 (9 JS, 4 MD, 1 JSON)
- **Git Commits**: 7
- **Development Time**: Single session
- **Bugs Fixed**: 4 major

---

## Future Plans (Not Implemented)

### Planned Features
- [ ] Shop system (replacing world item spawns)
- [ ] Multiple save slots
- [ ] More item types (armor, rings, etc.)
- [ ] Magic/spell system
- [ ] Multiple dungeon floors
- [ ] Boss monsters
- [ ] Quest system
- [ ] High score leaderboard
- [ ] Character classes
- [ ] Achievements system

### Possible Improvements
- [ ] Better pathfinding AI
- [ ] Optimized map rendering
- [ ] Configuration file
- [ ] Unit tests
- [ ] Multiplayer mode
- [ ] Sound effects
- [ ] Mouse support
- [ ] Minimap display

---

**MUD Rune v1.0** - A complete, playable ASCII dungeon crawler with all core features implemented and tested.
