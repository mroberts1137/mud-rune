const { Random, distance } = require('./utils');
const { GameConfig } = require('./config');
const { Colors } = require('./utils');

// Structure types
const StructureTypes = {
  TOWN: 'town',
  SHOP: 'shop',
  INN: 'inn'
};

class Structure {
  constructor(x, y, type, name) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.name = name;
    this.tiles = []; // Tiles that make up this structure
    this.entrances = []; // Entrance coordinates
    this.npcs = []; // NPCs in this structure
  }

  containsPoint(x, y) {
    return this.tiles.some(tile => tile.x === x && tile.y === y);
  }

  getEntranceAt(x, y) {
    return this.entrances.find(e => e.x === x && e.y === y);
  }
}

class Town extends Structure {
  constructor(x, y, seed) {
    const townNumber = Math.floor(distance(0, 0, x, y) / 100) + 1;
    const name = generateTownName(seed, townNumber);
    super(x, y, StructureTypes.TOWN, name);
    
    this.width = 15;
    this.height = 15;
    this.buildings = [];
    this.seed = seed;
    
    this.generate();
  }

  generate() {
    const centerX = this.x;
    const centerY = this.y;
    
    // First, create basic town layout
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const tileX = centerX + dx;
        const tileY = centerY + dy;
        
        // Skip positions where shops/inns will be
        const isShopArea = dx >= -3 && dx <= -1 && dy >= -3 && dy <= -1;
        const isInnArea = dx >= 3 && dx <= 5 && dy >= -3 && dy <= -1;
        
        if (isShopArea || isInnArea) {
          continue; // Skip these tiles, they'll be added by placeShop/placeInn
        }
        
        // Town boundary (walls)
        if (Math.abs(dx) === 7 || Math.abs(dy) === 7) {
          // Add entrances at cardinal directions
          if ((dx === 0 && Math.abs(dy) === 7) || (dy === 0 && Math.abs(dx) === 7)) {
            this.tiles.push({
              x: tileX,
              y: tileY,
              type: 'town_entrance',
              symbol: '▒',
              color: Colors.BRIGHT_YELLOW,
              walkable: true,
              description: `Entrance to ${this.name}`
            });
            this.entrances.push({ x: tileX, y: tileY });
          } else {
            this.tiles.push({
              x: tileX,
              y: tileY,
              type: 'town_wall',
              symbol: '█',
              color: Colors.GRAY,
              walkable: false,
              description: 'Town wall'
            });
          }
        } else {
          // Town interior (floor)
          this.tiles.push({
            x: tileX,
            y: tileY,
            type: 'town_floor',
            symbol: '·',
            color: Colors.BRIGHT_WHITE,
            walkable: true,
            description: `${this.name} - Town square`
          });
        }
      }
    }
    
    // Place buildings inside town
    this.placeShop(centerX - 3, centerY - 3);
    this.placeInn(centerX + 3, centerY - 3);
    
    // Override center tile with town sign
    const signIndex = this.tiles.findIndex(t => t.x === centerX && t.y === centerY);
    if (signIndex >= 0) {
      this.tiles.splice(signIndex, 1);
    }
    this.tiles.push({
      x: centerX,
      y: centerY,
      type: 'town_sign',
      symbol: '†',
      color: Colors.BRIGHT_CYAN,
      walkable: true,
      description: `Welcome to ${this.name}`,
      interact: true,
      interactMessage: `Welcome to ${this.name}! Visit the shop (S) or inn (I)!`
    });
  }

  placeShop(x, y) {
    const shop = {
      x, y,
      type: 'shop',
      tiles: []
    };
    
    // 3x3 shop
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 3; dx++) {
        const tileX = x + dx;
        const tileY = y + dy;
        
        // Shop entrance (center bottom)
        if (dx === 1 && dy === 2) {
          this.tiles.push({
            x: tileX,
            y: tileY,
            type: 'shop_entrance',
            symbol: 'S',
            color: Colors.BRIGHT_GREEN,
            walkable: true,
            description: 'Shop - Press Enter to browse',
            interact: true,
            interactType: 'shop'
          });
        } else {
          this.tiles.push({
            x: tileX,
            y: tileY,
            type: 'shop_wall',
            symbol: '▓',
            color: Colors.GREEN,
            walkable: false,
            description: 'Shop building'
          });
        }
        
        shop.tiles.push({ x: tileX, y: tileY });
      }
    }
    
    this.buildings.push(shop);
  }

  placeInn(x, y) {
    const inn = {
      x, y,
      type: 'inn',
      tiles: []
    };
    
    // 3x3 inn
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 3; dx++) {
        const tileX = x + dx;
        const tileY = y + dy;
        
        // Inn entrance (center bottom)
        if (dx === 1 && dy === 2) {
          this.tiles.push({
            x: tileX,
            y: tileY,
            type: 'inn_entrance',
            symbol: 'I',
            color: Colors.BRIGHT_MAGENTA,
            walkable: true,
            description: 'Inn - Press Enter to rest',
            interact: true,
            interactType: 'inn'
          });
        } else {
          this.tiles.push({
            x: tileX,
            y: tileY,
            type: 'inn_wall',
            symbol: '▓',
            color: Colors.MAGENTA,
            walkable: false,
            description: 'Inn building'
          });
        }
        
        inn.tiles.push({ x: tileX, y: tileY });
      }
    }
    
    this.buildings.push(inn);
  }
}

