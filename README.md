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

## Controls

| Key | Action |
|-----|--------|
| **WASD** or **Arrow Keys** | Move around |
| **I** | Toggle inventory display |
| **Tab** / **Shift+Tab** | Cycle through inventory items |
| **Space** or **Enter** | Use selected item |
| **Q** | Quit game |

## Gameplay

### Combat
- Stand next to an enemy and use a weapon to attack
- Combat is turn-based: you attack, then the enemy attacks
- Attack vs Defense determines hit chance (base 50% ± 5% per stat point difference)
- Successful hits deal 1 to max Strength damage
- Gain XP for defeating enemies and level up to increase stats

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

### Items
- **Weapons**: Increase attack and strength stats
- **Consumables**: Health potions restore HP
- **Equipment**: Found throughout the dungeon or dropped by enemies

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
| `.` | Floor |
| `#` | Wall |
| `~` | Lava (impassable) |
| `≈` | Water (impassable) |
| `r,g,O,s,T,W,D,&` | Various monsters |
| `!/` | Items and weapons |

## Development

The game is built with a modular architecture:

- `index.js` - Main game loop and input handling
- `player.js` - Player class with stats and inventory
- `monster.js` - Monster generation and AI
- `map.js` - Procedural world generation
- `combat.js` - Combat resolution system
- `ui.js` - ASCII rendering and display
- `utils.js` - Utility functions and helpers

## Tips

1. Start by finding a better weapon than your rusty sword
2. Use health potions wisely - they're precious early game
3. Don't venture too far from origin until you've leveled up
4. Monster difficulty scales with distance, so explore gradually
5. Level up to increase all your combat stats
6. Different monster types have different behaviors - some flee, others are aggressive

## License

MIT License - Feel free to modify and distribute!

---

*Delve deep, fight hard, and may the RNG be with you!*
