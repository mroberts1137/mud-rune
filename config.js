// MUD Rune - Game Configuration System

const CONFIG = {
  // Difficulty presets
  difficulties: {
    easy: {
      name: 'Easy',
      description: 'For new adventurers - more forgiving gameplay',
      multipliers: {
        monsterLevel: 0.7, // Monsters 30% weaker
        monsterSpawn: 0.6, // 40% fewer monsters
        xpReward: 1.3, // 30% more XP
        goldReward: 1.5, // 50% more gold
        playerStats: 1.2, // 20% stronger starting stats
        lootDrop: 1.4 // 40% better loot drop rates
      }
    },
    normal: {
      name: 'Normal',
      description: 'Balanced experience for most players',
      multipliers: {
        monsterLevel: 1.0, // Standard difficulty
        monsterSpawn: 1.0, // Standard spawn rates
        xpReward: 1.0, // Standard XP
        goldReward: 1.0, // Standard gold
        playerStats: 1.0, // Standard starting stats
        lootDrop: 1.0 // Standard loot drops
      }
    },
    hard: {
      name: 'Hard',
      description: 'Challenging gameplay for experienced players',
      multipliers: {
        monsterLevel: 1.3, // Monsters 30% stronger
        monsterSpawn: 1.4, // 40% more monsters
        xpReward: 0.8, // 20% less XP (slower progression)
        goldReward: 0.7, // 30% less gold
        playerStats: 0.9, // 10% weaker starting stats
        lootDrop: 0.8 // 20% worse loot drop rates
      }
    },
    nightmare: {
      name: 'Nightmare',
      description: 'Brutal difficulty for masochists only',
      multipliers: {
        monsterLevel: 1.6, // Monsters 60% stronger
        monsterSpawn: 1.8, // 80% more monsters
        xpReward: 0.6, // 40% less XP
        goldReward: 0.5, // 50% less gold
        playerStats: 0.8, // 20% weaker starting stats
        lootDrop: 0.6 // 40% worse loot drops
      }
    }
  },

  // Base game parameters (modified by difficulty)
  base: {
    // Player starting stats
    player: {
      startingLevel: 1,
      startingHp: 20,
      startingAttack: 5,
      startingStrength: 3,
      startingDefense: 3,
      startingGold: 0,
      xpToNextBase: 10, // Base XP needed for level 2
      xpScalingFactor: 1.5, // XP requirement multiplier per level
      levelUpHpGain: [3, 7], // Random HP gain range per level
      levelUpStatGain: [1, 2], // Random stat gain range per level
      maxInventorySize: 20 // Maximum number of items in inventory
    },

    // Monster parameters
    monsters: {
      levelScalingDistance: 20, // Tiles before monster level increases
      levelVariance: 2, // +/- random level variance
      maxLevelAbovePlayer: 20, // Max monster level vs player level
      maxAlive: 10, // Maximum monsters alive at once
      spawnInterval: 1000, // Minimum milliseconds between spawns
      spawnChance: 0.45, // Chance per turn to attempt spawn
      spawnDistance: [8, 15], // Min/max distance from player to spawn

      // AI behavior parameters
      aggressiveRange: 8, // Distance at which aggressive monsters pursue
      fleeRange: 2, // Distance at which passive monsters flee
      wanderRange: 4, // Maximum wander distance from spawn point

      // Stats scaling per level
      hpPerLevel: 3, // HP increase per monster level
      attackPerLevel: 0.8, // Attack increase per monster level
      strengthPerLevel: 0.7, // Strength increase per monster level
      defensePerLevel: 0.6, // Defense increase per monster level
      xpRewardBase: 1.5, // Base XP = level * this factor
      goldRewardBase: 2, // Base gold = level * this factor
      despawnDistance: 40 // Despawn monsters beyond this distance from player
    },

    // World generation
    world: {
      // Terrain noise parameters
      wallNoise: {
        scale: 0.1,
        threshold: 0.6,
        corridorScale: 0.05,
        corridorThreshold: 0.7
      },

      // Special terrain spawn rates
      lavaChance: 0.05, // Chance for lava tiles (far areas)
      lavaMinDistance: 20, // Minimum distance for lava
      lavaDamage: 5, // Damage taken when walking on lava
      waterChance: 0.02, // Chance for water tiles
      waterMinDistance: 10, // Minimum distance for water

      // Treasure parameters (currently disabled)
      treasureChance: 0.008, // Chance for treasure per tile
      treasureMinDistance: 5, // Minimum distance for treasure
      
      viewDistance: 10, // How far player can see
      
      // Height map terrain generation
      terrain: {
        scale: 0.1, // Noise scale (higher = more detail)
        octaves: 4, // Number of noise layers
        persistence: 0.5, // Amplitude decrease per octave
        lacunarity: 2.0, // Frequency increase per octave
        redistribution: 0.7, // Power curve for land/water balance
        
        // Terrain type thresholds
        thresholds: {
          deepWater: 0.25,     // 0.00 - 0.25
          shallowWater: 0.33,  // 0.25 - 0.33
          beach: 0.40,         // 0.33 - 0.40
          plains: 0.48,        // 0.40 - 0.48
          forest: 0.55,        // 0.48 - 0.55
          hills: 0.62,         // 0.55 - 0.62
          mountains: 0.68,     // 0.62 - 0.68  (lowered from 0.70)
          peaks: 0.76          // 0.68 - 0.76  (lowered from 0.78)
        },
        
        // Temperature system
        temperature: {
          scale: 0.03,
          octaves: 2,
          noiseWeight: 0.9,     // 90% noise-based
          latitudeWeight: 0.1,  // 10% latitude-based
          hotThreshold: 0.6     // Above this = hot biomes
        },
        
        // Spawn protection
        spawnProtectionRadius: 15,
        spawnMinHeight: 0.42,
        spawnMaxHeight: 0.65
      }
    },

    // Combat system
    combat: {
      baseHitChance: 0.5, // Base hit chance (50%)
      hitChancePerStat: 0.05, // Hit chance modifier per attack/defense point
      minHitChance: 0.1, // Minimum hit chance (10%)
      maxHitChance: 0.9, // Maximum hit chance (90%)

      // Loot drop chances
      lootDropChance: 0.3, // Base chance for monster to drop loot
      lootChancePerLevel: 0.05 // Additional chance per monster level
    },

    // UI and display
    ui: {
      viewportWidth: 25, // Map viewport width
      viewportHeight: 15, // Map viewport height
      leftColumnWidth: 60, // Left column width for alignment
      maxMessages: 5, // Maximum messages in log

      // Progress bars
      hpBarLength: 20, // HP bar length in characters
      xpBarLength: 20 // XP bar length in characters
    },

    // Town and structure parameters
    structures: {
      chunkSize: 50, // Size of chunks for town generation
      townChancePerChunk: 0.5, // 40% chance for a town per chunk
      minTownDistance: 50, // Minimum distance between towns
      innCost: 10, // Gold cost to rest at inn

      // Shop prices
      shopMarkup: 2.0, // Sell price = base * markup
      shopSellback: 0.5, // Buy price = sell price * sellback

      // Shop inventory
      shopItems: [
        { name: 'Health Potion', type: 'consumable', healing: 10, price: 10 },
        {
          name: 'Greater Health Potion',
          type: 'consumable',
          healing: 25,
          price: 30
        },
        {
          name: 'Iron Sword',
          type: 'weapon',
          attack: 3,
          strength: 3,
          price: 25
        },
        {
          name: 'Steel Sword',
          type: 'weapon',
          attack: 5,
          strength: 5,
          price: 50
        },
        {
          name: 'Silver Blade',
          type: 'weapon',
          attack: 8,
          strength: 8,
          price: 100
        }
      ]
    }
  },

  // Current game configuration (set by difficulty)
  current: {}
};

