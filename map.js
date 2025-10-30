const { Random, distance } = require('./utils');
const Monster = require('./monster');
const { GameConfig } = require('./config');

class GameMap {
    constructor() {
        this.tiles = new Map(); // Store only non-default tiles
        this.monsters = [];
        this.items = [];
        this.lastMonsterSpawn = Date.now();
    }
    
    getTile(x, y) {
        const key = `${x},${y}`;
        if (this.tiles.has(key)) {
            return this.tiles.get(key);
        }
        
        // Generate tile procedurally
        return this.generateTile(x, y);
    }
    
    generateTile(x, y) {
        const key = `${x},${y}`;
        
        // Use distance from origin to influence generation
        const distFromOrigin = distance(0, 0, x, y);
        
        // Generate terrain type
        let tile = {
            x, y,
            type: 'floor',
            symbol: ' ',
            color: '\x1b[37m', // White
            walkable: true,
            description: 'Stone floor'
        };
        
        const config = GameConfig.get();
        const worldCfg = config.world;
        
        // Wall generation using noise-like function
        const wallNoise = this.getNoiseValue(x, y, worldCfg.wallNoise.scale);
        const corridorNoise = this.getNoiseValue(x, y, worldCfg.wallNoise.corridorScale);
        
        // Create wall patterns
        if (wallNoise > worldCfg.wallNoise.threshold && corridorNoise < worldCfg.wallNoise.corridorThreshold) {
            tile = {
                x, y,
                type: 'wall',
                symbol: '#',
                color: '\x1b[90m', // Gray
                walkable: false,
                description: 'Rough stone wall'
            };
        }
        
        // Special terrain based on distance
        if (distFromOrigin > worldCfg.lavaMinDistance) {
            if (Random.chance(worldCfg.lavaChance, x, y, 1)) {
                tile = {
                    x, y,
                    type: 'lava',
                    symbol: '~',
                    color: '\x1b[91m', // Bright Red
                    walkable: false,
                    description: 'Bubbling lava'
                };
            }
        }
        
        if (distFromOrigin > worldCfg.waterMinDistance) {
            if (Random.chance(worldCfg.waterChance, x, y, 2)) {
                tile = {
                    x, y,
                    type: 'water',
                    symbol: '≈',
                    color: '\x1b[94m', // Bright Blue
                    walkable: false,
                    description: 'Deep water'
                };
            }
        }
        
        // Treasure and special items - DISABLED FOR NOW
        // Will be replaced with shop system later
        // if (tile.walkable && Random.chance(0.008, x, y, 3)) {
        //     this.generateTreasure(x, y);
        // }
        
        // Cache the generated tile
        this.tiles.set(key, tile);
        return tile;
    }
    
    getNoiseValue(x, y, scale) {
        // Simple noise function for terrain generation
        const scaledX = x * scale;
        const scaledY = y * scale;
        
        return (Math.sin(scaledX * 0.1) + 
                Math.sin(scaledY * 0.1) + 
                Math.sin((scaledX + scaledY) * 0.05) +
                Random.seededRandom(Math.floor(scaledX), Math.floor(scaledY))) / 4;
    }
    
