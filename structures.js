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
    // Generate town layout
    const centerX = this.x;
    const centerY = this.y;
    
    // Create town square (safe zone with floor tiles)
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const tileX = centerX + dx;
        const tileY = centerY + dy;
        const distFromCenter = Math.abs(dx) + Math.abs(dy);
        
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
    
    // Place town sign at center
    this.tiles.push({
      x: centerX,
      y: centerY,
      type: 'town_sign',
      symbol: '†',
      color: Colors.BRIGHT_CYAN,
      walkable: true,
      description: `Welcome to ${this.name}`,
      interact: true,
      interactMessage: `Welcome to ${this.name}! Press S for shop, I for inn.`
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
    this.townSpacing = 100; // Distance between towns
  }

  shouldGenerateTown(x, y) {
    // Towns spawn at regular intervals on a grid
    const gridSize = this.townSpacing;
    
    // Check if this is near a town spawn point
    const nearestTownX = Math.round(x / gridSize) * gridSize;
    const nearestTownY = Math.round(y / gridSize) * gridSize;
    
    // Is this close to a town center?
    const distToTownCenter = distance(x, y, nearestTownX, nearestTownY);
    
    // Generate town if we're within range of town center
    if (distToTownCenter < 10) {
      const key = `${nearestTownX},${nearestTownY}`;
      
      // Check if town already generated
      if (!this.structures.has(key)) {
        const town = new Town(nearestTownX, nearestTownY, this.seed);
        this.structures.set(key, town);
      }
      
      return this.structures.get(key);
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