// Generate town names using seed
function generateTownName(seed, townNumber) {
  const prefixes = [
    'North', 'South', 'East', 'West', 'New', 'Old', 'Port', 'Fort',
    'Glen', 'Stone', 'River', 'Mountain', 'Silver', 'Gold', 'Iron', 'Dragon'
  ];
  
  const suffixes = [
    'haven', 'port', 'burg', 'town', 'dale', 'ford', 'wood', 'field',
    'gate', 'hold', 'watch', 'rest', 'crest', 'vale', 'brook', 'keep'
  ];
  
  // Use seed and town number to pick consistent names
  const prefixIndex = Random.seededRandomInt(seed + townNumber * 1000, 0, prefixes.length - 1);
  const suffixIndex = Random.seededRandomInt(seed + townNumber * 2000, 0, suffixes.length - 1);
  
  return prefixes[prefixIndex] + suffixes[suffixIndex];
}

// Structure generation for the map
class StructureGenerator {
  constructor(seed) {
    this.seed = seed;
    this.structures = new Map(); // key: "x,y" -> structure
    this.checkedChunks = new Set(); // Track which chunks we've checked
    this.townChunks = new Map(); // Store which chunks have towns
    
    // Get values from config
    const config = GameConfig.get();
    const structCfg = config.structures;
    this.chunkSize = structCfg.chunkSize || 100;
    this.townChancePerChunk = structCfg.townChancePerChunk || 0.4;
    this.minTownDistance = structCfg.minTownDistance || 80;
  }

  getChunkCoords(x, y) {
    // Get the chunk coordinates for a given position
    const chunkX = Math.floor(x / this.chunkSize);
    const chunkY = Math.floor(y / this.chunkSize);
    return { chunkX, chunkY, key: `${chunkX},${chunkY}` };
  }

  generateTownForChunk(chunkX, chunkY, debug = false) {
    // Check if this chunk should have a town
    const chunkKey = `${chunkX},${chunkY}`;
    
    // Already checked this chunk?
    if (this.checkedChunks.has(chunkKey)) {
      return this.townChunks.get(chunkKey) || null;
    }
    
    this.checkedChunks.add(chunkKey);
    
    // Use chunk coordinates for consistent random
    // Better hash function for chunk-based random
    let hash = Math.abs((chunkX * 73856093) ^ (chunkY * 19349663) ^ (this.seed * 83492791));
    hash = (hash >>> 0) % 2147483647; // Ensure positive 32-bit int
    const randValue = (hash % 100) / 100;
    
    if (debug) {
      console.log(`Chunk (${chunkX},${chunkY}): rand=${randValue.toFixed(3)}, chance=${this.townChancePerChunk}, spawn=${randValue < this.townChancePerChunk}`);
    }
    
    // Should this chunk have a town?
    if (randValue < this.townChancePerChunk) {
      // Generate town position within chunk
      const offsetX = Random.seededRandomInt(hash + 1, 20, 80);
      const offsetY = Random.seededRandomInt(hash + 2, 20, 80);
      
      const townX = chunkX * this.chunkSize + offsetX;
      const townY = chunkY * this.chunkSize + offsetY;
      
      // Check distance from other towns
      let tooClose = false;
      for (const [_, existingTown] of this.structures) {
        if (distance(townX, townY, existingTown.x, existingTown.y) < this.minTownDistance) {
          tooClose = true;
          break;
        }
      }
      
      if (!tooClose) {
        // Create the town
        const townKey = `${townX},${townY}`;
        const town = new Town(townX, townY, hash);
        this.structures.set(townKey, town);
        this.townChunks.set(chunkKey, { x: townX, y: townY, town });
        return { x: townX, y: townY, town };
      }
    }
    
    this.townChunks.set(chunkKey, null); // Mark as checked with no town
    return null;
  }

  shouldGenerateTown(x, y) {
    // Get the chunk this position belongs to
    const { chunkX, chunkY } = this.getChunkCoords(x, y);
    
    // Check the chunk and adjacent chunks for towns
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const checkChunkX = chunkX + dx;
        const checkChunkY = chunkY + dy;
        const chunkKey = `${checkChunkX},${checkChunkY}`;
        
        // Generate town for this chunk if not already checked
        if (!this.checkedChunks.has(chunkKey)) {
          this.generateTownForChunk(checkChunkX, checkChunkY);
        }
        
        // Check if we're near a town in this chunk
        const townInfo = this.townChunks.get(chunkKey);
        if (townInfo && townInfo.town) {
          const dist = distance(x, y, townInfo.x, townInfo.y);
          if (dist < 10) { // Within town area
            return townInfo.town;
          }
        }
      }
    }
    
    return null;
  }

  getStructureTileAt(x, y) {
    // Check all structures for a tile at this position
    for (const structure of this.structures.values()) {
      const tile = structure.tiles.find(t => t.x === x && t.y === y);
      if (tile) {
        return { structure, tile };
      }
    }
    return null;
  }

  getStructureAt(x, y) {
    for (const structure of this.structures.values()) {
      if (structure.containsPoint(x, y)) {
        return structure;
      }
    }
    return null;
  }
}

module.exports = {
  Structure,
  Town,
  StructureGenerator,
  StructureTypes
};
