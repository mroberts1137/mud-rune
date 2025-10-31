# Step 1 Features - Visual Demo Guide

This guide shows how to test each new feature in MUD Rune v2.1.

---

## 🎯 Testing Checklist

### Feature 1: Enhanced Game Over Screen

**How to Test**:
1. Start a new game
2. Intentionally die (walk into strong monsters or lava repeatedly)
3. Observe the Game Over screen

**What to Look For**:
```
═══ FINAL STATS ═══

Level: 3
Total XP: 47
Gold: 25 coins
Final HP: 0/35
Attack: 8 | Strength: 6 | Defense: 5
Final Position: (15, -8)
Distance Traveled: 17 tiles from spawn
Weapon: Iron Sword
```

**Success Criteria**:
- ✅ All stats displayed
- ✅ Total XP shown (not per-level)
- ✅ Distance calculated correctly
- ✅ Weapon name shown (if equipped)

---

### Feature 2: Inventory Limit & Drop System

**How to Test**:
1. Start a new game
2. Collect items from defeated monsters
3. Check inventory count: press **I**
4. Fill inventory to 20 items
5. Try to pick up another item
6. Press **X** to drop selected item
7. Walk away and return to pick it up

**What to Look For**:
```
=== INVENTORY (20/20) ===
► Rusty Sword (Atk: +2, Str: +2) [EQUIPPED]
  Health Potion (Heals 10 HP)
  Iron Sword +2 (Atk: +4, Str: +3)
  ...
```

**Messages to See**:
- "Inventory full! Drop an item with X to pick this up."
- "Dropped Iron Sword"
- "Found: Iron Sword"

**Success Criteria**:
- ✅ Inventory shows X/20 count
- ✅ Cannot pick up 21st item
- ✅ Warning message displayed
- ✅ X key drops selected item
- ✅ Dropped items appear on ground (/ or ! symbols)
- ✅ Can pick up dropped items later

---

### Feature 3: Lava Damage

**How to Test**:
1. Start a new game
2. Walk away from spawn (distance > 20 tiles)
3. Look for red **~** symbols (lava)
4. Walk onto lava tile
5. Observe damage message and HP loss

**What to Look For**:
```
Messages:
"You walked on lava and took 5 damage!"

HP Bar:
HP: ████████████████░░░░ 80/100
```

**Combat Lava Strategy**:
- Note your current HP
- Count lava tiles between you and destination
- Calculate: Will you survive? (HP - 5 * lava_tiles > 0)
- Cross quickly or find alternate route

