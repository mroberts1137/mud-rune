const { Random } = require('./utils');
const { GameConfig } = require('./config');

class Combat {
    static calculateHitChance(attackerAttack, defenderDefense) {
        const config = GameConfig.get();
        const combatCfg = config.combat;
        
        // Base hit chance, modified by attack vs defense
        const statDifference = attackerAttack - defenderDefense;
        
        // Each point of attack/defense difference modifies hit chance
        const hitChance = combatCfg.baseHitChance + (statDifference * combatCfg.hitChancePerStat);
        
        // Clamp between min and max
        return Math.max(combatCfg.minHitChance, Math.min(combatCfg.maxHitChance, hitChance));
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
        const config = GameConfig.get();
        const goldBase = config.monsters.goldRewardBase;
        
        // Gold drop based on monster level with some variance
        const baseGold = Math.floor(monster.level * goldBase);
        const variance = Math.floor(Math.random() * (monster.level + 1));
        return baseGold + variance;
    }
    
    static generateLoot(monster) {
        const config = GameConfig.get();
        const combatCfg = config.combat;
        
        // Chance to drop loot based on monster level
        const dropChance = combatCfg.lootDropChance + (monster.level * combatCfg.lootChancePerLevel);
        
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
