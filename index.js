#!/usr/bin/env node

const readline = require('readline');
const Player = require('./player');
const GameMap = require('./map');
const Combat = require('./combat');
const UI = require('./ui');
const GameState = require('./gamestate');
const { Colors, distance } = require('./utils');
const { GameConfig } = require('./config');

class MudRune {
    constructor() {
        this.player = null;
        this.map = null;
        this.ui = new UI();
        this.gameRunning = false;
        this.showInventory = false;
        this.seed = null;
        this.difficulty = 'normal';
        this.inTitleScreen = true;
        this.inDifficultySelect = false;
        this.inputHandler = null;
        this.inShop = false;
        this.shopItems = [];
        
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
        this.showTitleScreen();
    }
    
    showTitleScreen() {
        this.inTitleScreen = true;
        const hasSave = GameState.hasSaveFile();
        this.ui.renderTitleScreen(hasSave);
        
        // Remove old handler if exists
        if (this.inputHandler) {
            process.stdin.removeListener('data', this.inputHandler);
        }
        
        // Setup title screen input
        this.inputHandler = (key) => this.handleTitleInput(key);
        process.stdin.on('data', this.inputHandler);
    }
    
    handleTitleInput(key) {
        const keyStr = key.toString().toLowerCase();
        
        if (this.inDifficultySelect) {
            this.handleDifficultyInput(key);
            return;
        }
        
        switch(keyStr) {
            case 'n':
                this.showDifficultySelect();
                break;
            case 'l':
                if (GameState.hasSaveFile()) {
                    this.loadGame();
                }
                break;
            case 'q':
            case '\u0003': // Ctrl+C
                this.quit();
                break;
        }
    }
    
    showDifficultySelect() {
        this.inDifficultySelect = true;
        this.ui.renderDifficultySelection();
    }
    
    handleDifficultyInput(key) {
        const keyStr = key.toString();
        const difficulties = Object.keys(GameConfig.getDifficulties());
        
        let difficultyIndex = -1;
        
        switch(keyStr) {
            case '1':
                difficultyIndex = 0;
                break;
            case '2':
                difficultyIndex = 1;
                break;
            case '3':
                difficultyIndex = 2;
                break;
            case '4':
                difficultyIndex = 3;
                break;
            case '\u001b': // Escape
            case 'q':
                this.inDifficultySelect = false;
                this.showTitleScreen();
                return;
        }
        
        if (difficultyIndex >= 0 && difficultyIndex < difficulties.length) {
            this.difficulty = difficulties[difficultyIndex];
            this.inDifficultySelect = false;
            this.promptForSeed();
        }
    }
    
    promptForSeed() {
        // Remove current handler
        if (this.inputHandler) {
            process.stdin.removeListener('data', this.inputHandler);
        }
        
        // Small delay to let the key press clear
        setTimeout(() => {
            this.ui.renderSeedPrompt(this.difficulty);
            
            // Temporarily disable raw mode for text input
            if (process.stdin.setRawMode) {
                process.stdin.setRawMode(false);
            }
            
            // Clear any pending input
            process.stdin.read();
            
            this.rl.question('', (answer) => {
                // Re-enable raw mode
                if (process.stdin.setRawMode) {
                    process.stdin.setRawMode(true);
                }
                
                const seed = answer.trim() || Math.floor(Math.random() * 1000000);
                this.startNewGame(seed);
            });
        }, 100);
    }
    
    startNewGame(seed) {
        // Initialize config with selected difficulty
        GameConfig.initialize(this.difficulty);
        
        this.seed = seed;
        this.player = new Player();
        this.map = new GameMap(seed);
        this.gameRunning = true;
        this.showInventory = false;
        this.inTitleScreen = false;
        
        // Update UI with config
        this.ui.updateFromConfig();
        
        const diffInfo = GameConfig.getDifficultyInfo(this.difficulty);
        this.ui.addMessage(`Welcome to MUD Rune! Difficulty: ${diffInfo.name}`, Colors.BRIGHT_CYAN);
        this.ui.addMessage(`Seed: ${seed}`, Colors.BRIGHT_CYAN);
        this.ui.addMessage("Use WASD to move, E to equip weapon, walk into monsters to attack!", Colors.BRIGHT_GREEN);
        
        // Remove old handler
        if (this.inputHandler) {
            process.stdin.removeListener('data', this.inputHandler);
        }
        
        // Setup game input handling
        this.inputHandler = (key) => this.handleInput(key);
        process.stdin.on('data', this.inputHandler);
        
        this.render();
    }
    
