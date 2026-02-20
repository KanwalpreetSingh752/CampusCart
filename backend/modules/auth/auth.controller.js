const service = require("./auth.service");
const jwt = require("jsonwebtoken");
const redis = require("../../redisClient");

exports.register = async (req, res) => {
    try {
        const user = await service.register(req.body);
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );
        const { password, ...userWithoutPassword } = user;

        res.status(201).json({ token, user: userWithoutPassword });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const result = await service.login(req.body);
        res.json(result);
    } catch (err) {
        res.status(401).json({ error: err.message });
    }
};

exports.logout = async (req, res) => {
    try {
        const token = req.token;
        if (!token) {
            return res.status(400).json({ error: "No token provided" });
        }

        // Blacklist token in Redis (TTL matches token expiry: 7 days)
        await redis.setex(`bl:${token}`, 7 * 24 * 60 * 60, "true");

        res.json({ message: "Logged out successfully" });
    } catch (err) {
        res.status(500).json({ error: "Logout failed" });
    }
};