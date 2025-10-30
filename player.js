const { clamp } = require('./utils');

class Player {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.level = 1;
        this.hp = 20;
        this.maxHp = 20;
        this.attack = 5;
        this.strength = 3;
        this.defense = 3;
        this.xp = 0;
        this.xpToNext = 10;
        this.gold = 0;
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
        
        while (this.xp >= this.xpToNext) {
            this.xp -= this.xpToNext;
            this.levelUp();
            leveled = true;
        }
        
        return leveled;
    }
    
    levelUp() {
        this.level++;
        const hpGain = Math.floor(Math.random() * 5) + 3;
        const attackGain = Math.floor(Math.random() * 2) + 1;
        const strengthGain = Math.floor(Math.random() * 2) + 1;
        const defenseGain = Math.floor(Math.random() * 2) + 1;
        
        this.maxHp += hpGain;
        this.hp += hpGain; // Heal on level up
        this.attack += attackGain;
        this.strength += strengthGain;
        this.defense += defenseGain;
        
        this.xpToNext = Math.floor(this.xpToNext * 1.5);
        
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
        item.equipped = false;
        this.inventory.push(item);
    }
    
    removeItem(index) {
        if (index >= 0 && index < this.inventory.length) {
            const item = this.inventory.splice(index, 1)[0];
            if (this.selectedItem >= this.inventory.length && this.inventory.length > 0) {
                this.selectedItem = this.inventory.length - 1;
            } else if (this.inventory.length === 0) {
                this.selectedItem = 0;
            }
            return item;
        }
        return null;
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
    
    getStatus() {
        return {
            level: this.level,
            hp: this.hp,
            maxHp: this.maxHp,
            xp: this.xp,
            xpToNext: this.xpToNext,
            gold: this.gold,
            attack: this.getTotalAttack(),
            strength: this.getTotalStrength(),
            defense: this.defense,
            position: { x: this.x, y: this.y }
        };
    }
}

module.exports = Player;
