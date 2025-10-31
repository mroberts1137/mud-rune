# MUD Rune - Configuration Guide

## Overview

MUD Rune uses a comprehensive configuration system that allows fine-tuning of all gameplay parameters. The configuration is located in `config.js` and includes both base parameters and difficulty-based multipliers.

## Difficulty System

### Available Difficulties

| Difficulty | Monster Level | Monster Spawn | XP Reward | Gold Reward | Player Stats | Loot Drop |
|------------|---------------|---------------|-----------|-------------|--------------|-----------|
| Easy       | 0.7x (30% weaker) | 0.6x (40% fewer) | 1.3x (30% more) | 1.5x (50% more) | 1.2x (20% stronger) | 1.4x (40% better) |
| Normal     | 1.0x (standard) | 1.0x (standard) | 1.0x (standard) | 1.0x (standard) | 1.0x (standard) | 1.0x (standard) |
| Hard       | 1.3x (30% stronger) | 1.4x (40% more) | 0.8x (20% less) | 0.7x (30% less) | 0.9x (10% weaker) | 0.8x (20% worse) |
| Nightmare  | 1.6x (60% stronger) | 1.8x (80% more) | 0.6x (40% less) | 0.5x (50% less) | 0.8x (20% weaker) | 0.6x (40% worse) |

## Base Configuration Parameters

### Player Starting Stats
```javascript
player: {
    startingLevel: 1,           // Always starts at level 1
    startingHp: 20,            // Base starting health
    startingAttack: 5,         // Base starting attack
    startingStrength: 3,       // Base starting strength
    startingDefense: 3,        // Base starting defense
    startingGold: 0,           // Starting gold amount
    xpToNextBase: 10,          // XP needed for level 2
    xpScalingFactor: 1.5,      // XP requirement multiplier per level
    levelUpHpGain: [3, 7],     // HP gain range per level up
    levelUpStatGain: [1, 2]    // Stat gain range per level up
}
```

### Monster Parameters
```javascript
monsters: {
    levelScalingDistance: 15,   // Tiles before monster level increases
    levelVariance: 2,          // +/- random level variance
    maxLevelAbovePlayer: 5,    // Max monster level above player
    maxAlive: 8,               // Maximum monsters on map
    spawnInterval: 5000,       // Min milliseconds between spawns
    spawnChance: 0.05,         // Per-turn spawn chance
    spawnDistance: [8, 15],    // Min/max spawn distance from player
    
    // AI Behavior
    aggressiveRange: 8,        // Pursuit range for aggressive monsters
    fleeRange: 3,              // Flee range for passive monsters
    wanderRange: 2,            // Max wander distance from spawn
    
    // Stats Scaling (per level)
    hpPerLevel: 3,             // HP increase per level
    attackPerLevel: 0.8,       // Attack increase per level
    strengthPerLevel: 0.7,     // Strength increase per level
    defensePerLevel: 0.6,      // Defense increase per level
    xpRewardBase: 1.5,         // Base XP = level * this
    goldRewardBase: 2          // Base gold = level * this
}
```

### World Generation
```javascript
world: {
    // Terrain Noise Parameters
    wallNoise: {
        scale: 0.1,            // Primary noise scale
        threshold: 0.6,        // Wall generation threshold
        corridorScale: 0.05,   // Corridor noise scale
        corridorThreshold: 0.7 // Corridor threshold
    },
    
    // Special Terrain
    lavaChance: 0.05,          // Lava spawn chance (far areas)
    lavaMinDistance: 20,       // Minimum distance for lava
    waterChance: 0.02,         // Water spawn chance
    waterMinDistance: 10,      // Minimum distance for water
    
    // Treasure (currently disabled)
    treasureChance: 0.008,     // Treasure spawn chance
    treasureMinDistance: 5     // Minimum distance for treasure
}
```

### Combat System
```javascript
combat: {
    baseHitChance: 0.5,        // Base 50% hit chance
    hitChancePerStat: 0.05,    // 5% per attack/defense point
    minHitChance: 0.1,         // Minimum 10% hit chance
    maxHitChance: 0.9,         // Maximum 90% hit chance
    
    // Loot Drops
    lootDropChance: 0.3,       // Base 30% loot drop chance
    lootChancePerLevel: 0.05   // +5% per monster level
}
```

### UI Configuration
```javascript
ui: {
    viewportWidth: 25,         // Map viewport width
    viewportHeight: 15,        // Map viewport height
    leftColumnWidth: 60,       // Left column alignment width
    maxMessages: 5,            // Maximum message log entries
    hpBarLength: 20,           // HP bar length in characters
    xpBarLength: 20            // XP bar length in characters
}
```

## How Difficulty Modifiers Work

