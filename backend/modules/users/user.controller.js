const prisma = require("../../prismaClient");
const { HTTP_STATUS } = require("../../utils/constants");

exports.me = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { id: true, name: true, email: true, role: true, createdAt: true }
        });
        if (!user) return res.status(HTTP_STATUS.NOT_FOUND).json({ error: "User not found" });
        res.json(user);
    } catch (err) {
        res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: "Failed to fetch user profile" });
    }
};