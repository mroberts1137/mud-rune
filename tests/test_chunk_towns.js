#!/usr/bin/env node

const { GameConfig } = require('./config');
const GameMap = require('./map');

// Initialize config
GameConfig.initialize('normal');

console.log('Testing Chunk-Based Town Generation\n');
console.log('====================================\n');

const seed = 12345;
const map = new GameMap(seed);

console.log(`Seed: ${seed}`);
console.log(`Chunk size: ${map.structureGenerator.chunkSize} tiles`);
console.log(`Town chance per chunk: ${(map.structureGenerator.townChancePerChunk * 100)}%\n`);

// Explore a larger area to find towns
console.log('Exploring chunks in a 7x7 grid around origin:\n');

const chunkSize = map.structureGenerator.chunkSize;
const townsFound = [];

for (let chunkY = -3; chunkY <= 3; chunkY++) {
  for (let chunkX = -3; chunkX <= 3; chunkX++) {
    // Check center of each chunk
    const x = chunkX * chunkSize + 50;
    const y = chunkY * chunkSize + 50;
    
    const town = map.structureGenerator.shouldGenerateTown(x, y);
    
    if (town) {
      // Check if we already found this town
      const alreadyFound = townsFound.find(t => t.x === town.x && t.y === town.y);
      if (!alreadyFound) {
        townsFound.push(town);
        const dist = Math.round(Math.sqrt(town.x * town.x + town.y * town.y));
        console.log(`✓ Town "${town.name}" at (${town.x}, ${town.y}), chunk (${chunkX}, ${chunkY}), distance: ${dist}`);
      }
    }
  }
}

console.log(`\nTotal towns found: ${townsFound.length}`);
console.log(`Checked chunks: ${map.structureGenerator.checkedChunks.size}`);

// Show distribution
if (townsFound.length > 0) {
  console.log('\n=== Town Distribution ===\n');
  
  let closestDist = Infinity;
  let furthestDist = 0;
  
  townsFound.forEach(town => {
    const dist = Math.sqrt(town.x * town.x + town.y * town.y);
    if (dist < closestDist) closestDist = dist;
    if (dist > furthestDist) furthestDist = dist;
  });
  
  console.log(`Closest town: ${Math.round(closestDist)} tiles from origin`);
  console.log(`Furthest town: ${Math.round(furthestDist)} tiles from origin`);
  
  // Check minimum distance between towns
  console.log('\n=== Distance Between Towns ===\n');
  
  let minDistBetween = Infinity;
  for (let i = 0; i < townsFound.length; i++) {
    for (let j = i + 1; j < townsFound.length; j++) {
      const dist = Math.sqrt(
        Math.pow(townsFound[i].x - townsFound[j].x, 2) + 
        Math.pow(townsFound[i].y - townsFound[j].y, 2)
      );
      if (dist < minDistBetween) {
        minDistBetween = dist;
      }
    }
  }
  
  if (townsFound.length > 1) {
    console.log(`Minimum distance between towns: ${Math.round(minDistBetween)} tiles`);
    console.log(`(Should be >= ${map.structureGenerator.minTownDistance})`);
  }
  
  // Test shop and inn generation
  console.log('\n=== Testing First Town ===\n');
  
  const firstTown = townsFound[0];
  const shopTile = firstTown.tiles.find(t => t.type === 'shop_entrance');
  const innTile = firstTown.tiles.find(t => t.type === 'inn_entrance');
  
  console.log(`Town: ${firstTown.name}`);
  console.log(`Tiles: ${firstTown.tiles.length}`);
  console.log(`Shop: ${shopTile ? '✓' : '✗'}`);
  console.log(`Inn: ${innTile ? '✓' : '✗'}`);
}

console.log('\n✓ Chunk-based town test complete!');
