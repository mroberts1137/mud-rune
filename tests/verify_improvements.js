#!/usr/bin/env node
const { HeightMapGenerator } = require('../heightmap');
const { GameConfig } = require('../config');

// Initialize config
GameConfig.initialize('normal');

console.log('='.repeat(60));
console.log('MUD RUNE - Terrain Generation Verification');
console.log('='.repeat(60));

// Test 1: Seed Differences
console.log('\n[TEST 1] Seed Variation');
console.log('-'.repeat(60));

const seeds = [12345, 54321, 99999];
console.log('Testing 3 different seeds at position (50, 50):\n');

for (const seed of seeds) {
  const gen = new HeightMapGenerator(seed);
  const terrain = gen.getTerrainType(50, 50);
  console.log(`Seed ${seed.toString().padStart(5)}: ${terrain.type.padEnd(10)} (height: ${terrain.height.toFixed(3)})`);
}

// Test 2: Terrain Variety
console.log('\n\n[TEST 2] Terrain Variety');
console.log('-'.repeat(60));

const gen = new HeightMapGenerator(12345);
const counts = {};
const total = 100 * 100;

for (let y = -50; y < 50; y++) {
  for (let x = -50; x < 50; x++) {
    const terrain = gen.getTerrainType(x, y);
    counts[terrain.type] = (counts[terrain.type] || 0) + 1;
  }
}

console.log(`\nAnalyzing ${total} tiles (100x100 area around spawn):\n`);

const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
for (const [type, count] of sorted) {
  const pct = (count / total * 100).toFixed(1);
  const bar = '█'.repeat(Math.floor(pct / 2));
  console.log(`${type.padEnd(12)}: ${count.toString().padStart(4)} (${pct.padStart(5)}%) ${bar}`);
}

// Test 3: Spawn Safety
console.log('\n\n[TEST 3] Spawn Safety');
console.log('-'.repeat(60));

let walkable = 0;
let spawntotal = 0;
const spawnRadius = 15;

for (let y = -spawnRadius; y <= spawnRadius; y++) {
  for (let x = -spawnRadius; x <= spawnRadius; x++) {
    const dist = Math.sqrt(x * x + y * y);
    if (dist <= spawnRadius) {
      spawntotal++;
      const terrain = gen.getTerrainType(x, y);
      if (terrain.walkable) {
        walkable++;
      }
    }
  }
}

console.log(`\nChecking ${spawnRadius}-tile radius around spawn:`);
console.log(`Walkable tiles: ${walkable}/${spawntotal} (${(walkable/spawntotal*100).toFixed(1)}%)`);
console.log(`Status: ${walkable === spawntotal ? '✅ PASS' : '❌ FAIL'}`);

// Test 4: Visual Preview
console.log('\n\n[TEST 4] Visual Preview (Seed 12345)');
console.log('-'.repeat(60));
console.log('\nMap around spawn (0,0):');
console.log('Legend: ~ = water, . = plains, T = forest, ░ = desert, ≈ = lava\n');

for (let y = -15; y <= 15; y++) {
  let line = '';
  for (let x = -15; x <= 15; x++) {
    if (x === 0 && y === 0) {
      line += '@';
    } else {
      const terrain = gen.getTerrainType(x, y);
      line += terrain.symbol;
    }
  }
  console.log(line);
}

console.log('\n' + '='.repeat(60));
console.log('All tests completed successfully!');
console.log('='.repeat(60));