    loadGame() {
        const saveData = GameState.load();
        if (!saveData) {
            console.log('Failed to load game!');
            setTimeout(() => this.showTitleScreen(), 2000);
            return;
        }
        
        // Initialize config with saved difficulty or default
        const savedDifficulty = saveData.difficulty || 'normal';
        GameConfig.initialize(savedDifficulty);
        this.difficulty = savedDifficulty;
        
        this.seed = saveData.seed;
        this.player = new Player();
        
        // Restore player state
        Object.assign(this.player, saveData.player);
        
        // Migration for old saves that don't have xpForCurrentLevel
        if (this.player.xpForCurrentLevel === undefined) {
            // Calculate xpForCurrentLevel based on current level
            const config = GameConfig.get();
            const playerCfg = config.player;
            let totalXpForCurrentLevel = 0;
            
            // Calculate total XP needed to reach current level
            for (let lvl = 2; lvl <= this.player.level; lvl++) {
                const incrementalXp = Math.floor(playerCfg.xpToNextBase * Math.pow(playerCfg.xpScalingFactor, lvl - 2));
                totalXpForCurrentLevel += incrementalXp;
            }
            
            this.player.xpForCurrentLevel = totalXpForCurrentLevel;
            
            // Also recalculate xpToNext to be total value if needed
            if (this.player.level > 1) {
                const incrementalForNext = Math.floor(playerCfg.xpToNextBase * Math.pow(playerCfg.xpScalingFactor, this.player.level - 1));
                this.player.xpToNext = this.player.xpForCurrentLevel + incrementalForNext;
            }
        }
        
        // Restore equipped weapon reference
        if (saveData.player.equippedWeapon) {
            const equippedIndex = this.player.inventory.findIndex(
                item => item.equipped && item.type === 'weapon'
            );
            if (equippedIndex >= 0) {
                this.player.equippedWeapon = this.player.inventory[equippedIndex];
            }
        }
        
        this.map = new GameMap(this.seed);
        this.map.monsters = saveData.monsters.map(mData => {
            const Monster = require('./monster');
            const monster = Object.create(Monster.prototype);
            Object.assign(monster, mData);
            return monster;
        });
        this.map.items = saveData.items || [];
        
        this.gameRunning = true;
        this.showInventory = false;
        this.inTitleScreen = false;
        
        // Update UI with config
        this.ui.updateFromConfig();
        
        const diffInfo = GameConfig.getDifficultyInfo(this.difficulty);
        this.ui.addMessage(`Game loaded! Difficulty: ${diffInfo.name}`, Colors.BRIGHT_CYAN);
        this.ui.addMessage(`Seed: ${this.seed}`, Colors.BRIGHT_CYAN);
        
        // Remove old handler
        if (this.inputHandler) {
            process.stdin.removeListener('data', this.inputHandler);
        }
        
        // Setup game input handling
        this.inputHandler = (key) => this.handleInput(key);
        process.stdin.on('data', this.inputHandler);
        
        this.render();
    }
    
    saveGame() {
        const success = GameState.save(this.player, this.map, this.seed);
        if (success) {
            this.ui.addMessage("Game saved!", Colors.BRIGHT_GREEN);
        } else {
            this.ui.addMessage("Failed to save game!", Colors.RED);
        }
        this.render();
    }
    
    processTurn() {
        // Called after player action - this is when monsters move
        this.map.updateMonsters(this.player);
        
        // Chance of spawning monster near player (from config)
        const config = GameConfig.get();
        if (Math.random() < config.monsters.spawnChance) {
            this.map.spawnMonster(this.player.x, this.player.y, this.player.level);
        }
    }
    
