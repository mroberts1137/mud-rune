# MUD Rune - Architecture Documentation

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         MUD RUNE v1.0                           │
│                    ASCII Dungeon Crawler RPG                     │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                          index.js                                │
│  • Main game loop                                                │
│  • Title screen menu                                             │
│  • Input handling router                                         │
│  • Game state management                                         │
└──────────┬──────────────────────────────────────┬────────────────┘
           │                                      │
           ▼                                      ▼
┌──────────────────────┐              ┌──────────────────────┐
│      player.js       │              │       map.js         │
│  • Player state      │              │  • World generation  │
│  • Inventory         │◄─────────────┤  • Terrain types     │
│  • Equipment         │              │  • Monster spawning  │
│  • Stats & leveling  │              │  • Viewport rendering│
└──────────┬───────────┘              └──────────┬───────────┘
           │                                      │
           │                                      ▼
           │                          ┌──────────────────────┐
           │                          │     monster.js       │
           │                          │  • Monster types     │
           │                          │  • AI behaviors      │
           │                          │  • Stats generation  │
           │                          │  • Movement logic    │
           │                          └──────────┬───────────┘
           │                                      │
           └──────────────────┬───────────────────┘
                              │
                              ▼
                  ┌──────────────────────┐
                  │      combat.js       │
                  │  • Hit calculation   │
                  │  • Damage resolution │
                  │  • Loot generation   │
                  │  • XP rewards        │
                  └──────────┬───────────┘
                              │
           ┌──────────────────┼──────────────────┐
           │                  │                  │
           ▼                  ▼                  ▼
┌──────────────────┐ ┌──────────────┐ ┌──────────────────┐
│      ui.js       │ │  utils.js    │ │  gamestate.js    │
│  • Title screen  │ │  • Random    │ │  • Save system   │
│  • Map rendering │ │  • Colors    │ │  • Load system   │
│  • HUD display   │ │  • Math      │ │  • Serialization │
│  • Messages      │ │  • Distance  │ │  • File I/O      │
└──────────────────┘ └──────────────┘ └──────────────────┘
```

## Data Flow

### Game Start Flow
```
1. index.js initializes
2. UI renders title screen
3. User selects New Game or Load
   ├─ New Game → Prompt for seed → Create Player & Map
   └─ Load Game → GameState.load() → Restore Player & Map
4. Game loop begins
```

### Turn Flow (Player Action)
```
Player Input → index.js handles input
                    │
                    ├─ Movement → Check collision
                    │              ├─ Monster? → Combat.resolveCombat()
                    │              └─ Empty? → player.move()
                    │
                    ├─ Equip (E) → player.equipSelectedItem()
                    │
                    ├─ Use Item → player.useSelectedItem()
                    │
                    └─ Save (S) → GameState.save()
                    
After any action:
    ↓
map.updateMonsters(player) ← Monsters take their turn
    ↓
ui.render() ← Update display
```

### Combat Flow
```
Player walks into Monster
    ↓
Combat.resolveCombat(player, monster)
    ↓
1. Check if weapon equipped
    ├─ No → Show error message
    └─ Yes → Continue
    
2. Player attacks
    ├─ Calculate hit chance (attack vs defense)
    ├─ Roll for hit
    └─ Apply damage if hit
    
3. Check if monster died
    ├─ Yes → Award XP → Check level up → Generate loot
    └─ No → Continue
    
4. Monster counter-attacks
    ├─ Calculate hit chance
    ├─ Roll for hit
    └─ Apply damage if hit
    
5. Check if player died
    ├─ Yes → Game over screen
    └─ No → Return to game
```

### World Generation Flow
```
Player moves to new coordinates (x, y)
    ↓
map.getTile(x, y)
    ↓
1. Check cache
    ├─ Found → Return cached tile
    └─ Not found → Generate
    
2. Generate tile procedurally
    ├─ Use seed-based random with coordinates
    ├─ Apply noise functions for patterns
    ├─ Determine terrain type (floor/wall/lava/water)
    └─ Cache and return tile
    
3. Spawn monsters (occasionally)
    ├─ Calculate distance from origin
    ├─ Determine monster level
    ├─ Generate monster stats
    └─ Place in world
```

## Class Relationships

```
MudRune (Main Controller)
    ├── uses → Player
    ├── uses → GameMap
    ├── uses → UI
    ├── uses → GameState
    └── uses → Combat

