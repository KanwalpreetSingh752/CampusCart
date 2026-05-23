const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

const authRoutes = require("./modules/auth/auth.routes");
const userRoutes = require("./modules/users/user.routes");
const productRoutes = require("./modules/products/product.routes");
const orderRoutes = require("./modules/orders/order.routes");
const notificationRoutes = require("./modules/notifications/notification.routes");
const idempotencyMiddleware = require("./middleware/idempotency.middleware");
const { apiLimiter } = require("./middleware/rateLimit.middleware");
const { HTTP_STATUS } = require("./utils/constants");
const logger = require("./utils/logger");

app.use(cors({
  origin: [
    process.env.FRONTEND_URL,
    "http://localhost:5173"
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "idempotency-key"]
}));

app.use(express.json());

// logger
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

app.use(idempotencyMiddleware);
app.use("/api", apiLimiter);

// routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/notifications", notificationRoutes);

app.get("/", (req, res) => res.json({
  status: "UP",
  timestamp: new Date().toISOString(),
  service: "UniCart Backend API",
  message: "backend:)"
}));

// Catch-all 404 handler for undefined API routes
app.use((req, res, next) => {
  res.status(HTTP_STATUS.NOT_FOUND).json({ error: "Route not found" });
});

// Global error handler — catches unhandled errors from any route
app.use((err, req, res, next) => {
  logger.error(`${req.method} ${req.url}:`, err.message);
  res.status(err.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: err.message || "Internal Server Error" });
});

const PORT = process.env.PORT || 8080;

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, "0.0.0.0", () => {
    logger.info(`Server running on port ${PORT}`);
  });
}

module.exports = app;