**Success Criteria**:
- ✅ Can walk on lava (doesn't block movement)
- ✅ Takes 5 damage per tile
- ✅ Damage message displayed
- ✅ HP bar updates
- ✅ Can die from lava damage

---

### Feature 4: Cumulative XP System

**How to Test**:
1. Start a new game (Level 1, 0/10 XP)
2. Kill a monster (gain ~3 XP)
3. Observe: "Gained 3 XP!" → Now 3/10 XP
4. Kill more monsters
5. Level up to Level 2 (threshold was 10 XP)
6. Observe: XP is now X/15 (NOT 0/15)
7. Continue playing

**XP Progression Example**:
```
Level 1: 0/10 XP
Kill goblin (+3 XP) → 3/10 XP
Kill rat (+2 XP) → 5/10 XP
Kill spider (+5 XP) → 10/10 XP → LEVEL UP!

Level 2: 10/15 XP  ← Notice: Not 0/15!
Kill goblin (+3 XP) → 13/15 XP
Kill rat (+3 XP) → 16/15 XP → LEVEL UP!

Level 3: 16/22 XP  ← Cumulative!
```

**Game Over Screen**:
```
Total XP: 47  ← All XP earned, not current level progress
```

**Success Criteria**:
- ✅ XP doesn't reset to 0 on level up
- ✅ Progress bar shows correctly
- ✅ Multiple level-ups work
- ✅ Game Over shows total XP

---

### Feature 5: Combat Display Improvements

**How to Test**:
1. Start a new game
2. Walk into a monster to attack
3. Read the combat messages

**What to Look For**:

**BEFORE (v2.0)**:
```
"You hit Goblin for 5 damage! (65% hit chance)"
"You miss Goblin! (65% hit chance)"
```

**AFTER (v2.1)**:
```
"You hit Goblin for 5 damage!"
"You miss Goblin!"
```

**Success Criteria**:
- ✅ No "(X% hit chance)" in messages
- ✅ Combat still works correctly
- ✅ Hits and misses still happen based on stats
- ✅ Cleaner, more immersive messages

---

### Feature 6: Monster Despawning

**How to Test**:
1. Start a new game
2. Walk in one direction for 30+ tiles
3. Kill some monsters, leave others alive
4. Walk 45+ tiles away
5. Return to original area
6. Observe: Old monsters are gone

**How to Observe**:
```
Scenario:
1. Fight 3 goblins at position (0, 0)
2. Run away to position (0, 45)
3. Kill monsters in new area
4. Return to position (0, 0)
5. Original goblins are despawned (distance > 40)
```

**Why This Matters**:
- Prevents monster accumulation
- Better performance
- Cleaner gameplay
- Can retreat from dangerous encounters

**Success Criteria**:
- ✅ Monsters beyond 40 tiles don't appear
- ✅ Close monsters remain
- ✅ Dead monsters removed immediately
- ✅ Can retreat by running away

---

## 🎮 Complete Test Session

**Full Playthrough Test** (15-20 minutes):

1. **Start**: New game, Normal difficulty
   - Check: Title screen, difficulty selection work

2. **Early Game** (Levels 1-2):
   - Kill 3-5 monsters
   - Collect loot (weapons, potions)
   - Check: XP accumulation, inventory count
   - Test: Equip weapon (E), cycle items (Tab)

3. **Mid Game** (Levels 3-4):
   - Fill inventory to 15+ items
   - Find lava area (walk 20+ tiles from spawn)
   - Test: Walk on lava, check damage
   - Test: Drop item (X), pick it back up

4. **Inventory Full**:
   - Fill inventory to exactly 20 items
   - Kill a monster that drops loot
   - Check: Loot drops on ground, warning message
   - Drop an item, pick up the loot

5. **Exploration**:
   - Walk 30+ tiles in one direction
   - Note monster positions
   - Walk 45 tiles away
   - Check: Old monsters despawned

6. **Combat Testing**:
   - Fight 5-10 monsters
   - Check: Clean combat messages (no percentages)
   - Check: XP accumulates properly
   - Check: Level up triggers correctly

7. **Death Test**:
   - Intentionally die (strong monster or lava)
   - Check: Game Over screen shows all stats
   - Check: Total XP, gold, distance displayed
   - Check: Weapon name shown

8. **Save/Load**:
   - Before dying, press P to save
   - Quit (Q → Q)
   - Load game (L from title)
   - Check: All progress restored
   - Check: XP, inventory, position correct

---

## 🐛 Common Issues to Check

### Inventory Issues
- ❌ Can add more than 20 items
- ❌ Dropped items disappear
- ❌ Equipped weapon still equipped after dropping
- ❌ Inventory count incorrect

### Lava Issues
- ❌ Lava blocks movement
- ❌ No damage message
- ❌ Wrong damage amount
- ❌ Damage doesn't kill player

### XP Issues
- ❌ XP resets to 0 on level up
- ❌ XP bar shows wrong values
- ❌ Multiple level-ups break progression

### Combat Issues
- ❌ Hit percentages still shown
- ❌ Combat broken/not working
- ❌ Miss messages have percentages

### Monster Issues
- ❌ Monsters don't despawn
- ❌ All monsters despawn immediately
- ❌ Dead monsters remain

### Game Over Issues
- ❌ Missing stats
- ❌ Wrong calculations
- ❌ Crashes on death

---

## 📊 Validation Checklist

Use this checklist to verify all features:

```
Step 1 Feature Validation
==========================

Enhanced Game Over Screen:
[ ] Shows level
[ ] Shows total XP
[ ] Shows gold
[ ] Shows HP (current/max)
[ ] Shows attack/strength/defense
[ ] Shows position
[ ] Shows distance traveled
[ ] Shows equipped weapon

Inventory System:
[ ] Displays count (X/20)
[ ] Limits to 20 items
[ ] Shows warning when full
[ ] X key drops item
[ ] Dropped items appear on ground
[ ] Can pick up dropped items
[ ] Equipped weapon cleared when dropped
[ ] Loot drops on ground if full

Lava Damage:
[ ] Lava tiles walkable
[ ] Takes 5 damage per tile
[ ] Damage message shown
[ ] HP updates correctly
[ ] Can die from lava

Cumulative XP:
[ ] XP doesn't reset on level up
[ ] XP bar displays correctly
[ ] Level up happens at right threshold
[ ] Multiple level-ups work
[ ] Game Over shows total XP

Combat Display:
[ ] No hit percentages in messages
[ ] Combat works correctly
[ ] Hits register properly
[ ] Misses register properly

Monster Despawning:
[ ] Monsters despawn beyond 40 tiles
[ ] Close monsters remain
[ ] Dead monsters removed
[ ] Performance is smooth

General:
[ ] Save/load works correctly
[ ] No crashes or errors
[ ] UI renders properly
[ ] Controls responsive
```

---

## 🎉 Success Metrics

**All Features Working** = All checkboxes checked above

**Production Ready** = No critical bugs + All features working

**Player Experience** = Smooth gameplay + Clear feedback + No confusion

---

**Happy Testing!** 🎮⚔️

If you find any issues, please document:
1. What you were doing
2. What you expected
3. What actually happened
4. Steps to reproduce

Report bugs in: `/tmp/inputs/mud-rune/BUGS.md`
