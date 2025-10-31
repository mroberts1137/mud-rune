// Height map generation for terrain
const { Random } = require('./utils');

class HeightMapGenerator {
  constructor(seed) {
    this.seed = seed;
    this.cache = new Map(); // Cache generated values
    
    // Configuration
    this.scale = 0.05; // Zoom level of the noise
    this.octaves = 4; // Number of noise layers
    this.persistence = 0.5; // How much each octave contributes
    this.lacunarity = 2.0; // How much detail is added with each octave
    
    // Terrain thresholds (can be configured)
    this.thresholds = {
      deepWater: 0.2,
      shallowWater: 0.35,
      beach: 0.4,
      plains: 0.55,
      forest: 0.65,
      hills: 0.75,
      mountains: 0.85,
      peaks: 1.0
    };
    
    // Temperature settings
    this.temperatureScale = 0.03;
    this.temperatureOctaves = 2;
  }
  
  // Generate smooth noise value at given coordinates
  noise2D(x, y, seed = 0) {
    // Simple pseudo-random noise function
    const hash = (x, y, seed) => {
      let h = seed + x * 374761393 + y * 668265263;
      h = (h ^ (h >> 13)) * 1274126177;
      return ((h ^ (h >> 16)) >>> 0) / 4294967296;
    };
    
    // Get integer coordinates
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = x0 + 1;
    const y1 = y0 + 1;
    
    // Get fractional parts
    const fx = x - x0;
    const fy = y - y0;
    
    // Smooth the fractional parts
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    
    // Get noise values at corners
    const n00 = hash(x0, y0, seed);
    const n10 = hash(x1, y0, seed);
    const n01 = hash(x0, y1, seed);
    const n11 = hash(x1, y1, seed);
    
    // Bilinear interpolation
    const nx0 = n00 * (1 - sx) + n10 * sx;
    const nx1 = n01 * (1 - sx) + n11 * sx;
    return nx0 * (1 - sy) + nx1 * sy;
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
    
    // Apply redistribution to create more interesting terrain
    // This pushes values toward extremes, creating more defined features
    const redistributed = Math.pow(height, 1.5);
    
    this.cache.set(key, redistributed);
    return redistributed;
  }
  
  // Get temperature value at world coordinates
  getTemperature(x, y) {
    const key = `temp_${x},${y}`;
    
    if (this.cache.has(key)) {
      return this.cache.get(key);
    }
    
    // Base temperature on Y coordinate (colder at top/bottom, warmer at equator)
    const latitudeTemp = 1.0 - Math.abs(y / 200) % 2; // Repeating temperature bands
    
    // Add noise for variation
    const tempNoise = this.fractalNoise(
      x, y,
      this.temperatureScale,
      this.temperatureOctaves,
      0.5,
      2.0,
      this.seed + 5000
    );
    
    // Combine latitude and noise (70% latitude, 30% noise)
    const temperature = latitudeTemp * 0.7 + tempNoise * 0.3;
    
    this.cache.set(key, temperature);
    return temperature;
  }
  
  // Get terrain type based on height and temperature
  getTerrainType(x, y) {
    const height = this.getHeight(x, y);
    const temperature = this.getTemperature(x, y);
    
    // Water/Lava determination
    if (height < this.thresholds.shallowWater) {
      // Deep water or lava based on temperature
      if (temperature > 0.7) {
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
      if (temperature > 0.6) {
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
      if (temperature > 0.6) {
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
          symbol: '.',
          walkable: true,
          description: 'Plains',
          height: height,
          temperature: temperature
        };
      }
    }
    
    // Forest/Jungle
    if (height < this.thresholds.forest) {
      if (temperature > 0.6) {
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
