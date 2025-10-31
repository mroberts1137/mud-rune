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
console.log(`Town spacing: ${generator.townSpacing} tiles\n`);

// Test town generation at expected locations
const testLocations = [
  [0, 0],
  [100, 0],
  [0, 100],
  [-100, 0],
  [0, -100],
  [200, 200]
];

console.log('Testing town generation at key locations:\n');

testLocations.forEach(([x, y]) => {
  const town = generator.shouldGenerateTown(x, y);
  
  if (town) {
    console.log(`✓ Town found near (${x}, ${y}): "${town.name}"`);
    console.log(`  - Position: (${town.x}, ${town.y})`);
    console.log(`  - Tiles: ${town.tiles.length}`);
    console.log(`  - Buildings: ${town.buildings.length}`);
    console.log(`  - Entrances: ${town.entrances.length}`);
  } else {
    console.log(`  No town at (${x}, ${y})`);
  }
});

console.log('\n=== Testing town tiles ===\n');

// Get a town and check its tiles
const town = generator.shouldGenerateTown(0, 0);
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
  }
  
  if (innTile) {
    console.log(`\n✓ Inn found at (${innTile.x}, ${innTile.y})`);
    console.log(`  Symbol: ${innTile.symbol}`);
    console.log(`  Interact: ${innTile.interact}`);
  }
}

console.log('\n=== Testing structure tile lookup ===\n');

// Test tile lookup
if (town) {
  const testTile = town.tiles[0];
  const found = generator.getStructureTileAt(testTile.x, testTile.y);
  
  if (found) {
    console.log(`✓ Tile lookup working`);
    console.log(`  Position: (${testTile.x}, ${testTile.y})`);
    console.log(`  Type: ${found.tile.type}`);
    console.log(`  Structure: ${found.structure.name}`);
  }
}

console.log('\n✓ Structure generation test complete!');
