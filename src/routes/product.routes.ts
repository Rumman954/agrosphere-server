import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct,
} from "../controllers/product.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/", listProducts);
router.get("/:id", getProductById);
router.post("/", requireAuth, createProduct);
router.patch("/:id", requireAuth, updateProduct);
router.delete("/:id", requireAuth, deleteProduct);

export default router;
