const service = require("./product.service");
const { HTTP_STATUS } = require("../../utils/constants");

exports.addProduct = async (req, res) => {
    try {
        let categories = req.body.categories;
        if (categories && !Array.isArray(categories)) {
            categories = [categories];
        }

        const productData = {
            ...req.body,
            categories,
            imageUrl: req.file ? req.file.path : undefined,
            publicId: req.file ? req.file.filename : undefined
        };
        const product = await service.addProduct(productData, req.user.id);
        res.status(HTTP_STATUS.CREATED).json({ message: "Product added successfully", product });
    } catch (err) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({ error: err.message });
    }
}

exports.getAllProducts = async (req, res) => {
    try {
        const { search, category, page = 1, limit = 12 } = req.query;
        const result = await service.getAllProducts(req.user?.id, {
            search,
            category,
            page: parseInt(page),
            limit: parseInt(limit)
        });
        res.status(HTTP_STATUS.OK).json(result);
    } catch (err) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({ error: err.message });
    }
}

exports.getAdminProducts = async (req, res) => {
    try {
        const products = await service.getAdminProducts();
        res.status(HTTP_STATUS.OK).json(products);
    } catch (err) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({ error: err.message });
    }
}

exports.updateProduct = async (req, res) => {
    try {
        let categories = req.body.categories;
        if (categories && !Array.isArray(categories)) {
            categories = [categories];
        }

        const productData = {
            ...req.body,
            categories,
            imageUrl: req.file ? req.file.path : undefined,
            publicId: req.file ? req.file.filename : undefined
        };
        const product = await service.updateProduct(req.params.id, productData, req.user.id);
        res.status(HTTP_STATUS.OK).json({ message: "Product updated successfully", product });
    } catch (err) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({ error: err.message });
    }
}

exports.updateProductStatus = async (req, res) => {
    try {
        const product = await service.updateProductStatus(req.params.id, req.body.status);
        res.status(HTTP_STATUS.OK).json({ message: `Product ${req.body.status.toLowerCase()} successfully`, product });
    } catch (err) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({ error: err.message });
    }
}

exports.deleteProduct = async (req, res) => {
    try {
        await service.deleteProduct(req.params.id, req.user.id);
        res.status(HTTP_STATUS.OK).json({ message: "Product deleted successfully" });
    } catch (err) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({ error: err.message });
    }
}

exports.getProductById = async (req, res) => {
    try {
        const product = await service.getProductById(req.params.id);
        res.status(HTTP_STATUS.OK).json(product);
    } catch (err) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({ error: err.message });
    }
}