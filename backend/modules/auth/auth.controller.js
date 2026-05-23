const service = require("./auth.service");
const jwt = require("jsonwebtoken");
const redis = require("../../redisClient");
const { HTTP_STATUS } = require("../../utils/constants");

exports.register = async (req, res) => {
    try {
        const user = await service.register(req.body);
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || "dev-secret-key",
            { expiresIn: "7d" }
        );
        const { password, ...userWithoutPassword } = user;

        res.status(HTTP_STATUS.CREATED).json({ token, user: userWithoutPassword });
    } catch (err) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({ message: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const result = await service.login(req.body);
        res.json(result);
    } catch (err) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json({ error: err.message });
    }
};

exports.logout = async (req, res) => {
    try {
        const token = req.token;
        if (!token) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: "No token provided" });
        }

        // Blacklist token in Redis (TTL matches token expiry: 7 days)
        await redis.setex(`bl:${token}`, 7 * 24 * 60 * 60, "true");

        res.json({ message: "Logged out successfully" });
    } catch (err) {
        res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: "Logout failed" });
    }
};