const { Random } = require('./utils');

class Combat {
    static calculateHitChance(attackerAttack, defenderDefense) {
        // Base hit chance is 50%, modified by attack vs defense
        const basehitChance = 0.5;
        const statDifference = attackerAttack - defenderDefense;
        
        // Each point of attack/defense difference is worth 5%
        const hitChance = basehitChance + (statDifference * 0.05);
        
        // Clamp between 10% and 90%
        return Math.max(0.1, Math.min(0.9, hitChance));
    }
    
    static calculateDamage(attacker, defender) {
        const attack = attacker.getTotalAttack ? attacker.getTotalAttack() : attacker.attack;
        const defense = defender.defense;
        const strength = attacker.getTotalStrength ? attacker.getTotalStrength() : attacker.strength;
        
        // Check if attack hits
        const hitChance = this.calculateHitChance(attack, defense);
        const randomValue = Math.random();
        
        if (randomValue > hitChance) {
            return { hit: false, damage: 0, hitChance };
        }
        
        // Calculate damage (1 to max strength)
        const damage = Math.floor(Math.random() * strength) + 1;
        
        return { hit: true, damage, hitChance };
    }
    
    static performAttack(attacker, defender) {
        const result = this.calculateDamage(attacker, defender);
        
        if (result.hit) {
            const killed = defender.takeDamage(result.damage);
            return {
                hit: true,
                damage: result.damage,
                killed,
                attackerName: attacker.name || "Player",
                defenderName: defender.name || "Enemy",
                defenderHp: defender.hp,
                defenderMaxHp: defender.maxHp,
                hitChance: result.hitChance
            };
        }
        
        return {
            hit: false,
            damage: 0,
            killed: false,
            attackerName: attacker.name || "Player", 
            defenderName: defender.name || "Enemy",
            defenderHp: defender.hp,
            defenderMaxHp: defender.maxHp,
            hitChance: result.hitChance
        };
    }
    
    static resolveCombat(player, monster) {
        const results = [];
        
        // Player attacks first (when using a weapon)
        const weapon = player.getEquippedWeapon();
        if (weapon) {
            const playerAttack = this.performAttack(player, monster);
            results.push({
                type: 'player_attack',
                ...playerAttack
            });
            
            // If monster dies, player gains XP and gold
            if (playerAttack.killed) {
                const xpGained = monster.xpReward;
                const leveledUp = player.gainXp(xpGained);
                results.push({
                    type: 'xp_gain',
                    xp: xpGained,
                    leveledUp,
                    newLevel: player.level
                });
                
                if (leveledUp) {
                    results.push({
                        type: 'level_up',
                        newLevel: player.level,
                        stats: player.getStatus()
                    });
                }
                
                // Generate gold drop
                const goldDrop = this.generateGoldDrop(monster);
                if (goldDrop > 0) {
                    player.addGold(goldDrop);
                    results.push({
                        type: 'gold',
                        amount: goldDrop
                    });
                }
                
                // Generate loot
                const loot = this.generateLoot(monster);
                if (loot) {
                    results.push({
                        type: 'loot',
                        item: loot
                    });
                }
                
                return results;
            }
        }
        
        // Monster counter-attacks if still alive
        if (monster.hp > 0) {
            const monsterAttack = this.performAttack(monster, player);
            results.push({
                type: 'monster_attack',
                ...monsterAttack
            });
        }
        
        return results;
    }
    
    static generateGoldDrop(monster) {
        // Gold drop based on monster level with some variance
        const baseGold = monster.level * 2;
        const variance = Math.floor(Math.random() * (monster.level + 1));
        return baseGold + variance;
    }
    
    static generateLoot(monster) {
        // Chance to drop loot based on monster level
        const dropChance = 0.3 + (monster.level * 0.05);
        
        if (Math.random() > dropChance) return null;
        
        const lootTypes = [
            {
                name: "Health Potion",
                type: "consumable",
                healing: 8 + Math.floor(monster.level / 2),
                chance: 0.5
            },
            {
                name: `${monster.name}'s Claw`,
                type: "weapon",
                attack: 1 + Math.floor(monster.level / 3),
                strength: Math.max(1, Math.floor(monster.level / 2)),
                chance: 0.3
            },
            {
                name: `${monster.name}'s Hide`,
                type: "armor",
                defense: 1 + Math.floor(monster.level / 4),
                chance: 0.2
            }
        ];
        
        const rand = Math.random();
        let cumulativeChance = 0;
        
        for (const lootType of lootTypes) {
            cumulativeChance += lootType.chance;
            if (rand <= cumulativeChance) {
                return {
                    name: lootType.name,
                    type: lootType.type,
                    attack: lootType.attack || 0,
                    strength: lootType.strength || 0,
                    defense: lootType.defense || 0,
                    healing: lootType.healing || 0,
                    description: `Dropped by ${monster.name}`
                };
            }
        }
        
        return null;
    }
    
    static getDetailedCombatInfo(attacker, defender) {
        const attackValue = attacker.getTotalAttack ? attacker.getTotalAttack() : attacker.attack;
        const strengthValue = attacker.getTotalStrength ? attacker.getTotalStrength() : attacker.strength;
        const defenseValue = defender.defense;
        
        const hitChance = this.calculateHitChance(attackValue, defenseValue);
        
        return {
            attackerStats: {
                attack: attackValue,
                strength: strengthValue,
                name: attacker.name || "Player"
            },
            defenderStats: {
                defense: defenseValue,
                hp: defender.hp,
                maxHp: defender.maxHp,
                name: defender.name || "Enemy"
            },
            hitChance: Math.round(hitChance * 100),
            maxDamage: strengthValue
        };
    }
}

module.exports = Combat;
