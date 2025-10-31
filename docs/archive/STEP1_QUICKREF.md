# Step 1 Tweaks - Quick Reference Guide

## What's New in Version 2.1?

### 🎮 New Controls
| Key | Action | Description |
|-----|--------|-------------|
| **X** | Drop Item | Drops currently selected item on the ground |

### 📦 Inventory System
- **Maximum Items**: 20 (displayed as "INVENTORY (X/20)")
- **When Full**: Cannot pick up new items until you drop something
- **Drop Mechanics**: Dropped items appear on the ground at your position
- **Loot Handling**: Monster loot drops on ground if inventory is full

### 🔥 Lava Danger
- **Walkable**: You can walk on lava tiles (red `~` symbol)
- **Damage**: Takes 5 HP per tile walked
- **Can Kill**: Yes! Be careful in lava areas
- **Strategy**: Sometimes shortcuts through lava are worth the damage

### 📊 XP System Changes
- **Fully Cumulative**: Both current XP and level thresholds are totals
- **Level Thresholds** (Total XP needed):
  - Level 2: 10 XP
  - Level 3: 25 XP
  - Level 4: 47 XP
  - Level 5: 80 XP
- **Progress Bar**: Shows only current level progress
- **Display Format**: `currentLevel/needed (Total: totalXP)`
  - Example at Level 3 with 32 XP: `7/22 (Total: 32)`
- **Game Over**: See your total XP earned

### ⚔️ Combat Messages
- **Before**: "You hit Goblin for 5 damage! (65% hit chance)"
- **After**: "You hit Goblin for 5 damage!"
- **Reason**: More immersive, less numerical

### 🗺️ Monster Management
- **Auto-Despawn**: Monsters beyond 40 tiles automatically removed
- **Why**: Better performance and less confusion
- **Effect**: Cleaner gameplay, no accumulation of distant monsters

### 💀 Enhanced Game Over Screen
Shows detailed final statistics:
- Level and Total XP
- Gold collected
- Final HP / Max HP
- Attack, Strength, Defense
- Final position
- Distance traveled from spawn
- Equipped weapon

## Tips & Tricks

### Inventory Management
1. **Keep consumables**: Health potions are valuable
2. **Upgrade weapons**: Drop weaker weapons for stronger ones
3. **Check stats**: Better gear = higher attack/strength bonuses
4. **Plan ahead**: Don't hoard everything

### Lava Navigation
1. **Check HP first**: Make sure you can survive the damage
2. **Healing ready**: Have potions available after crossing
3. **Plan route**: Minimize tiles walked on lava
4. **Risk vs Reward**: Sometimes going around is safer

### Combat Strategy
1. **Hit chances hidden**: Still based on your attack vs enemy defense
2. **Upgrade weapons**: Better gear improves hit chances
3. **Level up**: Higher stats = better combat performance

### Monster Awareness
1. **Retreat option**: Running far away despawns pursuing monsters
2. **Exploration**: Old areas are cleared when you return
3. **Fresh encounters**: Each area feels new

## Configuration

Want to tweak these features? Edit `config.js`:

```javascript
base: {
  player: {
    maxInventorySize: 20  // Change inventory limit
  },
  monsters: {
    despawnDistance: 40   // Change despawn distance
  },
  world: {
    lavaDamage: 5        // Change lava damage
  }
}
```

## Common Questions

**Q: What happens to dropped items?**
A: They stay on the ground at that location. You can pick them back up later.

**Q: Can I drop equipped weapons?**
A: Yes! The weapon will be unequipped when dropped.

**Q: Does lava damage scale with difficulty?**
A: Currently no, but you can modify it in config.js.

**Q: Why did my XP bar change?**
A: It now shows cumulative XP, which better represents your total progress.

**Q: Do despawned monsters drop loot?**
A: No, they simply disappear. Stay close to defeated monsters to collect loot.

## Developer Notes

### Testing Checklist
- [x] Inventory limit enforcement
- [x] Drop item functionality
- [x] Lava damage on movement
- [x] Death from lava
- [x] Cumulative XP tracking
- [x] Combat message formatting
- [x] Monster despawning
- [x] Inventory full handling
- [x] Game Over statistics
- [x] Equipped weapon clearing

### Modified Systems
- Player inventory management
- World tile danger detection
- Monster lifecycle management
- Combat message formatting
- XP progression calculation
- UI stat displays

---

**Version**: 2.1
**Previous Version**: 2.0 (Configuration System)
**Next Step**: Towns, Inns, and Shops
