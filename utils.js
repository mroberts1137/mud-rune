// Utility functions for MUD Rune

class Random {
    static seed(x, y) {
        // Simple hash function for coordinate-based seeding
        let hash = ((x * 73856093) ^ (y * 19349663)) >>> 0;
        return hash / 4294967296;
    }
    
    static seededRandom(x, y, offset = 0) {
        let hash = ((x + offset) * 73856093) ^ ((y + offset) * 19349663);
        hash = ((hash >>> 16) ^ hash) * 0x45d9f3b;
        hash = ((hash >>> 16) ^ hash) * 0x45d9f3b;
        hash = (hash >>> 16) ^ hash;
        return Math.abs(hash) / 2147483648;
    }
    
    static range(min, max, x, y, offset = 0) {
        const rand = this.seededRandom(x, y, offset);
        return Math.floor(rand * (max - min + 1)) + min;
    }
    
    static chance(probability, x, y, offset = 0) {
        return this.seededRandom(x, y, offset) < probability;
    }
    
    static seededRandomInt(seed, min, max) {
        // Generate a random integer from seed
        let hash = seed * 2654435761;
        hash = ((hash >>> 16) ^ hash) * 0x45d9f3b;
        hash = ((hash >>> 16) ^ hash) * 0x45d9f3b;
        hash = (hash >>> 16) ^ hash;
        const normalized = Math.abs(hash) / 2147483648;
        return Math.floor(normalized * (max - min + 1)) + min;
    }
}

class Colors {
    static RED = '\x1b[31m';
    static GREEN = '\x1b[32m';
    static YELLOW = '\x1b[33m';
    static BLUE = '\x1b[34m';
    static MAGENTA = '\x1b[35m';
    static CYAN = '\x1b[36m';
    static WHITE = '\x1b[37m';
    static GRAY = '\x1b[90m';
    static BRIGHT_RED = '\x1b[91m';
    static BRIGHT_GREEN = '\x1b[92m';
    static BRIGHT_YELLOW = '\x1b[93m';
    static BRIGHT_BLUE = '\x1b[94m';
    static BRIGHT_MAGENTA = '\x1b[95m';
    static BRIGHT_CYAN = '\x1b[96m';
    static BRIGHT_WHITE = '\x1b[97m';
    static RESET = '\x1b[0m';
    static BOLD = '\x1b[1m';
}

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function distance(x1, y1, x2, y2) {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

function manhattanDistance(x1, y1, x2, y2) {
    return Math.abs(x2 - x1) + Math.abs(y2 - y1);
}

module.exports = {
    Random,
    Colors,
    clamp,
    distance,
    manhattanDistance
};
