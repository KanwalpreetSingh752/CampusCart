const express = require("express");
const router = express.Router();
const controller = require("./product.controller");
const auth = require("../../middleware/auth.middleware");
const optionalAuth = require("../../middleware/optionalAuth.middleware");
const admin = require("../../middleware/admin.middleware");
const upload = require("../../utils/upload");
const validate = require("../../middleware/validate.middleware");
const { productSchema, updateProductSchema } = require("./product.schema");

router.post("/", auth, upload.single("image"), validate(productSchema), controller.addProduct);
router.get("/", optionalAuth, controller.getAllProducts);
router.get("/admin", auth, admin, controller.getAdminProducts);
router.get("/:id", controller.getProductById);
router.put("/:id", auth, upload.single("image"), validate(updateProductSchema), controller.updateProduct);
router.patch("/:id/status", auth, admin, controller.updateProductStatus);
router.delete("/:id", auth, controller.deleteProduct);

module.exports = router;