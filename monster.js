const { Random, distance } = require('./utils');
const { GameConfig } = require('./config');

class Monster {
    constructor(x, y, playerLevel, distanceFromOrigin) {
        this.x = x;
        this.y = y;
        this.originalX = x;
        this.originalY = y;
        
        // Generate monster type and stats based on distance and level
        this.generateMonster(playerLevel, distanceFromOrigin, x, y);
        this.lastMoveTime = 0;
    }
    
    generateMonster(playerLevel, distanceFromOrigin, x, y) {
        const config = GameConfig.get();
        const monsterCfg = config.monsters;
        
        // Base level scaling with distance from origin
        const baseLevel = Math.max(1, Math.floor(distanceFromOrigin / monsterCfg.levelScalingDistance) + 
                                   Random.range(-monsterCfg.levelVariance, monsterCfg.levelVariance, x, y));
        this.level = Math.max(1, Math.min(baseLevel, playerLevel + monsterCfg.maxLevelAbovePlayer));
        
        // Monster types based on level and location
        const monsterTypes = this.getMonsterTypes(this.level, x, y);
        const typeIndex = Random.range(0, monsterTypes.length - 1, x, y, 1);
        const monsterData = monsterTypes[typeIndex];
        
        this.name = monsterData.name;
        this.symbol = monsterData.symbol;
        this.color = monsterData.color;
        
        // Base stats using config
        const levelMultiplier = this.level;
        this.maxHp = monsterData.baseHp + (levelMultiplier - 1) * monsterCfg.hpPerLevel + Random.range(0, levelMultiplier, x, y, 2);
        this.hp = this.maxHp;
        this.attack = monsterData.baseAttack + Math.floor((levelMultiplier - 1) * monsterCfg.attackPerLevel) + Random.range(0, 1, x, y, 3);
        this.strength = monsterData.baseStrength + Math.floor((levelMultiplier - 1) * monsterCfg.strengthPerLevel) + Random.range(0, 1, x, y, 4);
        this.defense = monsterData.baseDefense + Math.floor((levelMultiplier - 1) * monsterCfg.defensePerLevel) + Random.range(0, 1, x, y, 5);
        
        this.xpReward = Math.floor(this.level * monsterCfg.xpRewardBase) + Random.range(0, this.level, x, y, 6);
        this.aggressive = monsterData.aggressive;
        this.moveRange = monsterData.moveRange;
        this.description = monsterData.description;
    }
    
    getMonsterTypes(level, x, y) {
        const allTypes = [
            // Level 1-2 monsters
            {
                name: "Rat",
                symbol: "r",
                color: "\x1b[90m", // Gray
                baseHp: 5,
                baseAttack: 2,
                baseStrength: 1,
                baseDefense: 1,
                aggressive: false,
                moveRange: 2,
                description: "A mangy rat scurrying in the darkness"
            },
            {
                name: "Goblin",
                symbol: "g",
                color: "\x1b[32m", // Green
                baseHp: 8,
                baseAttack: 3,
                baseStrength: 2,
                baseDefense: 2,
                aggressive: true,
                moveRange: 3,
                description: "A small but vicious goblin warrior"
            },
            // Level 3-5 monsters
            {
                name: "Orc",
                symbol: "O",
                color: "\x1b[91m", // Bright Red
                baseHp: 12,
                baseAttack: 4,
                baseStrength: 4,
                baseDefense: 3,
                aggressive: true,
                moveRange: 2,
                description: "A brutish orc wielding crude weapons"
            },
            {
                name: "Spider",
                symbol: "s",
                color: "\x1b[35m", // Magenta
                baseHp: 6,
                baseAttack: 5,
                baseStrength: 2,
                baseDefense: 4,
                aggressive: false,
                moveRange: 4,
                description: "A venomous spider lurking in the shadows"
            },
            // Level 6-10 monsters
            {
                name: "Troll",
                symbol: "T",
                color: "\x1b[33m", // Yellow
                baseHp: 20,
                baseAttack: 3,
                baseStrength: 6,
                baseDefense: 4,
                aggressive: true,
                moveRange: 1,
                description: "A massive troll with regenerative abilities"
            },
            {
                name: "Wraith",
                symbol: "W",
                color: "\x1b[96m", // Bright Cyan
                baseHp: 10,
                baseAttack: 6,
                baseStrength: 4,
                baseDefense: 6,
                aggressive: true,
                moveRange: 5,
                description: "An ethereal undead spirit"
            },
            // High level monsters
            {
                name: "Dragon",
                symbol: "D",
                color: "\x1b[31m", // Red
                baseHp: 35,
                baseAttack: 7,
                baseStrength: 8,
                baseDefense: 6,
                aggressive: true,
                moveRange: 3,
                description: "An ancient dragon, master of fire and fury"
            },
            {
                name: "Demon",
                symbol: "&",
                color: "\x1b[95m", // Bright Magenta
                baseHp: 25,
                baseAttack: 8,
                baseStrength: 7,
                baseDefense: 7,
                aggressive: true,
                moveRange: 4,
                description: "A creature from the depths of hell"
            }
        ];
        
        // Filter monsters by appropriate level
        return allTypes.filter(monster => {
            if (level <= 2) return ['Rat', 'Goblin'].includes(monster.name);
            if (level <= 5) return ['Rat', 'Goblin', 'Orc', 'Spider'].includes(monster.name);
            if (level <= 10) return ['Goblin', 'Orc', 'Spider', 'Troll', 'Wraith'].includes(monster.name);
            return true; // High level areas can have any monster
        });
    }
    
