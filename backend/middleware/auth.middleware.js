const jwt = require("jsonwebtoken");
const redis = require("../redisClient");

module.exports = async (req, res, next) => {
  let token;
  const header = req.headers.authorization;

  if (header) {
    token = header.split(" ")[1];
  } else if (req.query.token) {
    token = req.query.token;
  }

  if (!token) return res.status(401).json({ error: "Missing token" });

  try {
    const isBlacklisted = await redis.get(`bl:${token}`);
    if (isBlacklisted) {
      return res.status(401).json({ error: "Token is no longer valid (logged out)" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    req.token = token; 
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};