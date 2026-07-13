import { NextFunction, Request, Response } from "express";
import { Product } from "../models/Product";
import type { AuthenticatedRequest } from "../middleware/auth";

export async function listProducts(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const {
      q,
      category,
      minPrice,
      maxPrice,
      minRating,
      sort = "newest",
      page = "1",
      limit = "8",
    } = req.query;

    const filter: Record<string, unknown> = {};

    if (typeof q === "string" && q.trim()) {
      filter.$or = [
        { title: { $regex: q.trim(), $options: "i" } },
        { shortDescription: { $regex: q.trim(), $options: "i" } },
        { location: { $regex: q.trim(), $options: "i" } },
      ];
    }

    if (typeof category === "string" && category.trim()) {
      filter.category = category.trim();
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) (filter.price as Record<string, number>).$gte = Number(minPrice);
      if (maxPrice) (filter.price as Record<string, number>).$lte = Number(maxPrice);
    }

    if (minRating) {
      filter.rating = { $gte: Number(minRating) };
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
      "rating-desc": { rating: -1 },
      "title-asc": { title: 1 },
    };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(50, Number(limit) || 8));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort(sortMap[String(sort)] || sortMap.newest)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: {
        items,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.max(1, Math.ceil(total / limitNum)),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getProductById(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.json({ success: true, data: { product } });
  } catch (error) {
    return next(error);
  }
}

export async function createProduct(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const {
      title,
      shortDescription,
      fullDescription,
      price,
      category,
      location,
      imageUrl,
      images,
      stock,
    } = req.body;

    if (
      !title ||
      !shortDescription ||
      !fullDescription ||
      price === undefined ||
      !category ||
      !location ||
      !imageUrl
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required product fields.",
      });
    }

    const product = await Product.create({
      title,
      shortDescription,
      fullDescription,
      price: Number(price),
      category,
      location,
      imageUrl,
      images: Array.isArray(images) ? images : [],
      stock: Number(stock ?? 0),
      createdBy: req.user!.userId,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      data: { product },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateProduct(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const isOwner = product.createdBy.toString() === req.user?.userId;
    const isAdmin = req.user?.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own products.",
      });
    }

    const fields = [
      "title",
      "shortDescription",
      "fullDescription",
      "price",
      "category",
      "location",
      "imageUrl",
      "images",
      "stock",
      "rating",
    ] as const;

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (product as any)[field] = req.body[field];
      }
    }

    await product.save();

    return res.json({
      success: true,
      message: "Product updated successfully.",
      data: { product },
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteProduct(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const isOwner = product.createdBy.toString() === req.user?.userId;
    const isAdmin = req.user?.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own products.",
      });
    }

    await product.deleteOne();

    return res.json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    return next(error);
  }
}
