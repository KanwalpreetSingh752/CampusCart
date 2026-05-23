const EventEmitter = require("events");

class MockRedisClient extends EventEmitter {
    constructor() {
        super();
        this.store = new Map();
        // Simulate successful connection to avoid breaking external listeners
        setTimeout(() => {
            this.emit("connect");
            console.log("Mock Redis connected (in-memory fallback)");
        }, 100);
    }

    async get(key) {
        const item = this.store.get(key);
        if (!item) return null;
        if (item.expiry && item.expiry < Date.now()) {
            this.store.delete(key);
            return null;
        }
        return item.value;
    }

    async setex(key, seconds, value) {
        const expiry = Date.now() + seconds * 1000;
        this.store.set(key, { value, expiry });
        return "OK";
    }

    async set(key, value) {
        this.store.set(key, { value, expiry: null });
        return "OK";
    }

    async del(key) {
        this.store.delete(key);
        return 1;
    }

    async call(command, ...args) {
        console.log(`Mock Redis call: ${command}`, args);
        return null;
    }
}

const mockRedis = new MockRedisClient();

module.exports = mockRedis;