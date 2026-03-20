const service = require("./order.service");
const notificationService = require("../notifications/notification.service");
const { HTTP_STATUS } = require("../../utils/constants");

exports.placeOrder = async (req, res) => {
    try {
        const { productId } = req.body;
        const buyerId = req.user.id;
        const order = await service.createOrder(productId, buyerId);
        res.status(HTTP_STATUS.CREATED).json(order);
    } catch (error) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({ message: error.message });
    }
};

exports.getBuyerOrders = async (req, res) => {
    try {
        const orders = await service.getOrdersByBuyer(req.user.id);
        res.json(orders);
    } catch (error) {
        res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ message: error.message });
    }
};

exports.getSellerOrders = async (req, res) => {
    try {
        const orders = await service.getOrdersBySeller(req.user.id);
        res.json(orders);
    } catch (error) {
        res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ message: error.message });
    }
};

exports.updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const updatedOrder = await service.updateOrderStatus(id, status, req.user.id);

        if (status === 'ACCEPTED' || status === 'REJECTED') {
            notificationService.sendNotification(updatedOrder.buyerId, {
                type: 'ORDER_UPDATE',
                message: `Order ${status.toLowerCase()}: ${updatedOrder.product.title}`,
                orderId: updatedOrder.id,
                status: status
            });
        }

        res.json(updatedOrder);
    } catch (error) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({ message: error.message });
    }
};