import { Router, Request, Response, NextFunction } from "express";
import Stripe from "stripe";
import { env } from "../config/env";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth";
import { Product } from "../models/Product";

const router = Router();

function getStripe() {
  if (!env.stripeSecretKey) {
    return null;
  }
  return new Stripe(env.stripeSecretKey);
}

router.post(
  "/checkout",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const stripe = getStripe();
      if (!stripe) {
        return res.status(503).json({
          success: false,
          message: "Stripe is not configured yet.",
        });
      }

      const { productId, quantity = 1 } = req.body as {
        productId?: string;
        quantity?: number;
      };

      if (!productId) {
        return res.status(400).json({
          success: false,
          message: "Product ID is required.",
        });
      }

      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found.",
        });
      }

      const qty = Math.max(1, Number(quantity) || 1);
      if (product.stock < qty) {
        return res.status(400).json({
          success: false,
          message: "Not enough stock for this order.",
        });
      }

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        success_url: `${env.clientUrl}/products/${product.id}?payment=success`,
        cancel_url: `${env.clientUrl}/products/${product.id}?payment=cancelled`,
        line_items: [
          {
            quantity: qty,
            price_data: {
              currency: env.stripeCurrency,
              unit_amount: Math.round(product.price * 100),
              product_data: {
                name: product.title,
                description: product.shortDescription,
                images: product.imageUrl ? [product.imageUrl] : [],
              },
            },
          },
        ],
        metadata: {
          productId: product.id,
          userId: req.user!.userId,
          quantity: String(qty),
        },
      });

      return res.json({
        success: true,
        data: {
          sessionId: session.id,
          url: session.url,
        },
      });
    } catch (error) {
      return next(error);
    }
  },
);

export async function stripeWebhook(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const stripe = getStripe();
    if (!stripe || !env.stripeWebhookSecret) {
      return res.status(503).send("Stripe webhook is not configured.");
    }

    const signature = req.headers["stripe-signature"];
    if (!signature || Array.isArray(signature)) {
      return res.status(400).send("Missing Stripe signature.");
    }

    const event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      env.stripeWebhookSecret,
    );

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const productId = session.metadata?.productId;
      const quantity = Number(session.metadata?.quantity || 1);

      if (productId) {
        await Product.findByIdAndUpdate(productId, {
          $inc: { stock: -Math.abs(quantity) },
        });
      }
    }

    return res.json({ received: true });
  } catch (error) {
    return next(error);
  }
}

export default router;
