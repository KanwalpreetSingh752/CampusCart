/**
 * Centralized Application Logger
 * Provides standardized timestamping and log levels across the API.
 */
const logger = {
  info: (message) => console.log(`[${new Date().toISOString()}] [INFO] ${message}`),
  error: (message, err = '') => console.error(`[${new Date().toISOString()}] [ERROR] ${message}`, err),
  warn: (message) => console.warn(`[${new Date().toISOString()}] [WARN] ${message}`),
  debug: (message) => {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[${new Date().toISOString()}] [DEBUG] ${message}`);
    }
  }
};

module.exports = logger;
