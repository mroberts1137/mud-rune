#!/usr/bin/env node

// Test the random generation for chunks

const seed = 12345;

console.log('Testing Random Generation for Chunks\n');
console.log('====================================\n');

// Test 25 chunks
for (let chunkY = -2; chunkY <= 2; chunkY++) {
  for (let chunkX = -2; chunkX <= 2; chunkX++) {
    let hash = Math.abs((chunkX * 73856093) ^ (chunkY * 19349663) ^ (seed * 83492791));
    hash = (hash >>> 0) % 2147483647;
    const randValue = (hash % 100) / 100;
    
    const hasRoom = randValue < 0.9 ? '✓' : '✗';
    console.log(`Chunk (${chunkX}, ${chunkY}): hash=${hash.toString().padStart(10)}, rand=${randValue.toFixed(3)}, spawn@90%=${hasRoom}`);
  }
}

console.log('\nTesting with higher threshold (0.9):');
let townCount = 0;
for (let chunkY = -2; chunkY <= 2; chunkY++) {
  for (let chunkX = -2; chunkX <= 2; chunkX++) {
    let hash = Math.abs((chunkX * 73856093) ^ (chunkY * 19349663) ^ (seed * 83492791));
    hash = (hash >>> 0) % 2147483647;
    const randValue = (hash % 100) / 100;
    
    if (randValue < 0.9) {
      townCount++;
    }
  }
}

console.log(`Towns would spawn in: ${townCount}/25 chunks (expected ~22-23)`);