Player
    ├── has many → Items (inventory)
    ├── has one → Weapon (equipped)
    └── has → Stats

GameMap
    ├── has many → Tiles (cached)
    ├── has many → Monsters
    └── has many → Items (world)

Monster
    ├── has → Stats
    ├── has → AI behavior
    └── belongs to → GameMap

Combat (Stateless)
    ├── operates on → Player
    ├── operates on → Monster
    └── returns → Results
```

## State Management

### Player State
```javascript
{
    position: { x, y },
    stats: { level, hp, maxHp, attack, strength, defense, xp, xpToNext },
    inventory: [ items... ],
    equippedWeapon: item | null
}
```

### Monster State
```javascript
{
    position: { x, y },
    origin: { originalX, originalY },
    stats: { level, hp, maxHp, attack, strength, defense },
    type: { name, symbol, color, description },
    ai: { aggressive, moveRange }
}
```

### Game State (Saved)
```javascript
{
    version: "1.0",
    seed: number,
    timestamp: number,
    player: { ... },
    monsters: [ ... ],
    items: [ ... ]
}
```

## Input Processing

```
Keyboard Input
    ↓
process.stdin (raw mode)
    ↓
index.js handleInput()
    ↓
┌────────────────────────────────────┐
│ Input Router                       │
├────────────────────────────────────┤
│ WASD/Arrows → movePlayer()         │
│ E           → equipSelectedItem()   │
│ I           → toggle inventory     │
│ Tab         → cycleItem()          │
│ Space       → useItem()            │
│ S           → saveGame()           │
│ Q           → showTitleScreen()    │
└────────────────────────────────────┘
    ↓
processTurn() → Monsters move
    ↓
render() → Update display
```

## Rendering Pipeline

```
render() called
    ↓
1. map.getViewport(player.x, player.y, width, height)
    ├─ Get tiles around player
    ├─ Get monsters in view
    └─ Get items in view
    
2. ui.renderGameScreen(viewport, player, monster, showInventory)
    ├─ Clear screen
    ├─ Render title ASCII art
    ├─ Render map with borders
    │   ├─ Draw top border
    │   ├─ For each row:
    │   │   ├─ Draw left border
    │   │   ├─ Draw tiles/monsters/player
    │   │   └─ Draw right border
    │   └─ Draw bottom border
    ├─ Render player stats panel
    ├─ Render combat info (if monster nearby)
    ├─ Render inventory (if toggled)
    └─ Render message log
    
3. Output to console
```

## Procedural Generation

### Coordinate-Based Seeding
```
Tile at (x, y) always generates the same way:
    seed = hash(x, y, globalSeed)
    random = seededRandom(seed)
    
This ensures:
    • Deterministic generation
    • No need to store entire world
    • Same seed = same world
    • Infinite world size
```

### Noise Functions
```
Terrain Type = f(x, y)
    where f uses:
    • Sine waves for patterns
    • Distance from origin for zones
    • Seeded random for variation
```

## Performance Considerations

1. **Tile Caching**: Only generate tiles once, cache in Map
2. **Monster Limit**: Maximum 8 alive monsters at once
3. **Viewport Rendering**: Only render visible tiles
4. **Lazy Generation**: Tiles generated on-demand
5. **Message Log**: Limited to 5 most recent messages

## Error Handling

- Input validation on all user actions
- Save/load with try-catch blocks
- Fallback to defaults on corrupt saves
- Graceful shutdown on Ctrl+C
- Bounds checking on all coordinates

## Extension Points

Want to add features? Here's where:

- **New Monster Types**: Add to `monster.js` → `getMonsterTypes()`
- **New Items**: Modify loot in `combat.js` → `generateLoot()`
- **New Terrain**: Add to `map.js` → `generateTile()`
- **New Stats**: Add to `player.js` and `monster.js` constructors
- **New UI Elements**: Add to `ui.js` render methods
- **New Commands**: Add to `index.js` → `handleInput()`

## Testing Checklist

✅ Player can move in all directions
✅ Combat triggers on collision
✅ Weapons must be equipped to fight
✅ Monsters only move on player actions
✅ XP and leveling work correctly
✅ Inventory cycling and usage
✅ Save and load preserve state
✅ Seed produces consistent worlds
✅ Monster difficulty scales with distance
✅ Game over on player death
✅ All UI elements render correctly
✅ All controls work as documented

---

**Architecture Version**: 1.0  
**Last Updated**: 2024-12-28  
**Status**: Production Ready
