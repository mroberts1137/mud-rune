const { Colors } = require('./utils');
const { GameConfig } = require('./config');

class UI {
    constructor() {
        this.messageLog = [];
        this.maxMessages = 5; // Will be updated from config when available
    }
    
    updateFromConfig() {
        const config = GameConfig.get();
        if (config && config.ui) {
            this.maxMessages = config.ui.maxMessages;
        }
    }
    
    clearScreen() {
        console.clear();
    }
    
    renderTitleScreen(hasSaveFile) {
        this.clearScreen();
        
        console.log(`${Colors.BOLD}${Colors.BRIGHT_MAGENTA}
███╗   ███╗██╗   ██╗██████╗     ██████╗ ██╗   ██╗███╗   ██╗███████╗
████╗ ████║██║   ██║██╔══██╗    ██╔══██╗██║   ██║████╗  ██║██╔════╝
██╔████╔██║██║   ██║██║  ██║    ██████╔╝██║   ██║██╔██╗ ██║█████╗  
██║╚██╔╝██║██║   ██║██║  ██║    ██╔══██╗██║   ██║██║╚██╗██║██╔══╝  
██║ ╚═╝ ██║╚██████╔╝██████╔╝    ██║  ██║╚██████╔╝██║ ╚████║███████╗
╚═╝     ╚═╝ ╚═════╝ ╚═════╝     ╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝╚══════╝
${Colors.RESET}`);
        
        console.log(`\n${Colors.BRIGHT_CYAN}                    ASCII DUNGEON CRAWLER${Colors.RESET}\n`);
        
        console.log(`${Colors.BOLD}${Colors.BRIGHT_WHITE}MAIN MENU${Colors.RESET}\n`);
        console.log(`  ${Colors.BRIGHT_GREEN}[N]${Colors.RESET} New Game`);
        if (hasSaveFile) {
            console.log(`  ${Colors.BRIGHT_YELLOW}[L]${Colors.RESET} Load Game`);
        }
        console.log(`  ${Colors.BRIGHT_RED}[Q]${Colors.RESET} Quit\n`);
    }
    
    renderDifficultySelection() {
        this.clearScreen();
        console.log(`${Colors.BOLD}${Colors.BRIGHT_CYAN}SELECT DIFFICULTY${Colors.RESET}\n`);
        
        const difficulties = GameConfig.getDifficulties();
        let index = 1;
        
        for (const [key, diff] of Object.entries(difficulties)) {
            const color = key === 'easy' ? Colors.BRIGHT_GREEN :
                         key === 'normal' ? Colors.BRIGHT_CYAN :
                         key === 'hard' ? Colors.BRIGHT_YELLOW :
                         Colors.BRIGHT_RED;
                         
            console.log(`  ${color}[${index}]${Colors.RESET} ${diff.name}`);
            console.log(`      ${Colors.GRAY}${diff.description}${Colors.RESET}`);
            console.log('');
            index++;
        }
        
        console.log(`${Colors.GRAY}Press 1-4 to select difficulty${Colors.RESET}`);
    }
    
    renderSeedPrompt(difficulty) {
        this.clearScreen();
        const diffInfo = GameConfig.getDifficultyInfo(difficulty);
        console.log(`${Colors.BOLD}${Colors.BRIGHT_CYAN}NEW GAME - ${diffInfo.name.toUpperCase()}${Colors.RESET}\n`);
        console.log(`Enter a seed for world generation (or press Enter for random):`);
        console.log(`${Colors.GRAY}Seeds determine the dungeon layout and monster placement${Colors.RESET}\n`);
        console.log(`> `);
    }
    
    addMessage(message, color = Colors.WHITE) {
        // Remove oldest message first if we're at max capacity to prevent brief overflow
        if (this.messageLog.length >= this.maxMessages) {
            this.messageLog.shift();
        }
        this.messageLog.push({ text: message, color, timestamp: Date.now() });
    }
    
