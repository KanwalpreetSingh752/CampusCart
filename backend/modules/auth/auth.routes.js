const express = require("express");
const router = express.Router();

const controller = require("./auth.controller");
const { authLimiter } = require("../../middleware/rateLimit.middleware");
const auth = require("../../middleware/auth.middleware");

/**
 * @route  POST /api/auth/register
 * @desc   Register a new user
 * @access Public
 */
router.post("/register", authLimiter, controller.register);

/**
 * @route  POST /api/auth/login
 * @desc   Login user and return JWT token
 * @access Public
 */
router.post("/login", authLimiter, controller.login);

/**
 * @route  POST /api/auth/logout
 * @desc   Logout user and blacklist token
 * @access Private
 */
router.post("/logout", auth, controller.logout);

module.exports = router;