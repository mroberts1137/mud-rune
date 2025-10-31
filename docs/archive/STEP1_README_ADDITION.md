# Add to README.md

## What's New in Version 2.1 🎉

### Major Improvements

#### 🎮 Enhanced Gameplay
- **Inventory Management**: 20 item limit with drop functionality (X key)
- **Environmental Hazards**: Lava now damages players (5 HP per tile)
- **Better Progression**: Cumulative XP system - track your total experience!
- **Monster Management**: Automatic despawning of distant monsters for better performance

#### 💎 Quality of Life
- **Detailed Game Over Screen**: See comprehensive final statistics
- **Cleaner Combat**: Removed hit percentage clutter from messages
- **Inventory Counter**: Always know how many items you're carrying
- **Smart Loot Drops**: Items drop on ground when inventory is full

### Updated Controls

| Key | Action |
|-----|--------|
| WASD / Arrows | Move / Attack monsters |
| I | Toggle inventory |
| E | Equip weapon |
| Tab | Cycle through items |
| Space | Use consumable |
| **X** | **Drop item** ⭐ NEW |
| P | Save game |
| Q | Main menu |

### New Mechanics

#### Inventory System
Your inventory can hold up to **20 items**. When full:
- Cannot pick up new items
- Warning message displays
- Drop items with **X** key to make space
- Dropped items appear on the ground

#### Lava Hazard
Those red `~` tiles are dangerous! Walking on lava:
- Deals **5 HP damage** per tile
- Can kill you if you're not careful
- Creates risk vs reward shortcuts
- Plan your route carefully!

#### Cumulative XP
Experience no longer resets when you level up:
- Track your total XP earned
- See true progression in Game Over screen
- Same leveling thresholds (10, 25, 47, 72...)
- More satisfying progression tracking

### Configuration

Want to tweak the new features? Edit `config.js`:

```javascript
player.maxInventorySize: 20    // Inventory limit
monsters.despawnDistance: 40   // Monster despawn distance
world.lavaDamage: 5           // Lava damage per tile
```

### Compatibility

✅ **Fully backward compatible** with existing save files
✅ All difficulty modes supported
✅ No migration needed

---

## Quick Start Guide

### New Player Tips

1. **Manage Your Inventory**
   - Keep health potions for emergencies
   - Drop weaker weapons when you find better ones
   - Don't hoard everything - 20 slots fill up fast!

2. **Beware of Lava**
   - Check your HP before crossing lava
   - Have healing items ready
   - Sometimes going around is safer

3. **Track Your Progress**
   - Press I to check inventory count
   - Watch your total XP accumulate
   - Plan your route to avoid being surrounded

### Testing the New Features

1. **Inventory Limit**: Keep fighting monsters until you have 20 items
2. **Drop Items**: Press X to drop, walk away, come back to pick up
3. **Lava Damage**: Find red ~ tiles (20+ tiles from spawn), walk on them
4. **Cumulative XP**: Level up and notice XP doesn't reset
5. **Game Over**: Die and see your detailed statistics

---

## Changelog Summary

```
[2.1] Step 1 Tweaks - 2024-12-XX
[ADDED] Inventory limit (20 items max)
[ADDED] Drop item functionality (X key)
[ADDED] Lava damage mechanic (5 HP per tile)
[ADDED] Monster despawning system (40 tiles)
[ADDED] Cumulative XP progression
[ADDED] Enhanced Game Over screen with detailed stats
[IMPROVED] Inventory display shows item count
[IMPROVED] Combat messages (removed hit percentages)
[IMPROVED] Performance (monster cleanup)
[FIXED] XP no longer resets on level up
```

See `VERSION_2.1_STEP1_TWEAKS.md` for complete details.

---

## Coming Next: Step 2 - Towns 🏘️

The next major update will add:
- Towns with NPCs
- Shops for buying/selling items
- Inns for resting and healing
- Two-pass world generation (terrain + structures)
- Quest system foundation

Stay tuned! 🎮