    handleInput(key) {
        if (!this.gameRunning) {
            this.restart();
            return;
        }
        
        const keyStr = key.toString();
        
        // Handle shop input
        if (this.inShop) {
            this.handleShopInput(keyStr);
            return;
        }
        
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
            case 'e':
                this.equipSelectedItem();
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
                this.useItem();
                break;
            case '\r': // Enter
                this.interact();
                break;
            case 'p':
                this.saveGame();
                break;
            case 'x':
                this.dropItem();
                break;
            case 'q':
                this.showTitleScreen();
                break;
            case '\u0003': // Ctrl+C
                this.quit();
                break;
        }
    }
    
    movePlayer(dx, dy) {
        const newX = this.player.x + dx;
        const newY = this.player.y + dy;
        
        // Check for monster at destination - initiate combat!
        const monster = this.map.getMonsterAt(newX, newY);
        if (monster) {
            this.combat(monster);
            // Render to show combat results, then let monsters move
            this.render();
            this.processTurn(); // Monsters get to move after combat
            this.render(); // Re-render to show monster positions
            return;
        }
        
        // Check if move is valid
        if (!this.map.isWalkable(newX, newY)) {
            this.ui.addMessage("You can't move there!", Colors.RED);
            this.render();
            return;
        }
        
        // Move player
        this.player.move(dx, dy);
        
        // Check for lava damage
        if (this.map.isDangerous(newX, newY)) {
            const config = GameConfig.get();
            const lavaDamage = config.world.lavaDamage;
            const died = this.player.takeDamage(lavaDamage);
            this.ui.addMessage(`You walked on lava and took ${lavaDamage} damage!`, Colors.BRIGHT_RED);
            if (died) {
                this.ui.addMessage("You have died!", Colors.BRIGHT_RED);
                this.gameOver();
                return;
            }
        }
        
        // Check for items to pick up
        const item = this.map.getItemAt(newX, newY);
        if (item) {
            const result = this.player.addItem(item.item);
            if (result.success) {
                this.map.removeItem(newX, newY);
                this.ui.addMessage(`Found: ${item.item.name}`, Colors.BRIGHT_GREEN);
            } else if (result.reason === 'inventory_full') {
                this.ui.addMessage(`Inventory full! Drop an item with X to pick this up.`, Colors.YELLOW);
            }
        }
        
        // Process turn after successful movement
        this.processTurn();
        
        // Render after movement and monster updates
        this.render();
    }
    
    equipSelectedItem() {
        const result = this.player.equipSelectedItem();
        
        if (!result) {
            this.ui.addMessage("No item to equip!", Colors.RED);
        } else if (result.type === 'equipped') {
            this.ui.addMessage(`Equipped: ${result.item.name}`, Colors.BRIGHT_GREEN);
        } else if (result.type === 'unequipped') {
            this.ui.addMessage(`Unequipped: ${result.item.name}`, Colors.YELLOW);
        } else if (result.type === 'not_equippable') {
            this.ui.addMessage(`Cannot equip ${result.item.name}`, Colors.RED);
        }
        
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
                this.processTurn(); // Using an item takes a turn
            } else {
                this.ui.addMessage(`Used ${result.item}. Already at full health!`, Colors.YELLOW);
            }
        } else if (result.type === 'not_consumable') {
            this.ui.addMessage(`Cannot use ${result.item.name}. Try equipping it with E.`, Colors.YELLOW);
        }
        
        this.render();
    }
    
    dropItem() {
        const item = this.player.dropSelectedItem();
        
        if (!item) {
            this.ui.addMessage("No item to drop!", Colors.RED);
            this.render();
            return;
        }
        
        // Place item on the ground at player position
        this.map.items.push({
            x: this.player.x,
            y: this.player.y,
            item: item,
            symbol: item.type === 'weapon' ? '/' : '!',
            color: item.type === 'weapon' ? '\x1b[37m' : '\x1b[91m'
        });
        
        this.ui.addMessage(`Dropped ${item.name}`, Colors.YELLOW);
        this.render();
    }
    
    interact() {
        const interactTile = this.map.getInteractableTileAt(this.player.x, this.player.y);
        
        if (!interactTile) {
            this.ui.addMessage("Nothing to interact with here.", Colors.GRAY);
            this.render();
            return;
        }
        
        if (interactTile.interactType === 'shop') {
            this.openShop();
        } else if (interactTile.interactType === 'inn') {
            this.openInn();
        } else if (interactTile.interactMessage) {
            this.ui.addMessage(interactTile.interactMessage, Colors.BRIGHT_CYAN);
            this.render();
        }
    }
    
    openShop() {
        const config = GameConfig.get();
        const shopItems = config.structures.shopItems;
        
        // Clear messages and temporarily increase limit for shop display
        this.ui.messageLog = [];
        const oldMaxMessages = this.ui.maxMessages;
        this.ui.maxMessages = 10; // Temporarily allow more messages for shop
        
        // Display shop inventory
        this.ui.addMessage("=== SHOP ===", Colors.BRIGHT_GREEN);
        this.ui.addMessage(`Your gold: ${this.player.gold}`, Colors.YELLOW);
        this.ui.addMessage("Available items:", Colors.WHITE);
        
        shopItems.forEach((item, index) => {
            const canAfford = this.player.gold >= item.price;
            const color = canAfford ? Colors.WHITE : Colors.GRAY;
            let itemDesc = `  ${index + 1}. ${item.name} - ${item.price}g`;
            
            if (item.type === 'weapon') {
                itemDesc += ` (Atk:+${item.attack}, Str:+${item.strength})`;
            } else if (item.healing) {
                itemDesc += ` (Heals ${item.healing}HP)`;
            }
            
            this.ui.addMessage(itemDesc, color);
        });
        
        this.ui.addMessage("Press 1-5 to buy, or Q to leave.", Colors.CYAN);
        this.render();
        
        // Restore normal message limit after rendering
        this.ui.maxMessages = oldMaxMessages;
        
        // Set shop mode
        this.inShop = true;
        this.shopItems = shopItems;
    }
    
    handleShopInput(key) {
        // Exit shop
        if (key.toLowerCase() === 'q' || key === '\u001b') {
            this.inShop = false;
            this.ui.addMessage("Left the shop.", Colors.GRAY);
            this.render();
            return;
        }
        
        // Try to buy item
        const itemIndex = parseInt(key) - 1;
        if (itemIndex >= 0 && itemIndex < this.shopItems.length) {
            this.buyItem(itemIndex);
        }
    }
    
    buyItem(index) {
        const item = this.shopItems[index];
        
        if (!item) return;
        
        // Check if player has enough gold
        if (this.player.gold < item.price) {
            this.ui.addMessage(`Not enough gold! Need ${item.price}, have ${this.player.gold}.`, Colors.RED);
            this.render();
            return;
        }
        
        // Check inventory space
        const config = GameConfig.get();
        if (this.player.inventory.length >= config.player.maxInventorySize) {
            this.ui.addMessage("Inventory full! Drop an item first.", Colors.RED);
            this.render();
            return;
        }
        
        // Purchase item
        const newItem = {
            name: item.name,
            type: item.type,
            attack: item.attack || 0,
            strength: item.strength || 0,
            healing: item.healing || 0,
            description: `Purchased from shop`
        };
        
        this.player.inventory.push(newItem);
        this.player.gold -= item.price;
        
        this.ui.addMessage(`Purchased ${item.name} for ${item.price} gold!`, Colors.BRIGHT_GREEN);
        this.ui.addMessage(`Gold remaining: ${this.player.gold}`, Colors.YELLOW);
        this.render();
    }
    
    openInn() {
        const config = GameConfig.get();
        const innCost = config.structures.innCost;
        
        if (this.player.gold < innCost) {
            this.ui.addMessage(`Not enough gold! Inn costs ${innCost} gold.`, Colors.RED);
            this.render();
            return;
        }
        
        // Heal player to full
        const healedAmount = this.player.maxHp - this.player.hp;
        this.player.hp = this.player.maxHp;
        this.player.gold -= innCost;
        
        this.ui.addMessage(`You rest at the inn for ${innCost} gold.`, Colors.BRIGHT_MAGENTA);
        if (healedAmount > 0) {
            this.ui.addMessage(`Restored ${healedAmount} HP! Fully healed!`, Colors.GREEN);
        } else {
            this.ui.addMessage(`You were already at full health!`, Colors.YELLOW);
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
        // Check if player has weapon equipped
        if (!this.player.equippedWeapon) {
            this.ui.addMessage(`You have no weapon equipped! Equip one with E.`, Colors.RED);
            this.render();
            return;
        }
        
        const results = Combat.resolveCombat(this.player, monster);
        
        for (const result of results) {
            switch (result.type) {
                case 'player_attack':
                    if (result.hit) {
                        this.ui.addMessage(
                            `You hit ${result.defenderName} for ${result.damage} damage!`,
                            Colors.BRIGHT_GREEN
                        );
                        if (result.killed) {
                            this.ui.addMessage(`${result.defenderName} is defeated!`, Colors.BRIGHT_YELLOW);
                        }
                    } else {
                        this.ui.addMessage(
                            `You miss ${result.defenderName}!`,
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
                    
                case 'gold':
                    this.ui.addMessage(`Found ${result.amount} gold!`, Colors.BRIGHT_YELLOW);
                    break;
                    
                case 'loot':
                    const lootResult = this.player.addItem(result.item);
                    if (lootResult.success) {
                        this.ui.addMessage(`Found loot: ${result.item.name}`, Colors.BRIGHT_GREEN);
                    } else if (lootResult.reason === 'inventory_full') {
                        // Drop loot on the ground at player's position
                        this.map.items.push({
                            x: this.player.x,
                            y: this.player.y,
                            item: result.item,
                            symbol: result.item.type === 'weapon' ? '/' : '!',
                            color: result.item.type === 'weapon' ? '\x1b[37m' : '\x1b[91m'
                        });
                        this.ui.addMessage(`Inventory full! ${result.item.name} dropped on ground.`, Colors.YELLOW);
                    }
                    break;
            }
        }
        
        this.render();
    }
    
    render() {
        const config = GameConfig.get();
        const uiCfg = config.ui;
        const viewport = this.map.getViewport(this.player.x, this.player.y, uiCfg.viewportWidth, uiCfg.viewportHeight);
        const nearbyMonster = this.findNearbyMonster();
        
        this.ui.renderGameScreen(viewport, this.player, nearbyMonster, this.showInventory);
    }
    
    gameOver() {
        this.gameRunning = false;
        this.ui.renderGameOver(this.player);
    }
    
    restart() {
        this.showTitleScreen();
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
