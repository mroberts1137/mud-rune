#!/usr/bin/env node

const { GameConfig } = require('./config');
const GameMap = require('./map');

// Initialize config
GameConfig.initialize('normal');

console.log('Testing Town Placement\n');
console.log('======================\n');

const seed = 12345;
const map = new GameMap(seed);

console.log(`Seed: ${seed}`);
console.log(`Town locations:\n`);

// Show the town locations
map.structureGenerator.townLocations.forEach((loc, i) => {
  const dist = Math.round(Math.sqrt(loc.x * loc.x + loc.y * loc.y));
  console.log(`  ${i + 1}. (${loc.x}, ${loc.y}) - Distance: ${dist} tiles`);
});

console.log('\n=== Checking spawn area ===\n');

// Check if there's a town at spawn
let foundTownNearSpawn = false;
for (let y = -20; y <= 20; y++) {
  for (let x = -20; x <= 20; x++) {
    const tile = map.getTile(x, y);
    if (tile.type.includes('town')) {
      foundTownNearSpawn = true;
      console.log(`Found town tile at (${x}, ${y}): ${tile.type}`);
      break;
    }
  }
  if (foundTownNearSpawn) break;
}

if (!foundTownNearSpawn) {
  console.log('✓ No town at spawn (0,0) - good for gameplay!');
} else {
  console.log('⚠ Town found near spawn - might be too easy');
}

console.log('\n=== Testing closest town ===\n');

// Find closest town to spawn
let closestTown = null;
let closestDist = Infinity;

for (const loc of map.structureGenerator.townLocations) {
  const dist = Math.sqrt(loc.x * loc.x + loc.y * loc.y);
  if (dist < closestDist) {
    closestDist = dist;
    closestTown = loc;
  }
}

if (closestTown) {
  console.log(`Closest town to spawn:`);
  console.log(`  Position: (${closestTown.x}, ${closestTown.y})`);
  console.log(`  Distance: ${Math.round(closestDist)} tiles`);
  console.log(`  Direction: ${getDirection(0, 0, closestTown.x, closestTown.y)}`);
}

console.log('\n=== Testing town distribution ===\n');

// Check town distribution
const quadrants = {
  'NE': 0, 'NW': 0, 'SE': 0, 'SW': 0
};

for (const loc of map.structureGenerator.townLocations) {
  const quad = (loc.x >= 0 ? 'E' : 'W') + (loc.y >= 0 ? 'S' : 'N');
  quadrants[quad.split('').reverse().join('')]++;
}

console.log('Town distribution by quadrant:');
Object.entries(quadrants).forEach(([quad, count]) => {
  console.log(`  ${quad}: ${count} towns`);
});

// Helper function to get direction
function getDirection(fromX, fromY, toX, toY) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  
  if (angle >= -22.5 && angle < 22.5) return 'East';
  if (angle >= 22.5 && angle < 67.5) return 'Southeast';
  if (angle >= 67.5 && angle < 112.5) return 'South';
  if (angle >= 112.5 && angle < 157.5) return 'Southwest';
  if (angle >= 157.5 || angle < -157.5) return 'West';
  if (angle >= -157.5 && angle < -112.5) return 'Northwest';
  if (angle >= -112.5 && angle < -67.5) return 'North';
  if (angle >= -67.5 && angle < -22.5) return 'Northeast';
  return 'Unknown';
}

console.log('\n✓ Town placement test complete!');
