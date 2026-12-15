import { Request, Response, NextFunction } from "express";
import { getAuth } from "@clerk/express";
import { getAuthenticatedClerkUserId } from "../middleware/clerkAuth";
import { allProductService } from "../services/allProductService";
import { userPartService } from "../services/userPartService";

export const allProductController = {
  async getProducts(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { userId: clerkUserId } = getAuth(req);
      let excludeUserId: string | undefined;

      if (clerkUserId) {
        const user = await userPartService.getCurrentUser(clerkUserId);
        excludeUserId = String(user.userId);
      }

      const products = await allProductService.getPartsForSale(excludeUserId);
      res.status(200).json(products);
    } catch (error) {
      next(error);
    }
  },

  async getProductById(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const product = await allProductService.getPartById(
        String(req.params.id)
      );

      if (!product) {
        res.status(404).json({ error: "Product not found." });
        return;
      }

      res.status(200).json(product);
    } catch (error) {
      next(error);
    }
  },

  async updateProductPrice(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const clerkUserId = getAuthenticatedClerkUserId(req);
      const user = await userPartService.getCurrentUser(clerkUserId);
      const product = await allProductService.updateProductPrice(
        String(req.params.id),
        req.body.price,
        String(user.userId)
      );

      if (!product) {
        res.status(404).json({ error: "Product not found." });
        return;
      }

      res.status(200).json(product);
    } catch (error) {
      next(error);
    }
  },
};