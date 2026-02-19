let clients = {}; // Map of userId -> res object

exports.addClient = (userId, res) => {
    clients[userId] = res;
    console.log(`Client connected: ${userId}`);

    // Remove client on close
    res.on('close', () => {
        delete clients[userId];
        console.log(`Client disconnected: ${userId}`);
    });
};

exports.sendNotification = (userId, data) => {
    const client = clients[userId];
    if (client) {
        client.write(`data: ${JSON.stringify(data)}\n\n`);
    }
};
