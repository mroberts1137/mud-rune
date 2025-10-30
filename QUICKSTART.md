# MUD Rune - Quick Start Guide

## Installation & Running

```bash
node index.js
```

## First Steps

1. **Title Screen**: Choose New Game (N) or Load Game (L)
2. **Select Difficulty**: Choose 1-4 for Easy/Normal/Hard/Nightmare
3. **Set Seed** (optional): Enter a number or press Enter for random
4. **Equip Your Sword**: Press `E` to equip your starting Rusty Sword
5. **Start Exploring**: Use WASD or arrow keys to move

## Difficulty Guide

**New Players**: Start with **Easy** difficulty
- Weaker monsters, more rewards
- 20% stronger starting stats
- More forgiving gameplay

**Experienced Players**: Try **Hard** or **Nightmare**
- Stronger monsters, fewer rewards
- Real challenge for roguelike veterans

## Essential Controls

```
WASD/Arrows  - Move & Attack (walk into enemies)
E            - Equip/unequip selected weapon
I            - Show/hide inventory
Tab          - Select next item in inventory
Space        - Use consumable (potions)
P            - Save game (Persist)
Q            - Return to main menu
```

## Combat Basics

1. **Equip a weapon** using the E key
2. **Walk into a monster** to attack it
3. Combat is automatic - you attack, then the monster attacks back
4. **Defeat monsters** to gain XP and loot
5. **Level up** to increase your stats

## Understanding Stats

- **HP**: Your health - don't let it reach 0!
- **Attack**: Higher = better chance to hit enemies
- **Strength**: Your maximum damage per hit
- **Defense**: Higher = enemies miss more often
- **Level**: Increases all stats when you level up
- **XP**: Experience points - kill monsters to gain
- **Gold**: Currency from defeating monsters (for future shops)

## Inventory Management

- Press `I` to open inventory
- Use `Tab` to select items
- Press `E` to equip weapons (shown as [EQUIPPED])
- Press `Space` to use consumables like health potions
- Weapons give bonus Attack and Strength
- You start with a Rusty Sword and one Health Potion

## Survival Tips

### Early Game (Level 1-3)
- Stay close to the origin (0,0)
- Fight Rats and Goblins
- Save health potions for emergencies
- Equip better weapons when you find them

### Mid Game (Level 4-7)
- Explore further from origin
- Look for weapon upgrades from defeated enemies
- Save frequently (S key)
- Watch your HP carefully in fights

### Late Game (Level 8+)
- Venture far from origin for Dragons and Demons
- Keep your best weapon equipped
- Stock up on health potions from loot
- High-level monsters give great XP and loot

## The Map

```
@   = You (the player)
    = Open floor (walkable)
#   = Wall (impassable)
~   = Lava (impassable)
≈   = Water (impassable)

Monsters (by color and symbol):
r (gray)    = Rat
g (green)   = Goblin
O (red)     = Orc
s (magenta) = Spider
T (yellow)  = Troll
W (cyan)    = Wraith
D (red)     = Dragon
& (magenta) = Demon
```

## Turn-Based System

**Important**: This is a true turn-based game!

- Monsters ONLY move when you take an action
- Take your time to think about each move
- Moving, attacking, and using items all count as actions
- Plan your approach to groups of monsters
- You can step away and think without pressure

## Common Mistakes

❌ **Forgetting to equip weapons** - You can't attack without an equipped weapon!
❌ **Going too far too fast** - Monster level scales with distance
❌ **Not saving** - Save often with the S key!
❌ **Wasting health potions** - Use them only when needed (below 50% HP)
❌ **Fighting without checking stats** - Press I to see your equipped weapon

## Save Files

- Your game auto-saves to `mudrune_save.json`
- You can have one save file at a time
- Saves include: position, stats, inventory, monsters, and seed
- Load from the title screen with L

## Seeds

- Seeds determine dungeon layout and generation
- Use the same seed to replay the same world
- Seeds are numbers (e.g., 12345, 999999)
- Random seed if you press Enter without typing

## Quick Combat Math

**Hit Chance** = 50% + (Your Attack - Enemy Defense) × 5%
- Minimum 10%, Maximum 90%
- Example: If you have 8 Attack vs 3 Defense = 75% hit chance

**Damage** = Random number from 1 to Your Strength
- Example: Strength 5 = 1-5 damage per hit

## Achievement Goals

- [ ] Reach level 5
- [ ] Reach level 10
- [ ] Defeat a Dragon
- [ ] Defeat a Demon
- [ ] Travel 50 tiles from origin
- [ ] Travel 100 tiles from origin
- [ ] Collect 5 different weapons
- [ ] Survive to level 15

## Need Help?

- Check README.md for detailed information
- Check FEATURES.md for complete feature list
- Press I in-game to see controls
- Monsters have descriptions when you see them

**Good luck, adventurer! May your blade stay sharp and your potions plentiful!**
