#!/usr/bin/env node

const { GameConfig } = require('./config');
const GameMap = require('./map');

GameConfig.initialize('normal');

console.log('Verifying Town Generation Works\n');
console.log('================================\n');

const seed = 12345;
const map = new GameMap(seed);

console.log(`Seed: ${seed}`);
console.log(`Town chance: ${map.structureGenerator.townChancePerChunk * 100}%\n`);

// Test by actually calling shouldGenerateTown (which checks adjacent chunks too)
const testPositions = [
  [0, 0],
  [50, 50],
  [150, 50],  // Chunk (1, 0)
  [147, 36],  // Exact town position from debug
];

console.log('Testing specific positions:\n');

testPositions.forEach(([x, y]) => {
  const town = map.structureGenerator.shouldGenerateTown(x, y);
  const chunk = map.structureGenerator.getChunkCoords(x, y);
  
  if (town) {
    console.log(`✓ Position (${x}, ${y}) chunk (${chunk.chunkX}, ${chunk.chunkY}) - Found town: ${town.name}`);
  } else {
    console.log(`  Position (${x}, ${y}) chunk (${chunk.chunkX}, ${chunk.chunkY}) - No town`);
  }
});

console.log('\n=== Using getTile (full integration test) ===\n');

// Test using the full map.getTile which is what the game uses
const tile1 = map.getTile(147, 36);
console.log(`Tile at (147, 36): ${tile1.type} - ${tile1.description}`);

const tile2 = map.getTile(0, 0);
console.log(`Tile at (0, 0): ${tile2.type} - ${tile2.description}`);

console.log('\n✓ Verification complete!');
