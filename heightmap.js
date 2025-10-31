/**
 * Height Map Generator
 * 
 * Generates realistic terrain using fractal noise and temperature systems.
 * Creates varied biomes with height-based terrain types and temperature zones.
 * 
 * @module heightmap
 */

const { Random, distance } = require('./utils');
const { GameConfig } = require('./config');

/**
 * Generates terrain using height maps and temperature
 * @class
 */
class HeightMapGenerator {
  /**
   * Create a height map generator
   * @param {number} seed - World seed for deterministic generation
   */
  constructor(seed) {
    this.seed = seed;
    this.cache = new Map(); // Cache generated values
    
    // Load configuration from config system
    this.loadConfig();
  }
  
  loadConfig() {
    const config = GameConfig.get();
    const terrain = config.world.terrain;
    
    // Noise parameters
    this.scale = terrain.scale;
    this.octaves = terrain.octaves;
    this.persistence = terrain.persistence;
    this.lacunarity = terrain.lacunarity;
    this.redistribution = terrain.redistribution;
    
    // Terrain thresholds
    this.thresholds = terrain.thresholds;
    
    // Temperature settings
    this.temperatureScale = terrain.temperature.scale;
    this.temperatureOctaves = terrain.temperature.octaves;
    this.temperatureNoiseWeight = terrain.temperature.noiseWeight;
    this.temperatureLatitudeWeight = terrain.temperature.latitudeWeight;
    this.hotThreshold = terrain.temperature.hotThreshold;
    
    // Spawn protection
    this.spawnProtectionRadius = terrain.spawnProtectionRadius;
    this.spawnMinHeight = terrain.spawnMinHeight;
    this.spawnMaxHeight = terrain.spawnMaxHeight;
  }
  
  // Generate smooth noise value at given coordinates
  noise2D(x, y, seed = 0) {
    // Improved noise function with gradient-based interpolation
    const hash = (x, y, seed) => {
      let h = seed + x * 374761393 + y * 668265263;
      h = (h ^ (h >> 13)) * 1274126177;
      h = (h ^ (h >> 16)) >>> 0;
      // Return value between -1 and 1
      return (h / 2147483648) - 1;
    };
    
    // Get integer coordinates
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = x0 + 1;
    const y1 = y0 + 1;
    
    // Get fractional parts
    const fx = x - x0;
    const fy = y - y0;
    
    // Smooth the fractional parts (fade function)
    const sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    const sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    
    // Get gradient values at corners
    const n00 = hash(x0, y0, seed);
    const n10 = hash(x1, y0, seed);
    const n01 = hash(x0, y1, seed);
    const n11 = hash(x1, y1, seed);
    
    // Bilinear interpolation
    const nx0 = n00 * (1 - sx) + n10 * sx;
    const nx1 = n01 * (1 - sx) + n11 * sx;
    const value = nx0 * (1 - sy) + nx1 * sy;
    
    // Normalize to 0-1 range
    return (value + 1) / 2;
  }
  
  // Generate fractal noise (multiple octaves)
  fractalNoise(x, y, scale, octaves, persistence, lacunarity, seed = 0) {
    let value = 0;
    let amplitude = 1;
    let frequency = scale;
    let maxValue = 0;
    
    for (let i = 0; i < octaves; i++) {
      value += this.noise2D(x * frequency, y * frequency, seed + i * 1000) * amplitude;
      maxValue += amplitude;
      amplitude *= persistence;
      frequency *= lacunarity;
    }
    
    return value / maxValue; // Normalize to 0-1
  }
  
  // Get height value at world coordinates
  getHeight(x, y) {
    const key = `${x},${y}`;
    
    if (this.cache.has(key)) {
      return this.cache.get(key);
    }
    
    // Generate height using fractal noise
    const height = this.fractalNoise(
      x, y, 
      this.scale, 
      this.octaves, 
      this.persistence, 
      this.lacunarity, 
      this.seed
    );
    
    // Apply redistribution curve for better terrain variety
    const redistributed = Math.pow(height, this.redistribution);
    
    this.cache.set(key, redistributed);
    return redistributed;
  }
  