    renderMap(viewport, player) {
        let mapDisplay = '\n';
        
        // Top border
        const width = viewport[0].length;
        mapDisplay += '  ' + Colors.GRAY + '┌' + '─'.repeat(width * 2) + '┐' + Colors.RESET + '\n';
        
        for (let y = 0; y < viewport.length; y++) {
            let line = '  ' + Colors.GRAY + '│' + Colors.RESET;
            for (let x = 0; x < viewport[y].length; x++) {
                const cell = viewport[y][x];
                
                if (cell.isPlayer) {
                    line += `${Colors.BRIGHT_YELLOW}@${Colors.RESET} `;
                } else if (cell.monster && cell.monster.hp > 0) {
                    const monster = cell.monster;
                    line += `${monster.color}${monster.symbol}${Colors.RESET} `;
                } else if (cell.item) {
                    line += `${cell.item.color}${cell.item.symbol}${Colors.RESET} `;
                } else {
                    const tile = cell.tile;
                    line += `${tile.color}${tile.symbol}${Colors.RESET} `;
                }
            }
            line += Colors.GRAY + '│' + Colors.RESET;
            mapDisplay += line + '\n';
        }
        
        // Bottom border
        mapDisplay += '  ' + Colors.GRAY + '└' + '─'.repeat(width * 2) + '┘' + Colors.RESET + '\n';
        
        return mapDisplay;
    }
    
    renderPlayerStatus(player) {
        const config = GameConfig.get();
        const uiCfg = config.ui;
        
        const status = player.getStatus();
        const weapon = player.getEquippedWeapon();
        const weaponName = weapon ? weapon.name : "Fists";
        
        const hpBar = this.createBar(status.hp, status.maxHp, uiCfg.hpBarLength, '█', '░');
        // XP bar shows progress within current level
        const xpBar = this.createBar(status.currentLevelXp, status.xpNeededForCurrentLevel, uiCfg.xpBarLength, '▓', '░');
        
        return `
${Colors.BOLD}=== PLAYER STATUS ===${Colors.RESET}
Level: ${Colors.YELLOW}${status.level}${Colors.RESET} | Position: (${status.position.x}, ${status.position.y})
HP: ${Colors.RED}${hpBar}${Colors.RESET} ${status.hp}/${status.maxHp}
XP: ${Colors.GREEN}${xpBar}${Colors.RESET} ${status.currentLevelXp}/${status.xpNeededForCurrentLevel} (Total: ${status.xp})
Gold: ${Colors.BRIGHT_YELLOW}${status.gold}${Colors.RESET} coins
Attack: ${Colors.CYAN}${status.attack}${Colors.RESET} | Strength: ${Colors.MAGENTA}${status.strength}${Colors.RESET} | Defense: ${Colors.BLUE}${status.defense}${Colors.RESET}
Weapon: ${Colors.BRIGHT_WHITE}${weaponName}${Colors.RESET}
`;
    }
    
    renderInventory(player) {
        const config = GameConfig.get();
        const maxInventory = config.player.maxInventorySize;
        const invCount = player.inventory.length;
        
        let inventory = `\n${Colors.BOLD}=== INVENTORY (${invCount}/${maxInventory}) ===${Colors.RESET}\n`;
        
        if (player.inventory.length === 0) {
            inventory += `${Colors.GRAY}Empty${Colors.RESET}\n`;
            return inventory;
        }
        
        for (let i = 0; i < player.inventory.length; i++) {
            const item = player.inventory[i];
            const isSelected = i === player.selectedItem;
            const prefix = isSelected ? `${Colors.BRIGHT_YELLOW}►${Colors.RESET} ` : '  ';
            const color = isSelected ? Colors.BRIGHT_WHITE : Colors.WHITE;
            
            let itemInfo = `${item.name}`;
            if (item.type === 'weapon') {
                itemInfo += ` (Atk: +${item.attack}, Str: +${item.strength})`;
                if (item.equipped) {
                    itemInfo += ` ${Colors.BRIGHT_GREEN}[EQUIPPED]${Colors.RESET}`;
                }
            } else if (item.type === 'consumable' && item.healing) {
                itemInfo += ` (Heals ${item.healing} HP)`;
            }
            
            inventory += `${prefix}${color}${itemInfo}${Colors.RESET}\n`;
        }
        
        return inventory;
    }
    
    renderMessages() {
        let messages = `\n${Colors.BOLD}=== MESSAGES ===${Colors.RESET}\n`;
        
        // Always render maxMessages lines to maintain consistent height
        for (let i = 0; i < this.maxMessages; i++) {
            if (i < this.messageLog.length) {
                const msg = this.messageLog[i];
                messages += `${msg.color}${msg.text}${Colors.RESET}\n`;
            } else {
                // Add empty line to maintain height
                messages += '\n';
            }
        }
        
        return messages;
    }
    
    renderCombatInfo(player, monster) {
        if (!monster) return '';
        
        const info = monster.getDisplayInfo();
        const config = GameConfig.get();
        const hpBar = this.createBar(info.hp, info.maxHp, Math.floor(config.ui.hpBarLength * 0.75), '█', '░');
        
        return `
${Colors.BOLD}=== ENEMY ===${Colors.RESET}
${info.color}${info.name}${Colors.RESET} (Level ${info.level})
HP: ${Colors.RED}${hpBar}${Colors.RESET} ${info.hp}/${info.maxHp}
${Colors.GRAY}${info.description}${Colors.RESET}
`;
    }
    
