const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth.middleware');
const notificationService = require('./notification.service');

router.get('/stream', auth, (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    notificationService.addClient(req.user.id, res);

    const intervalId = setInterval(() => {
        res.write(': keep-alive\n\n');
    }, 30000);

    res.on('close', () => {
        clearInterval(intervalId);
    });
});

module.exports = router;