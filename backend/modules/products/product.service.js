const prisma = require("../../prismaClient");

exports.addProduct = async (data, sellerId) => {
    return await prisma.product.create({
        data: {
            title: data.title,
            price: parseFloat(data.price),
            categories: data.categories || ['OTHER'],
            imageUrl: data.imageUrl,
            publicId: data.publicId,
            sellerId: parseInt(sellerId)
        }
    });
};

exports.getAllProducts = async (currentUserId, filters = {}) => {
    const { search, category, page = 1, limit = 12 } = filters;
    const skip = (page - 1) * limit;

    const where = {
        status: 'APPROVED',
        isSold: false,
        NOT: currentUserId ? {
            sellerId: parseInt(currentUserId)
        } : undefined
    };

    if (search) {
        where.title = {
            contains: search,
            mode: 'insensitive'
        };
    }

    if (category && category !== 'ALL') {
        where.categories = {
            has: category
        };
    }

    const [products, total] = await Promise.all([
        prisma.product.findMany({
            where,
            skip,
            take: limit,
            include: {
                seller: {
                    select: {
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        }),
        prisma.product.count({ where })
    ]);

    return {
        data: products,
        total,
        page,
        totalPages: Math.ceil(total / limit)
    };
};

// Admin version to see all products including PENDING
exports.getAdminProducts = async () => {
    return await prisma.product.findMany({
        include: {
            seller: {
                select: {
                    name: true,
                    email: true
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });
};

exports.getProductById = async (id) => {
    return await prisma.product.findUnique({
        where: { id: parseInt(id) },
        include: {
            seller: {
                select: {
                    name: true,
                    email: true
                }
            }
        }
    });
};

exports.updateProduct = async (id, data, sellerId) => {
    const product = await prisma.product.findUnique({ where: { id: parseInt(id) } });
    if (!product || product.sellerId !== parseInt(sellerId)) {
        throw new Error("Unauthorized to update this product");
    }

    return await prisma.product.update({
        where: { id: parseInt(id) },
        data: {
            title: data.title,
            price: data.price ? parseFloat(data.price) : undefined,
            categories: data.categories,
            imageUrl: data.imageUrl,
            publicId: data.publicId,
            isSold: data.isSold
        }
    });
};

exports.updateProductStatus = async (id, status) => {
    return await prisma.product.update({
        where: { id: parseInt(id) },
        data: { status }
    });
};

exports.deleteProduct = async (id, sellerId) => {
    const product = await prisma.product.findUnique({ where: { id: parseInt(id) } });
    if (!product || product.sellerId !== parseInt(sellerId)) {
        throw new Error("Unauthorized to delete this product");
    }

    return await prisma.product.delete({
        where: { id: parseInt(id) }
    });
};