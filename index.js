#!/usr/bin/env node

const readline = require('readline');
const Player = require('./player');
const GameMap = require('./map');
const Combat = require('./combat');
const UI = require('./ui');
const { Colors, distance } = require('./utils');

class MudRune {
    constructor() {
        this.player = new Player();
        this.map = new GameMap();
        this.ui = new UI();
        this.gameRunning = true;
        this.showInventory = false;
        
        // Setup readline for input handling
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        
        // Enable raw mode for immediate key response
        if (process.stdin.setRawMode) {
            process.stdin.setRawMode(true);
        }
        
        process.stdin.resume();
        process.stdin.setEncoding('utf8');
    }
    
    async start() {
        this.ui.addMessage("Welcome to MUD Rune! Use WASD to move, I for inventory.", Colors.BRIGHT_CYAN);
        this.ui.addMessage("Find weapons and fight monsters to gain experience!", Colors.BRIGHT_GREEN);
        
        // Initial render
        this.render();
        
        // Setup input handling
        process.stdin.on('data', (key) => {
            this.handleInput(key);
        });
        
        // Main game loop
        this.gameLoop();
    }
    
    gameLoop() {
        setInterval(() => {
            if (!this.gameRunning) return;
            
            // Update monsters
            this.map.updateMonsters(this.player);
            
            // Check for random encounters near player
            this.checkRandomEncounter();
            
        }, 1000); // Update every second
    }
    
    checkRandomEncounter() {
        // Small chance of spawning monster near player
        if (Math.random() < 0.1) {
            this.map.spawnMonster(this.player.x, this.player.y, this.player.level);
        }
    }
    
    handleInput(key) {
        if (!this.gameRunning) {
            this.restart();
            return;
        }
        
        const keyStr = key.toString();
        
        switch(keyStr.toLowerCase()) {
            case 'w':
            case '\u001b[A': // Up arrow
                this.movePlayer(0, -1);
                break;
            case 's':
            case '\u001b[B': // Down arrow
                this.movePlayer(0, 1);
                break;
            case 'a':
            case '\u001b[D': // Left arrow
                this.movePlayer(-1, 0);
                break;
            case 'd':
            case '\u001b[C': // Right arrow
                this.movePlayer(1, 0);
                break;
            case 'i':
                this.showInventory = !this.showInventory;
                this.render();
                break;
            case '\t': // Tab - cycle items forward
                this.player.cycleItem(1);
                this.render();
                break;
            case '\u001b[Z': // Shift+Tab - cycle items backward
                this.player.cycleItem(-1);
                this.render();
                break;
            case ' ':
            case '\r': // Enter
                this.useItem();
                break;
            case 'q':
                this.quit();
                break;
            case '\u0003': // Ctrl+C
                this.quit();
                break;
        }
    }
    
    movePlayer(dx, dy) {
        const newX = this.player.x + dx;
        const newY = this.player.y + dy;
        
        // Check if move is valid
        if (!this.map.isWalkable(newX, newY)) {
            this.ui.addMessage("You can't move there!", Colors.RED);
            this.render();
            return;
        }
        
        // Check for monster at destination
        const monster = this.map.getMonsterAt(newX, newY);
        if (monster) {
            this.ui.addMessage(`You bump into a ${monster.name}!`, Colors.YELLOW);
            this.render();
            return;
        }
        
        // Move player
        this.player.move(dx, dy);
        
        // Check for items to pick up
        const item = this.map.getItemAt(newX, newY);
        if (item) {
            this.player.addItem(item.item);
            this.map.removeItem(newX, newY);
            this.ui.addMessage(`Found: ${item.item.name}`, Colors.BRIGHT_GREEN);
        }
        
        // Render after movement
        this.render();
    }
    
