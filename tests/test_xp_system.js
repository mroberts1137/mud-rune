#!/usr/bin/env node

const { GameConfig } = require('./config');
const Player = require('./player');

// Initialize config
GameConfig.initialize('normal');

// Create a player
const player = new Player();

console.log('Testing XP System with Cumulative Totals\n');
console.log('=========================================\n');

// Show initial state
console.log(`Level ${player.level}:`);
console.log(`  Total XP: ${player.xp}`);
console.log(`  Total XP for next level: ${player.xpToNext}`);
console.log(`  XP for current level threshold: ${player.xpForCurrentLevel}`);
console.log(`  Progress in current level: ${player.getCurrentLevelXp()}/${player.getXpNeededForCurrentLevel()}`);
console.log('');

// Test XP gains
const xpGains = [3, 4, 5, 8, 10, 15, 20, 25, 30];
let totalXpGained = 0;

for (const xp of xpGains) {
    totalXpGained += xp;
    const leveled = player.gainXp(xp);
    
    console.log(`Gained ${xp} XP (Total gained: ${totalXpGained}):`);
    console.log(`  Level: ${player.level}`);
    console.log(`  Total XP: ${player.xp}`);
    console.log(`  Total XP needed for next level: ${player.xpToNext}`);
    console.log(`  XP threshold for current level: ${player.xpForCurrentLevel}`);
    console.log(`  Progress in current level: ${player.getCurrentLevelXp()}/${player.getXpNeededForCurrentLevel()}`);
    
    if (leveled) {
        console.log(`  >>> LEVEL UP! Now level ${player.level} <<<`);
    }
    
    console.log('');
    
    // Show the expected progression
    if (player.level <= 5) {
        const config = GameConfig.get();
        const playerCfg = config.player;
        
        console.log('  Expected XP thresholds:');
        let cumulative = 0;
        for (let lvl = 2; lvl <= Math.min(player.level + 2, 6); lvl++) {
            const incremental = Math.floor(playerCfg.xpToNextBase * Math.pow(playerCfg.xpScalingFactor, lvl - 2));
            cumulative += incremental;
            const marker = lvl === player.level + 1 ? ' <- Next level' : (lvl === player.level ? ' <- Current' : '');
            console.log(`    Level ${lvl}: ${cumulative} total XP (${incremental} from previous)${marker}`);
        }
        console.log('');
    }
}

// Test the status method for UI
console.log('\n=== Status for UI Display ===');
const status = player.getStatus();
console.log('Status object:');
console.log(`  level: ${status.level}`);
console.log(`  xp: ${status.xp} (total XP earned)`);
console.log(`  xpToNext: ${status.xpToNext} (total XP needed for next level)`);
console.log(`  xpForCurrentLevel: ${status.xpForCurrentLevel} (total XP that was needed for current level)`);
console.log(`  currentLevelXp: ${status.currentLevelXp} (XP within current level for progress bar)`);
console.log(`  xpNeededForCurrentLevel: ${status.xpNeededForCurrentLevel} (XP range for current level)`);

console.log('\n=== XP Bar Visualization ===');
const progressPercent = (status.currentLevelXp / status.xpNeededForCurrentLevel) * 100;
const barLength = 20;
const filled = Math.floor((status.currentLevelXp / status.xpNeededForCurrentLevel) * barLength);
const bar = '▓'.repeat(filled) + '░'.repeat(barLength - filled);
console.log(`Level ${status.level}: [${bar}] ${status.currentLevelXp}/${status.xpNeededForCurrentLevel} (${progressPercent.toFixed(1)}%)`);
console.log(`Total XP: ${status.xp}`);

console.log('\n✓ XP system test complete!');