### Monster Level Scaling
- **Easy**: Monsters level up every 21 tiles instead of 15 (15 / 0.7)
- **Hard**: Monsters level up every 12 tiles instead of 15 (15 / 1.3)
- **Nightmare**: Monsters level up every 9 tiles instead of 15 (15 / 1.6)

### Monster Spawn Rates
- **Easy**: Max 5 monsters (8 * 0.6), longer spawn intervals
- **Hard**: Max 11 monsters (8 * 1.4), shorter spawn intervals  
- **Nightmare**: Max 14 monsters (8 * 1.8), very short intervals

### Player Starting Stats (Easy Example)
```javascript
// Base: 20 HP, 5 Attack, 3 Strength, 3 Defense
// Easy (1.2x multiplier):
startingHp: 24,        // 20 * 1.2
startingAttack: 6,     // 5 * 1.2
startingStrength: 3,   // 3 * 1.2 (rounded down)
startingDefense: 3     // 3 * 1.2 (rounded down)
```

## Customizing Configuration

### Adding New Difficulty Levels
1. Add entry to `difficulties` object in `config.js`
2. Define `multipliers` for all categories
3. Update UI to display new difficulty

### Modifying Base Parameters
1. Edit values in `CONFIG.base` section
2. Changes apply to all difficulty levels
3. Test balance with different difficulties

### Creating Custom Difficulties
```javascript
custom: {
    name: "Custom",
    description: "Your custom settings",
    multipliers: {
        monsterLevel: 1.0,     // Adjust as needed
        monsterSpawn: 1.0,     // Adjust as needed
        xpReward: 1.0,        // Adjust as needed
        goldReward: 1.0,      // Adjust as needed
        playerStats: 1.0,     // Adjust as needed
        lootDrop: 1.0         // Adjust as needed
    }
}
```

## Configuration Loading

The configuration system works as follows:

1. **Initialization**: `GameConfig.initialize(difficulty)` is called
2. **Base Loading**: Base parameters loaded from `CONFIG.base`
3. **Difficulty Applied**: Multipliers from selected difficulty applied
4. **Runtime Access**: `GameConfig.get()` returns current configuration
5. **Save/Load**: Difficulty saved with game state

## Performance Impact

### High Monster Spawn Settings
- More monsters = more AI calculations per turn
- Consider reducing spawn rates for older hardware

### Large Viewport Settings
- Larger viewports = more map generation
- Larger viewports = more rendering calculations

### Recommended Ranges

| Parameter | Min | Max | Notes |
|-----------|-----|-----|-------|
| maxAlive | 3 | 20 | Performance vs challenge |
| spawnInterval | 1000 | 10000 | Milliseconds |
| viewportWidth | 15 | 40 | Performance impact |
| viewportHeight | 10 | 25 | Performance impact |

## Balancing Guidelines

### For Easier Gameplay
- Increase `xpReward` and `goldReward` multipliers
- Decrease `monsterLevel` and `monsterSpawn` multipliers
- Increase `playerStats` and `lootDrop` multipliers

### For Harder Gameplay  
- Decrease `xpReward` and `goldReward` multipliers
- Increase `monsterLevel` and `monsterSpawn` multipliers
- Decrease `playerStats` and `lootDrop` multipliers

### Maintaining Balance
- Keep XP rewards proportional to difficulty
- Ensure loot drops remain meaningful
- Test extensively with different player styles

## Advanced Configuration

### Monster AI Tuning
```javascript
// Make monsters more aggressive
aggressiveRange: 12,    // Increased from 8
fleeRange: 1,          // Decreased from 3

// Make monsters less mobile
wanderRange: 1,        // Decreased from 2
```

### World Generation Tuning
```javascript
// More walls (harder navigation)
wallNoise: {
    threshold: 0.4,    // Decreased from 0.6
}

// More special terrain
lavaChance: 0.1,       // Increased from 0.05
waterChance: 0.05      // Increased from 0.02
```

### Combat System Tuning
```javascript
// More predictable combat
hitChancePerStat: 0.03, // Decreased from 0.05

// Wider hit chance range
minHitChance: 0.05,    // Decreased from 0.1
maxHitChance: 0.95     // Increased from 0.9
```

## Troubleshooting

### Game Too Easy
- Increase monster multipliers
- Decrease reward multipliers
- Reduce starting stat multipliers

### Game Too Hard
- Decrease monster multipliers  
- Increase reward multipliers
- Increase starting stat multipliers

### Performance Issues
- Reduce `maxAlive` monster count
- Increase `spawnInterval` time
- Reduce viewport dimensions

### Save File Issues
- Difficulty is saved with game state
- Loading old saves uses saved difficulty
- Config changes don't affect loaded games

---

**Note**: All configuration changes require restarting the game to take effect. Save files preserve the difficulty level they were created with.