    useItem() {
        const result = this.player.useSelectedItem();
        
        if (!result) {
            this.ui.addMessage("No item to use!", Colors.RED);
            this.render();
            return;
        }
        
        if (result.type === 'heal') {
            if (result.amount > 0) {
                this.ui.addMessage(`Used ${result.item}. Healed ${result.amount} HP.`, Colors.GREEN);
            } else {
                this.ui.addMessage(`Used ${result.item}. Already at full health!`, Colors.YELLOW);
            }
        } else if (result.type === 'use' && result.item.type === 'weapon') {
            // Try to attack nearby monster
            const nearbyMonster = this.findNearbyMonster();
            if (nearbyMonster) {
                this.combat(nearbyMonster);
                return; // Combat handles rendering
            } else {
                this.ui.addMessage(`Wielding ${result.item.name}. No enemies nearby to attack.`, Colors.CYAN);
            }
        }
        
        this.render();
    }
    
    findNearbyMonster() {
        // Check adjacent tiles for monsters
        const directions = [
            {x: 0, y: -1}, {x: 0, y: 1}, {x: -1, y: 0}, {x: 1, y: 0},
            {x: -1, y: -1}, {x: 1, y: -1}, {x: -1, y: 1}, {x: 1, y: 1}
        ];
        
        for (const dir of directions) {
            const monster = this.map.getMonsterAt(this.player.x + dir.x, this.player.y + dir.y);
            if (monster && monster.hp > 0) {
                return monster;
            }
        }
        
        return null;
    }
    
    combat(monster) {
        const results = Combat.resolveCombat(this.player, monster);
        
        for (const result of results) {
            switch (result.type) {
                case 'player_attack':
                    if (result.hit) {
                        this.ui.addMessage(
                            `You hit ${result.defenderName} for ${result.damage} damage! (${Math.round(result.hitChance * 100)}% hit chance)`,
                            Colors.BRIGHT_GREEN
                        );
                        if (result.killed) {
                            this.ui.addMessage(`${result.defenderName} is defeated!`, Colors.BRIGHT_YELLOW);
                        }
                    } else {
                        this.ui.addMessage(
                            `You miss ${result.defenderName}! (${Math.round(result.hitChance * 100)}% hit chance)`,
                            Colors.RED
                        );
                    }
                    break;
                    
                case 'monster_attack':
                    if (result.hit) {
                        this.ui.addMessage(
                            `${result.attackerName} hits you for ${result.damage} damage!`,
                            Colors.BRIGHT_RED
                        );
                        if (result.killed) {
                            this.ui.addMessage("You have died!", Colors.BRIGHT_RED);
                            this.gameOver();
                            return;
                        }
                    } else {
                        this.ui.addMessage(
                            `${result.attackerName} misses you!`,
                            Colors.GREEN
                        );
                    }
                    break;
                    
                case 'xp_gain':
                    this.ui.addMessage(`Gained ${result.xp} XP!`, Colors.BRIGHT_CYAN);
                    break;
                    
                case 'level_up':
                    this.ui.addMessage(`LEVEL UP! You are now level ${result.newLevel}!`, Colors.BRIGHT_MAGENTA);
                    break;
                    
                case 'loot':
                    this.player.addItem(result.item);
                    this.ui.addMessage(`Found loot: ${result.item.name}`, Colors.BRIGHT_GREEN);
                    break;
            }
        }
        
        this.render();
    }
    
    render() {
        const viewport = this.map.getViewport(this.player.x, this.player.y, 25, 15);
        const nearbyMonster = this.findNearbyMonster();
        
        this.ui.renderGameScreen(viewport, this.player, nearbyMonster, this.showInventory);
    }
    
    gameOver() {
        this.gameRunning = false;
        this.ui.renderGameOver(this.player);
    }
    
    restart() {
        this.player = new Player();
        this.map = new GameMap();
        this.ui = new UI();
        this.gameRunning = true;
        this.showInventory = false;
        
        this.ui.addMessage("Game restarted! Welcome back to MUD Rune!", Colors.BRIGHT_CYAN);
        this.render();
    }
    
    quit() {
        console.log(`\n${Colors.BRIGHT_CYAN}Thanks for playing MUD Rune!${Colors.RESET}`);
        process.exit(0);
    }
}

// Start the game
const game = new MudRune();
game.start().catch(console.error);

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log(`\n${Colors.BRIGHT_CYAN}Thanks for playing MUD Rune!${Colors.RESET}`);
    process.exit(0);
});

module.exports = MudRune;
