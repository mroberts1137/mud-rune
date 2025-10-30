# MUD Rune - ASCII Dungeon Crawler

A procedurally generated ASCII dungeon crawling RPG built in Node.js.

## Features

- **Infinite Procedural World**: Explore an endless dungeon with procedurally generated terrain
- **Combat System**: Turn-based combat with RPG stats (Level, HP, Attack, Strength, Defense)
- **Character Progression**: Gain XP, level up, and improve your stats
- **Inventory Management**: Collect weapons, potions, and equipment
- **Dynamic Difficulty**: Monster strength scales with distance from origin
- **ASCII Art Graphics**: Classic text-based dungeon crawler aesthetic

## Installation

1. Make sure you have Node.js 14+ installed
2. Clone or download this repository
3. Run the game:
   ```bash
   node index.js
   ```

## Difficulty Levels

MUD Rune features four difficulty levels with different gameplay modifiers:

- **Easy**: 30% weaker monsters, 40% fewer spawns, 30% more XP, 50% more gold, 20% stronger starting stats
- **Normal**: Balanced gameplay with standard settings
- **Hard**: 30% stronger monsters, 40% more spawns, 20% less XP/gold, 10% weaker starting stats  
- **Nightmare**: 60% stronger monsters, 80% more spawns, 40% less XP, 50% less gold, 20% weaker starting stats

Select difficulty when starting a new game!

## Controls

| Key | Action |
|-----|--------|
| **WASD** or **Arrow Keys** | Move around / Attack monsters |
| **I** | Toggle inventory display |
| **E** | Equip/unequip selected weapon |
| **Tab** | Cycle through inventory items |
| **Space** | Use selected consumable |
| **P** | Save game (Persist) |
| **Q** | Return to main menu |

## Gameplay

### Starting the Game
- Launch the game to see the title screen
- Choose **New Game** to start fresh
  1. Select difficulty level (Easy, Normal, Hard, Nightmare)
  2. Optionally set a custom seed for world generation
- Choose **Load Game** to continue a saved game (preserves difficulty)
- Seeds determine world generation - use the same seed to replay the same dungeon

### Combat
- **Equip a weapon** with the E key before fighting
- **Walk into an enemy** to attack them
- Combat is turn-based: you attack, then the enemy attacks
- Attack vs Defense determines hit chance (base 50% ± 5% per stat point difference)
- Successful hits deal 1 to max Strength damage
- Gain XP for defeating enemies and level up to increase stats
- Monsters only move when you take an action (true turn-based gameplay)

### Exploration
- The world is infinite and procedurally generated
- Find treasures, weapons, and potions scattered throughout
- Monster difficulty increases with distance from the starting point (0,0)
- Different terrain types appear at greater distances

### Character Stats
- **Level**: Your overall character level
- **HP**: Health points - reach 0 and you die
- **Attack**: Improves hit chance against enemies
- **Strength**: Maximum damage you can deal
- **Defense**: Reduces enemy hit chance against you
- **XP**: Experience points needed to level up
- **Gold**: Currency dropped by defeated monsters (future shop system)

### Items
- **Weapons**: Must be equipped (E key) to use in combat - increase attack and strength stats
- **Consumables**: Health potions restore HP - use with Space
- **Equipment**: Dropped by enemies when defeated

## Monster Types

- **Rat** (Level 1-2): Weak scavengers
- **Goblin** (Level 1-5): Small aggressive warriors  
- **Orc** (Level 3-8): Brutish fighters
- **Spider** (Level 3-8): Fast, venomous creatures
- **Troll** (Level 6-12): Massive, powerful beasts
- **Wraith** (Level 6-15): Ethereal undead spirits
- **Dragon** (Level 10+): Ancient, powerful dragons
- **Demon** (Level 10+): Creatures from hell itself

## Map Symbols

| Symbol | Meaning |
|--------|---------|
| `@` | Player (you) |
| ` ` (space) | Floor |
| `#` | Wall |
| `~` | Lava (impassable) |
| `≈` | Water (impassable) |
| `r,g,O,s,T,W,D,&` | Various monsters |

## Development

The game is built with a modular architecture:

- `index.js` - Main game loop and input handling
- `player.js` - Player class with stats and inventory
- `monster.js` - Monster generation and AI
- `map.js` - Procedural world generation
- `combat.js` - Combat resolution system
- `ui.js` - ASCII rendering and display
- `config.js` - Game configuration and difficulty system
- `gamestate.js` - Save/load functionality
- `utils.js` - Utility functions and helpers

## Configuration

Game parameters can be tweaked in `config.js`:
- Monster spawn rates and scaling
- Combat balance (hit chances, damage)
- World generation parameters
- UI settings and display options
- Difficulty multipliers

## Tips

1. **Equip your starting sword** with E before exploring
2. Walk directly into monsters to attack them
3. Use health potions wisely - they drop from defeated enemies
4. Don't venture too far from origin until you've leveled up
5. Monster difficulty scales gradually with distance (every ~15 tiles)
6. Save your game often with the S key
7. Different monster types have different behaviors - some flee, others are aggressive
8. Monsters only move when you take an action - take your time to plan
9. Try different seeds to explore different dungeon layouts

## License

MIT License - Feel free to modify and distribute!

---

*Delve deep, fight hard, and may the RNG be with you!*
