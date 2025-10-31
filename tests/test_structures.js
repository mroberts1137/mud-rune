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
console.log(`Chunk size: ${generator.chunkSize} tiles`);
console.log(`Town chance per chunk: ${(generator.townChancePerChunk * 100)}%\n`);

// Test chunk-based generation by exploring different chunks
console.log('=== Testing chunk-based town generation ===\n');

const testChunks = [
  [0, 0],     // Origin chunk
  [100, 0],   // Next chunk east
  [0, 100],   // Next chunk south
  [-100, 0],  // Next chunk west
  [200, 200], // Far chunk
  [50, 50],   // Middle of origin chunk
];

let townsFound = 0;
const foundTowns = [];

testChunks.forEach(([x, y]) => {
  const chunk = generator.getChunkCoords(x, y);
  const town = generator.shouldGenerateTown(x, y);
  
  if (town && !foundTowns.find(t => t.x === town.x && t.y === town.y)) {
    townsFound++;
    foundTowns.push(town);
    console.log(`✓ Town found in chunk (${chunk.chunkX}, ${chunk.chunkY}): "${town.name}"`);
    console.log(`  - Position: (${town.x}, ${town.y})`);
    console.log(`  - Distance from origin: ${Math.round(Math.sqrt(town.x * town.x + town.y * town.y))}`);
  } else if (!town) {
    console.log(`  No town in chunk (${chunk.chunkX}, ${chunk.chunkY})`);
  }
});

console.log(`\nTotal unique towns found: ${townsFound}`);

// Test a specific town if we found one
const firstTown = foundTowns[0];

console.log('\n=== Testing town tiles ===\n');

// Use the first town we found
if (firstTown) {
  const town = firstTown;
  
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