    takeDamage(amount) {
        this.hp = Math.max(0, this.hp - amount);
        return this.hp <= 0;
    }
    
    canMove(targetX, targetY, gameMap, player) {
        // Check if target position is valid
        if (!gameMap.isWalkable(targetX, targetY)) return false;
        
        // Check if player is at target position
        if (player && player.x === targetX && player.y === targetY) return false;
        
        // Check if there's another monster at target position
        return !gameMap.getMonsterAt(targetX, targetY);
    }
    
    update(player, gameMap) {
        if (this.hp <= 0) return;
        
        const distToPlayer = distance(this.x, this.y, player.x, player.y);
        const distToOrigin = distance(this.x, this.y, this.originalX, this.originalY);
        
        // Movement AI using config
        const config = GameConfig.get();
        const monsterCfg = config.monsters;
        
        if (this.aggressive && distToPlayer <= monsterCfg.aggressiveRange) {
            // Move towards player (but not onto them)
            this.moveTowards(player.x, player.y, gameMap, player);
        } else if (!this.aggressive && distToPlayer <= monsterCfg.fleeRange) {
            // Move away from player
            this.moveAway(player.x, player.y, gameMap, player);
        } else if (distToOrigin > monsterCfg.wanderRange) {
            // Return to spawn area
            this.moveTowards(this.originalX, this.originalY, gameMap, player);
        } else {
            // Random wandering near spawn point
            this.wander(gameMap, player);
        }
    }
    
    moveTowards(targetX, targetY, gameMap, player) {
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        
        // If already adjacent to target, don't move closer
        if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
            return; // Already in attack range
        }
        
        // Calculate primary and secondary movement directions
        let primaryX = 0, primaryY = 0;
        let secondaryX = 0, secondaryY = 0;
        
        if (Math.abs(dx) > Math.abs(dy)) {
            primaryX = dx > 0 ? 1 : -1;
            if (dy !== 0) secondaryY = dy > 0 ? 1 : -1;
        } else {
            primaryY = dy > 0 ? 1 : -1;
            if (dx !== 0) secondaryX = dx > 0 ? 1 : -1;
        }
        
        // Try primary direction
        if (this.canMove(this.x + primaryX, this.y + primaryY, gameMap, player)) {
            this.x += primaryX;
            this.y += primaryY;
            return;
        }
        
        // Try moving along primary axis only
        if (primaryX !== 0 && this.canMove(this.x + primaryX, this.y, gameMap, player)) {
            this.x += primaryX;
            return;
        }
        
        if (primaryY !== 0 && this.canMove(this.x, this.y + primaryY, gameMap, player)) {
            this.y += primaryY;
            return;
        }
        
        // Try secondary direction
        if (secondaryX !== 0 && this.canMove(this.x + secondaryX, this.y, gameMap, player)) {
            this.x += secondaryX;
            return;
        }
        
        if (secondaryY !== 0 && this.canMove(this.x, this.y + secondaryY, gameMap, player)) {
            this.y += secondaryY;
            return;
        }
    }
    
    moveAway(targetX, targetY, gameMap, player) {
        const dx = this.x - targetX;
        const dy = this.y - targetY;
        
        let moveX = 0, moveY = 0;
        
        if (Math.abs(dx) > Math.abs(dy)) {
            moveX = dx > 0 ? 1 : -1;
        } else if (dy !== 0) {
            moveY = dy > 0 ? 1 : -1;
        }
        
        if (this.canMove(this.x + moveX, this.y + moveY, gameMap, player)) {
            this.x += moveX;
            this.y += moveY;
        }
    }
    
    wander(gameMap, player) {
        const moves = [
            { x: 0, y: 0 },  // Stay still (higher probability)
            { x: 1, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: -1 }
        ];
        
        const moveIndex = Random.range(0, moves.length - 1, this.x + Date.now(), this.y);
        const move = moves[moveIndex];
        
        if (this.canMove(this.x + move.x, this.y + move.y, gameMap, player)) {
            this.x += move.x;
            this.y += move.y;
        }
    }
    
    getDisplayInfo() {
        return {
            symbol: this.symbol,
            color: this.color,
            name: this.name,
            level: this.level,
            hp: this.hp,
            maxHp: this.maxHp,
            description: this.description
        };
    }
}

module.exports = Monster;
