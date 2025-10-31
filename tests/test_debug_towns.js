#!/usr/bin/env node

const { GameConfig } = require('./config');
const GameMap = require('./map');

// Initialize config
GameConfig.initialize('normal');

console.log('Debug Town Generation\n');
console.log('=====================\n');

const seed = 12345;
const map = new GameMap(seed);

const config = GameConfig.get();
console.log(`Config values:`);
console.log(`  chunkSize: ${config.structures.chunkSize}`);
console.log(`  townChancePerChunk: ${config.structures.townChancePerChunk}`);
console.log(`  minTownDistance: ${config.structures.minTownDistance}`);

console.log(`\nGenerator values:`);
console.log(`  chunkSize: ${map.structureGenerator.chunkSize}`);
console.log(`  townChancePerChunk: ${map.structureGenerator.townChancePerChunk}`);
console.log(`  minTownDistance: ${map.structureGenerator.minTownDistance}`);

console.log('\n=== Testing chunk generation with debug ===\n');

// Test a few chunks with debug output enabled
const testChunks = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]];

testChunks.forEach(([chunkX, chunkY]) => {
  const x = chunkX * 100 + 50;
  const y = chunkY * 100 + 50;
  
  console.log(`\nTesting position (${x}, ${y}) in chunk (${chunkX}, ${chunkY}):`);
  
  // Enable debug
  const town = map.structureGenerator.generateTownForChunk(chunkX, chunkY, true);
  
  if (town && town.town) {
    console.log(`  ✓ Town created: ${town.town.name} at (${town.x}, ${town.y})`);
  } else {
    console.log(`  No town in this chunk`);
  }
});

console.log('\n=== Now test with higher spawn rate ===\n');

// Temporarily change the config
config.structures.townChancePerChunk = 0.9;
const map2 = new GameMap(seed + 1);

console.log(`New chance: ${map2.structureGenerator.townChancePerChunk}`);

let townsFound = 0;
for (let cy = -2; cy <= 2; cy++) {
  for (let cx = -2; cx <= 2; cx++) {
    const town = map2.structureGenerator.generateTownForChunk(cx, cy, false);
    if (town && town.town) {
      townsFound++;
    }
  }
}

console.log(`Towns found with 90% chance: ${townsFound}/25 chunks`);