    generateTreasure(x, y) {
        const distFromOrigin = distance(0, 0, x, y);
        const treasureLevel = Math.floor(distFromOrigin / 10) + 1;
        
        const treasureTypes = [
            // Common items
            {
                name: "Health Potion",
                type: "consumable",
                healing: 10 + treasureLevel * 2,
                rarity: 0.4,
                symbol: "!",
                color: "\x1b[91m"
            },
            {
                name: "Mana Potion",
                type: "consumable", 
                healing: 5 + treasureLevel,
                rarity: 0.3,
                symbol: "!",
                color: "\x1b[94m"
            },
            // Weapons
            {
                name: `Iron Sword +${treasureLevel}`,
                type: "weapon",
                attack: 2 + treasureLevel,
                strength: 2 + Math.floor(treasureLevel / 2),
                rarity: 0.2,
                symbol: "/",
                color: "\x1b[37m"
            },
            {
                name: `Steel Dagger +${treasureLevel}`,
                type: "weapon",
                attack: 3 + treasureLevel,
                strength: 1 + treasureLevel,
                rarity: 0.2,
                symbol: "/",
                color: "\x1b[96m"
            },
            // Rare items
            {
                name: `Magic Sword +${treasureLevel + 1}`,
                type: "weapon",
                attack: 4 + treasureLevel,
                strength: 3 + treasureLevel,
                rarity: 0.05,
                symbol: "/",
                color: "\x1b[95m"
            }
        ];
        
        // Select treasure based on rarity
        const rand = Random.seededRandom(x, y, 100);
        let cumulativeRarity = 0;
        
        for (const treasure of treasureTypes) {
            cumulativeRarity += treasure.rarity;
            if (rand <= cumulativeRarity) {
                this.items.push({
                    x, y,
                    item: {
                        name: treasure.name,
                        type: treasure.type,
                        attack: treasure.attack || 0,
                        strength: treasure.strength || 0,
                        healing: treasure.healing || 0,
                        description: `Found treasure: ${treasure.name}`
                    },
                    symbol: treasure.symbol,
                    color: treasure.color
                });
                break;
            }
        }
    }
    
    isWalkable(x, y) {
        const tile = this.getTile(x, y);
        return tile.walkable;
    }
    
    getMonsterAt(x, y) {
        return this.monsters.find(monster => monster.x === x && monster.y === y && monster.hp > 0);
    }
    
    getItemAt(x, y) {
        return this.items.find(item => item.x === x && item.y === y);
    }
    
    removeItem(x, y) {
        const index = this.items.findIndex(item => item.x === x && item.y === y);
        if (index !== -1) {
            return this.items.splice(index, 1)[0];
        }
        return null;
    }
    
    spawnMonster(playerX, playerY, playerLevel) {
        const config = GameConfig.get();
        const monsterCfg = config.monsters;
        
        // Don't spawn too frequently
        const now = Date.now();
        if (now - this.lastMonsterSpawn < monsterCfg.spawnInterval) return false;
        
        // Limit total monsters
        const aliveMonsters = this.monsters.filter(m => m.hp > 0);
        if (aliveMonsters.length >= monsterCfg.maxAlive) return false;
        
        // Try to spawn monster away from player but not too far
        for (let attempts = 0; attempts < 10; attempts++) {
            const angle = Random.seededRandom(playerX + attempts, playerY, now) * 2 * Math.PI;
            const distance = Random.range(monsterCfg.spawnDistance[0], monsterCfg.spawnDistance[1], playerX, playerY, attempts);
            
            const x = Math.round(playerX + Math.cos(angle) * distance);
            const y = Math.round(playerY + Math.sin(angle) * distance);
            
            if (this.isWalkable(x, y) && !this.getMonsterAt(x, y)) {
                const distFromOrigin = distance(0, 0, x, y);
                const monster = new Monster(x, y, playerLevel, distFromOrigin);
                this.monsters.push(monster);
                this.lastMonsterSpawn = now;
                return true;
            }
        }
        
        return false;
    }
    
    updateMonsters(player) {
        // Remove dead monsters
        this.monsters = this.monsters.filter(monster => monster.hp > 0);
        
        // Update alive monsters
        for (const monster of this.monsters) {
            monster.update(player, this);
        }
        
        // Occasionally spawn new monsters
        const config = GameConfig.get();
        if (Random.chance(config.monsters.spawnChance, player.x, player.y, Date.now())) {
            this.spawnMonster(player.x, player.y, player.level);
        }
    }
    
    getViewport(centerX, centerY, width, height) {
        const viewport = [];
        const halfWidth = Math.floor(width / 2);
        const halfHeight = Math.floor(height / 2);
        
        for (let y = centerY - halfHeight; y < centerY + halfHeight; y++) {
            const row = [];
            for (let x = centerX - halfWidth; x < centerX + halfWidth; x++) {
                const tile = this.getTile(x, y);
                const monster = this.getMonsterAt(x, y);
                const item = this.getItemAt(x, y);
                
                row.push({
                    tile,
                    monster,
                    item,
                    isPlayer: x === centerX && y === centerY
                });
            }
            viewport.push(row);
        }
        
        return viewport;
    }
}

module.exports = GameMap;
