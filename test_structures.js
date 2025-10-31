#!/usr/bin/env node

const { GameConfig } = require('./config');
const { StructureGenerator } = require('./structures');

// Initialize config
GameConfig.initialize('normal');

console.log('Testing Structure Generation System\n');
console.log('===================================\n');

const seed = 12345;
const generator = new StructureGenerator(seed);

console.log(`Seed: ${seed}`);
console.log(`Number of pre-generated town locations: ${generator.townLocations.length}\n`);

// Show all town locations
console.log('Town locations (randomly placed):\n');
generator.townLocations.slice(0, 10).forEach((loc, i) => {
  const dist = Math.round(Math.sqrt(loc.x * loc.x + loc.y * loc.y));
  console.log(`  Town ${i + 1}: (${loc.x}, ${loc.y}) - Distance from origin: ${dist}`);
});

console.log('\n=== Testing town generation ===\n');

// Test generation at actual town locations
const firstTownLoc = generator.townLocations[0];
if (firstTownLoc) {
  const town = generator.shouldGenerateTown(firstTownLoc.x, firstTownLoc.y);
  
  if (town) {
    console.log(`✓ Town generated: "${town.name}"`);
    console.log(`  - Position: (${town.x}, ${town.y})`);
    console.log(`  - Tiles: ${town.tiles.length}`);
    console.log(`  - Buildings: ${town.buildings.length}`);
    console.log(`  - Entrances: ${town.entrances.length}`);
  }
}

console.log('\n=== Testing town tiles ===\n');

// Use the first town we already generated
if (firstTownLoc) {
  const town = generator.shouldGenerateTown(firstTownLoc.x, firstTownLoc.y);
  
  if (town) {
    console.log(`Town: ${town.name}`);
    console.log(`Center: (${town.x}, ${town.y})`);
    
    // Count tile types
    const tileCounts = {};
    town.tiles.forEach(tile => {
      tileCounts[tile.type] = (tileCounts[tile.type] || 0) + 1;
    });
    
    console.log('\nTile types:');
    Object.entries(tileCounts).forEach(([type, count]) => {
      console.log(`  ${type}: ${count}`);
    });
    
    // Find shop and inn
    const shopTile = town.tiles.find(t => t.type === 'shop_entrance');
    const innTile = town.tiles.find(t => t.type === 'inn_entrance');
    
    if (shopTile) {
      console.log(`\n✓ Shop found at (${shopTile.x}, ${shopTile.y})`);
      console.log(`  Symbol: ${shopTile.symbol}`);
      console.log(`  Interact: ${shopTile.interact}`);
      console.log(`  Type: ${shopTile.interactType}`);
    } else {
      console.log('\n❌ Shop entrance NOT found!');
    }
    
    if (innTile) {
      console.log(`\n✓ Inn found at (${innTile.x}, ${innTile.y})`);
      console.log(`  Symbol: ${innTile.symbol}`);
      console.log(`  Interact: ${innTile.interact}`);
      console.log(`  Type: ${innTile.interactType}`);
    } else {
      console.log('\n❌ Inn entrance NOT found!');
    }
    
    // Check for shop/inn walls
    const shopWalls = town.tiles.filter(t => t.type === 'shop_wall').length;
    const innWalls = town.tiles.filter(t => t.type === 'inn_wall').length;
    console.log(`\nShop walls: ${shopWalls}, Inn walls: ${innWalls}`);
    
    console.log('\n=== Testing structure tile lookup ===\n');
    
    // Test tile lookup
    const testTile = town.tiles[0];
    const found = generator.getStructureTileAt(testTile.x, testTile.y);
    
    if (found) {
      console.log(`✓ Tile lookup working`);
      console.log(`  Position: (${testTile.x}, ${testTile.y})`);
      console.log(`  Type: ${found.tile.type}`);
      console.log(`  Structure: ${found.structure.name}`);
    }
  }
}

console.log('\n✓ Structure generation test complete!');