// Configuration manager
class GameConfig {
  static initialize(difficulty = 'normal') {
    if (!CONFIG.difficulties[difficulty]) {
      console.warn(
        `Unknown difficulty '${difficulty}', defaulting to 'normal'`
      );
      difficulty = 'normal';
    }

    const baseCfg = CONFIG.base;
    const diffCfg = CONFIG.difficulties[difficulty];
    CONFIG.current = this.applyDifficulty(baseCfg, diffCfg);
    CONFIG.current.difficulty = difficulty;
    CONFIG.current.difficultyData = diffCfg;

    return CONFIG.current;
  }

  static applyDifficulty(base, difficulty) {
    const result = JSON.parse(JSON.stringify(base)); // Deep clone
    const multipliers = difficulty.multipliers;

    // Apply multipliers to various stats
    if (multipliers.playerStats !== 1.0) {
      const p = result.player;
      p.startingHp = Math.floor(p.startingHp * multipliers.playerStats);
      p.startingAttack = Math.floor(p.startingAttack * multipliers.playerStats);
      p.startingStrength = Math.floor(
        p.startingStrength * multipliers.playerStats
      );
      p.startingDefense = Math.floor(
        p.startingDefense * multipliers.playerStats
      );
    }

    if (multipliers.monsterLevel !== 1.0) {
      const m = result.monsters;
      m.levelScalingDistance = Math.floor(
        m.levelScalingDistance / multipliers.monsterLevel
      );
      m.hpPerLevel = Math.floor(m.hpPerLevel * multipliers.monsterLevel);
      m.attackPerLevel *= multipliers.monsterLevel;
      m.strengthPerLevel *= multipliers.monsterLevel;
      m.defensePerLevel *= multipliers.monsterLevel;
    }

    if (multipliers.monsterSpawn !== 1.0) {
      const m = result.monsters;
      m.maxAlive = Math.floor(m.maxAlive * multipliers.monsterSpawn);
      m.spawnChance *= multipliers.monsterSpawn;
      m.spawnInterval = Math.floor(m.spawnInterval / multipliers.monsterSpawn);
    }

    if (multipliers.xpReward !== 1.0) {
      result.monsters.xpRewardBase *= multipliers.xpReward;
    }

    if (multipliers.goldReward !== 1.0) {
      result.monsters.goldRewardBase *= multipliers.goldReward;
    }

    if (multipliers.lootDrop !== 1.0) {
      const c = result.combat;
      c.lootDropChance *= multipliers.lootDrop;
      c.lootChancePerLevel *= multipliers.lootDrop;
    }

    return result;
  }

  static get() {
    return CONFIG.current;
  }

  static getDifficulties() {
    return CONFIG.difficulties;
  }

  static getCurrentDifficulty() {
    return CONFIG.current.difficulty || 'normal';
  }

  static getDifficultyInfo(difficulty) {
    return CONFIG.difficulties[difficulty];
  }
}

module.exports = { CONFIG, GameConfig };