  // Get temperature value at world coordinates
  getTemperature(x, y) {
    const key = `temp_${x},${y}`;
    
    if (this.cache.has(key)) {
      return this.cache.get(key);
    }
    
    // Generate temperature primarily from noise, not latitude
    // This creates varied temperature zones independent of Y coordinate
    const tempNoise = this.fractalNoise(
      x, y,
      this.temperatureScale,
      this.temperatureOctaves,
      0.5,
      2.0,
      this.seed + 5000
    );
    
    // Optional: Add slight latitude influence
    const latitudeFactor = 1.0 - Math.min(Math.abs(y / 500), 1.0);
    
    // Combine noise and latitude based on config
    const temperature = tempNoise * this.temperatureNoiseWeight + 
                       latitudeFactor * this.temperatureLatitudeWeight;
    
    this.cache.set(key, temperature);
    return temperature;
  }
  
  // Get terrain type based on height and temperature
  getTerrainType(x, y) {
    let height = this.getHeight(x, y);
    const temperature = this.getTemperature(x, y);
    
    // Spawn protection: ensure walkable terrain near origin
    const distFromSpawn = distance(0, 0, x, y);
    if (distFromSpawn < this.spawnProtectionRadius) {
      // Force height to walkable range
      height = Math.max(this.spawnMinHeight, Math.min(this.spawnMaxHeight, height));
    }
    
    // Water/Lava determination
    if (height < this.thresholds.shallowWater) {
      // Deep water or lava based on temperature
      if (temperature > this.hotThreshold) {
        return {
          type: 'lava',
          symbol: '≈',
          walkable: true, // But damages
          description: 'Lava',
          height: height,
          temperature: temperature
        };
      } else {
        return {
          type: 'water',
          symbol: '~',
          walkable: false,
          description: height < this.thresholds.deepWater ? 'Deep Water' : 'Water',
          height: height,
          temperature: temperature
        };
      }
    }
    
    // Beach/Desert
    if (height < this.thresholds.beach) {
      if (temperature > this.hotThreshold) {
        return {
          type: 'desert',
          symbol: '░',
          walkable: true,
          description: 'Desert',
          height: height,
          temperature: temperature
        };
      } else {
        return {
          type: 'beach',
          symbol: '.',
          walkable: true,
          description: 'Beach',
          height: height,
          temperature: temperature
        };
      }
    }
    
    // Plains/Savanna
    if (height < this.thresholds.plains) {
      if (temperature > this.hotThreshold) {
        return {
          type: 'savanna',
          symbol: '"',
          walkable: true,
          description: 'Savanna',
          height: height,
          temperature: temperature
        };
      } else {
        return {
          type: 'plains',
          symbol: ' ',
          walkable: true,
          description: 'Plains',
          height: height,
          temperature: temperature
        };
      }
    }
    
    // Forest/Jungle
    if (height < this.thresholds.forest) {
      if (temperature > this.hotThreshold) {
        return {
          type: 'jungle',
          symbol: '♣',
          walkable: true,
          description: 'Jungle',
          height: height,
          temperature: temperature
        };
      } else {
        return {
          type: 'forest',
          symbol: 'T',
          walkable: true,
          description: 'Forest',
          height: height,
          temperature: temperature
        };
      }
    }
    
    // Hills
    if (height < this.thresholds.hills) {
      return {
        type: 'hills',
        symbol: 'n',
        walkable: true,
        description: 'Hills',
        height: height,
        temperature: temperature
      };
    }
    
    // Mountains
    if (height < this.thresholds.mountains) {
      return {
        type: 'mountain',
        symbol: '^',
        walkable: false,
        description: 'Mountain',
        height: height,
        temperature: temperature
      };
    }
    
    // Peaks (snow-capped)
    return {
      type: 'peak',
      symbol: '▲',
      walkable: false,
      description: 'Mountain Peak',
      height: height,
      temperature: temperature
    };
  }
  
  // Clear cache to free memory
  clearCache() {
    this.cache.clear();
  }
  
  // Clear old cached values to prevent memory bloat
  pruneCache(centerX, centerY, radius = 100) {
    for (const [key, value] of this.cache.entries()) {
      if (key.startsWith('temp_')) {
        const coords = key.substring(5).split(',');
        const x = parseInt(coords[0]);
        const y = parseInt(coords[1]);
        if (Math.abs(x - centerX) > radius || Math.abs(y - centerY) > radius) {
          this.cache.delete(key);
        }
      } else {
        const coords = key.split(',');
        const x = parseInt(coords[0]);
        const y = parseInt(coords[1]);
        if (Math.abs(x - centerX) > radius || Math.abs(y - centerY) > radius) {
          this.cache.delete(key);
        }
      }
    }
  }
}

module.exports = { HeightMapGenerator };