    renderControls() {
        return `
${Colors.BOLD}=== CONTROLS ===${Colors.RESET}
${Colors.CYAN}WASD/Arrows${Colors.RESET}: Move/Attack
${Colors.CYAN}I${Colors.RESET}: Toggle Inventory
${Colors.CYAN}E${Colors.RESET}: Equip Weapon
${Colors.CYAN}Tab${Colors.RESET}: Cycle Items
${Colors.CYAN}Space${Colors.RESET}: Use Consumable
${Colors.CYAN}X${Colors.RESET}: Drop Item
${Colors.CYAN}Enter${Colors.RESET}: Interact (Shop/Inn)
${Colors.CYAN}P${Colors.RESET}: Save Game
${Colors.CYAN}Q${Colors.RESET}: Main Menu
`;
    }
    
    createBar(current, max, width, fillChar = '█', emptyChar = '░') {
        const filled = Math.floor((current / max) * width);
        const empty = width - filled;
        return fillChar.repeat(filled) + emptyChar.repeat(empty);
    }
    
    renderGameScreen(viewport, player, monster = null, showInventory = false) {
        this.clearScreen();
        
        console.log(`${Colors.BOLD}${Colors.BRIGHT_MAGENTA}
███╗   ███╗██╗   ██╗██████╗     ██████╗ ██╗   ██╗███╗   ██╗███████╗
████╗ ████║██║   ██║██╔══██╗    ██╔══██╗██║   ██║████╗  ██║██╔════╝
██╔████╔██║██║   ██║██║  ██║    ██████╔╝██║   ██║██╔██╗ ██║█████╗  
██║╚██╔╝██║██║   ██║██║  ██║    ██╔══██╗██║   ██║██║╚██╗██║██╔══╝  
██║ ╚═╝ ██║╚██████╔╝██████╔╝    ██║  ██║╚██████╔╝██║ ╚████║███████╗
╚═╝     ╚═╝ ╚═════╝ ╚═════╝     ╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝╚══════╝
${Colors.RESET}`);
        
        // Two column layout
        const leftColumn = this.renderMap(viewport, player);
        const rightColumn = this.renderPlayerStatus(player) + 
                           (monster ? this.renderCombatInfo(player, monster) : '') +
                           (showInventory ? this.renderInventory(player) : this.renderControls());
        
        // Split into lines for side-by-side rendering
        const leftLines = leftColumn.split('\n');
        const rightLines = rightColumn.split('\n');
        const maxLines = Math.max(leftLines.length, rightLines.length);
        
        // Calculate consistent left column width from config
        const config = GameConfig.get();
        const LEFT_COLUMN_WIDTH = config.ui.leftColumnWidth;
        
        for (let i = 0; i < maxLines; i++) {
            const left = leftLines[i] || '';
            const right = rightLines[i] || '';
            
            // Strip ANSI codes to calculate actual display width
            const leftStripped = left.replace(/\x1b\[[0-9;]*m/g, '');
            const padding = Math.max(0, LEFT_COLUMN_WIDTH - leftStripped.length);
            
            console.log(left + ' '.repeat(padding) + right);
        }
        
        console.log(this.renderMessages());
    }
    
    renderGameOver(player) {
        this.clearScreen();
        
        console.log(`${Colors.BOLD}${Colors.RED}
  ▄▄▄▄▄▄▄▄▄▄▄  ▄▄▄▄▄▄▄▄▄▄▄  ▄▄       ▄▄  ▄▄▄▄▄▄▄▄▄▄▄       ▄▄▄▄▄▄▄▄▄▄▄  ▄               ▄  ▄▄▄▄▄▄▄▄▄▄▄  ▄▄▄▄▄▄▄▄▄▄▄ 
 ▐░░░░░░░░░░░▌▐░░░░░░░░░░░▌▐░░▌     ▐░░▌▐░░░░░░░░░░░▌     ▐░░░░░░░░░░░▌▐░▌             ▐░▌▐░░░░░░░░░░░▌▐░░░░░░░░░░░▌
 ▐░█▀▀▀▀▀▀▀▀▀ ▐░█▀▀▀▀▀▀▀█░▌▐░▌░▌   ▐░▐░▌▐░█▀▀▀▀▀▀▀▀▀      ▐░█▀▀▀▀▀▀▀█░▌▐░▌             ▐░▌▐░█▀▀▀▀▀▀▀▀▀ ▐░█▀▀▀▀▀▀▀█░▌
 ▐░▌          ▐░▌       ▐░▌▐░▌▐░▌ ▐░▌▐░▌▐░▌               ▐░▌       ▐░▌▐░▌             ▐░▌▐░▌          ▐░▌       ▐░▌
 ▐░▌ ▄▄▄▄▄▄▄▄ ▐░█▄▄▄▄▄▄▄█░▌▐░▌ ▐░▐░▌ ▐░▌▐░█▄▄▄▄▄▄▄▄▄      ▐░▌       ▐░▌▐░▌             ▐░▌▐░█▄▄▄▄▄▄▄▄▄ ▐░█▄▄▄▄▄▄▄█░▌
 ▐░▌▐░░░░░░░░▌▐░░░░░░░░░░░▌▐░▌  ▐░▌  ▐░▌▐░░░░░░░░░░░▌     ▐░▌       ▐░▌▐░▌             ▐░▌▐░░░░░░░░░░░▌▐░░░░░░░░░░░▌
 ▐░▌ ▀▀▀▀▀▀█░▌▐░█▀▀▀▀▀▀▀█░▌▐░▌   ▀   ▐░▌▐░█▀▀▀▀▀▀▀▀▀      ▐░▌       ▐░▌▐░▌             ▐░▌▐░█▀▀▀▀▀▀▀▀▀ ▐░█▀▀▀▀█░█▀▀ 
 ▐░▌       ▐░▌▐░▌       ▐░▌▐░▌       ▐░▌▐░▌               ▐░▌       ▐░▌▐░▌             ▐░▌▐░▌          ▐░▌     ▐░▌  
 ▐░█▄▄▄▄▄▄▄█░▌▐░▌       ▐░▌▐░▌       ▐░▌▐░█▄▄▄▄▄▄▄▄▄      ▐░█▄▄▄▄▄▄▄█░▌▐░█▄▄▄▄▄▄▄▄▄▄▄▄▄█░▌▐░█▄▄▄▄▄▄▄▄▄ ▐░▌      ▐░▌ 
 ▐░░░░░░░░░░░▌▐░▌       ▐░▌▐░▌       ▐░▌▐░░░░░░░░░░░▌     ▐░░░░░░░░░░░▌▐░░░░░░░░░░░░░░░░░▌▐░░░░░░░░░░░▌▐░▌       ▐░▌
  ▀▀▀▀▀▀▀▀▀▀▀  ▀         ▀  ▀         ▀  ▀▀▀▀▀▀▀▀▀▀▀       ▀▀▀▀▀▀▀▀▀▀▀  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  ▀▀▀▀▀▀▀▀▀▀▀  ▀         ▀ 
${Colors.RESET}`);
        
        const status = player.getStatus();
        const distance = Math.floor(Math.sqrt(status.position.x ** 2 + status.position.y ** 2));
        
        console.log(`\n${Colors.BOLD}${Colors.BRIGHT_WHITE}═══ FINAL STATS ═══${Colors.RESET}\n`);
        console.log(`${Colors.YELLOW}Level:${Colors.RESET} ${status.level}`);
        console.log(`${Colors.CYAN}Total XP:${Colors.RESET} ${status.xp}`);
        console.log(`${Colors.BRIGHT_YELLOW}Gold:${Colors.RESET} ${status.gold} coins`);
        console.log(`${Colors.RED}Final HP:${Colors.RESET} ${status.hp}/${status.maxHp}`);
        console.log(`${Colors.MAGENTA}Attack:${Colors.RESET} ${status.attack} | ${Colors.MAGENTA}Strength:${Colors.RESET} ${status.strength} | ${Colors.BLUE}Defense:${Colors.RESET} ${status.defense}`);
        console.log(`${Colors.CYAN}Final Position:${Colors.RESET} (${status.position.x}, ${status.position.y})`);
        console.log(`${Colors.BRIGHT_MAGENTA}Distance Traveled:${Colors.RESET} ${distance} tiles from spawn`);
        
        // Show equipped weapon
        const weapon = player.getEquippedWeapon();
        if (weapon) {
            console.log(`${Colors.BRIGHT_WHITE}Weapon:${Colors.RESET} ${weapon.name}`);
        }
        
        console.log(`\n${Colors.GRAY}Press any key to return to main menu or Ctrl+C to quit${Colors.RESET}`);
    }
}

module.exports = UI;
