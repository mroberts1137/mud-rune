const { clamp } = require('./utils');
const { GameConfig } = require('./config');

class Player {
    constructor() {
        const config = GameConfig.get();
        const playerCfg = config.player;
        
        this.x = 0;
        this.y = 0;
        this.level = playerCfg.startingLevel;
        this.hp = playerCfg.startingHp;
        this.maxHp = playerCfg.startingHp;
        this.attack = playerCfg.startingAttack;
        this.strength = playerCfg.startingStrength;
        this.defense = playerCfg.startingDefense;
        this.xp = 0;  // Total XP earned
        this.xpToNext = playerCfg.xpToNextBase;  // Total XP needed for next level
        this.xpForCurrentLevel = 0;  // Total XP that was needed for current level
        this.gold = playerCfg.startingGold;
        this.inventory = [];
        this.selectedItem = 0;
        this.equippedWeapon = null;
        
        // Starting items
        const startingSword = {
            name: "Rusty Sword",
            type: "weapon",
            attack: 2,
            strength: 2,
            description: "A weathered blade, better than nothing",
            equipped: false
        };
        this.inventory.push(startingSword);
        
        this.inventory.push({
            name: "Health Potion",
            type: "consumable",
            healing: 10,
            description: "Restores 10 HP"
        });
        
        // Equip starting sword
        this.equippedWeapon = startingSword;
        startingSword.equipped = true;
    }
    
    move(dx, dy) {
        this.x += dx;
        this.y += dy;
    }
    
    gainXp(amount) {
        this.xp += amount;
        let leveled = false;
        
        // Check if total XP reaches the total needed for next level
        while (this.xp >= this.xpToNext) {
            this.levelUp();
            leveled = true;
        }
        
        return leveled;
    }
    
    levelUp() {
        const config = GameConfig.get();
        const playerCfg = config.player;
        
        this.level++;
        
        // Calculate stat gains based on config
        const hpGainRange = playerCfg.levelUpHpGain;
        const statGainRange = playerCfg.levelUpStatGain;
        
        const hpGain = Math.floor(Math.random() * (hpGainRange[1] - hpGainRange[0] + 1)) + hpGainRange[0];
        const attackGain = Math.floor(Math.random() * (statGainRange[1] - statGainRange[0] + 1)) + statGainRange[0];
        const strengthGain = Math.floor(Math.random() * (statGainRange[1] - statGainRange[0] + 1)) + statGainRange[0];
        const defenseGain = Math.floor(Math.random() * (statGainRange[1] - statGainRange[0] + 1)) + statGainRange[0];
        
        this.maxHp += hpGain;
        this.hp += hpGain; // Heal on level up
        this.attack += attackGain;
        this.strength += strengthGain;
        this.defense += defenseGain;
        
        // Calculate XP thresholds for next level
        // Store the current threshold as the requirement for the level we just reached
        this.xpForCurrentLevel = this.xpToNext;
        
        // Calculate the incremental XP needed for the next level
        const incrementalXpForNext = Math.floor(playerCfg.xpToNextBase * Math.pow(playerCfg.xpScalingFactor, this.level - 1));
        
        // Total XP needed for next level = current threshold + incremental
        this.xpToNext = this.xpForCurrentLevel + incrementalXpForNext;
        
        return {
            hpGain,
            attackGain,
            strengthGain,
            defenseGain
        };
    }
    
    takeDamage(amount) {
        this.hp = Math.max(0, this.hp - amount);
        return this.hp <= 0;
    }
    
    heal(amount) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }
    
    addGold(amount) {
        this.gold += amount;
    }
    
    addItem(item) {
        const config = GameConfig.get();
        const maxInventory = config.player.maxInventorySize;
        
        if (this.inventory.length >= maxInventory) {
            return { success: false, reason: 'inventory_full' };
        }
        
        item.equipped = false;
        this.inventory.push(item);
        return { success: true };
    }
    
    removeItem(index) {
        if (index >= 0 && index < this.inventory.length) {
            const item = this.inventory.splice(index, 1)[0];
            
            // If we removed the equipped weapon, clear the reference
            if (item === this.equippedWeapon) {
                this.equippedWeapon = null;
            }
            
            if (this.selectedItem >= this.inventory.length && this.inventory.length > 0) {
                this.selectedItem = this.inventory.length - 1;
            } else if (this.inventory.length === 0) {
                this.selectedItem = 0;
            }
            return item;
        }
        return null;
    }
    
    dropSelectedItem() {
        if (this.inventory.length === 0) return null;
        const item = this.removeItem(this.selectedItem);
        return item;
    }
    
    cycleItem(direction = 1) {
        if (this.inventory.length === 0) return;
        
        this.selectedItem = (this.selectedItem + direction) % this.inventory.length;
        if (this.selectedItem < 0) {
            this.selectedItem = this.inventory.length - 1;
        }
    }
    
    equipSelectedItem() {
        if (this.inventory.length === 0) return null;
        
        const item = this.inventory[this.selectedItem];
        if (!item) return null;
        
        if (item.type !== 'weapon') {
            return { type: 'not_equippable', item };
        }
        
        // If already equipped, unequip
        if (item.equipped) {
            item.equipped = false;
            this.equippedWeapon = null;
            return { type: 'unequipped', item };
        }
        
        // Unequip current weapon
        if (this.equippedWeapon) {
            this.equippedWeapon.equipped = false;
        }
        
        // Equip new weapon
        item.equipped = true;
        this.equippedWeapon = item;
        return { type: 'equipped', item };
    }
    
    useSelectedItem() {
        if (this.inventory.length === 0) return null;
        
        const item = this.inventory[this.selectedItem];
        if (!item) return null;
        
        if (item.type === 'consumable') {
            if (item.healing) {
                const oldHp = this.hp;
                this.heal(item.healing);
                const actualHealing = this.hp - oldHp;
                this.removeItem(this.selectedItem);
                return { type: 'heal', amount: actualHealing, item: item.name };
            }
        }
        
        return { type: 'not_consumable', item };
    }
    
    getEquippedWeapon() {
        return this.equippedWeapon;
    }
    
    getTotalAttack() {
        const weapon = this.getEquippedWeapon();
        return this.attack + (weapon ? weapon.attack : 0);
    }
    
    getTotalStrength() {
        const weapon = this.getEquippedWeapon();
        return this.strength + (weapon ? weapon.strength : 0);
    }
    
    getCurrentLevelXp() {
        // XP earned within the current level (for progress bar)
        return this.xp - this.xpForCurrentLevel;
    }
    
    getXpNeededForCurrentLevel() {
        // Total XP needed to go from current level to next
        return this.xpToNext - this.xpForCurrentLevel;
    }
    
    getStatus() {
        return {
            level: this.level,
            hp: this.hp,
            maxHp: this.maxHp,
            xp: this.xp,  // Total XP
            xpToNext: this.xpToNext,  // Total XP needed for next level
            xpForCurrentLevel: this.xpForCurrentLevel,  // Total XP that was needed for current level
            currentLevelXp: this.getCurrentLevelXp(),  // XP within current level
            xpNeededForCurrentLevel: this.getXpNeededForCurrentLevel(),  // XP needed from current to next
            gold: this.gold,
            attack: this.getTotalAttack(),
            strength: this.getTotalStrength(),
            defense: this.defense,
            position: { x: this.x, y: this.y }
        };
    }
}

module.exports = Player;
