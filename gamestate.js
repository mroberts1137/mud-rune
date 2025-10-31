const fs = require('fs');
const path = require('path');
const { GameConfig } = require('./config');

class GameState {
    static SAVE_FILE = path.join(process.cwd(), 'mudrune_save.json');
    
    static save(player, map, seed) {
        const saveData = {
            version: '1.2',
            seed: seed,
            difficulty: GameConfig.getCurrentDifficulty(),
            timestamp: Date.now(),
            player: {
                x: player.x,
                y: player.y,
                level: player.level,
                hp: player.hp,
                maxHp: player.maxHp,
                attack: player.attack,
                strength: player.strength,
                defense: player.defense,
                xp: player.xp,
                xpToNext: player.xpToNext,
                xpForCurrentLevel: player.xpForCurrentLevel,
                gold: player.gold,
                inventory: player.inventory,
                selectedItem: player.selectedItem,
                equippedWeapon: player.equippedWeapon
            },
            monsters: map.monsters.map(m => ({
                x: m.x,
                y: m.y,
                originalX: m.originalX,
                originalY: m.originalY,
                name: m.name,
                symbol: m.symbol,
                color: m.color,
                level: m.level,
                hp: m.hp,
                maxHp: m.maxHp,
                attack: m.attack,
                strength: m.strength,
                defense: m.defense,
                xpReward: m.xpReward,
                aggressive: m.aggressive,
                moveRange: m.moveRange,
                description: m.description
            })),
            items: map.items
        };
        
        try {
            fs.writeFileSync(this.SAVE_FILE, JSON.stringify(saveData, null, 2));
            return true;
        } catch (error) {
            console.error('Failed to save game:', error);
            return false;
        }
    }
    
    static load() {
        try {
            if (!fs.existsSync(this.SAVE_FILE)) {
                return null;
            }
            
            const data = fs.readFileSync(this.SAVE_FILE, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Failed to load game:', error);
            return null;
        }
    }
    
    static hasSaveFile() {
        return fs.existsSync(this.SAVE_FILE);
    }
    
    static delete() {
        try {
            if (fs.existsSync(this.SAVE_FILE)) {
                fs.unlinkSync(this.SAVE_FILE);
            }
            return true;
        } catch (error) {
            console.error('Failed to delete save file:', error);
            return false;
        }
    }
}

module.exports = GameState;
