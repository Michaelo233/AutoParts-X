import type {
    Request,
    Response,
    NextFunction,
} from "express";

import { productService } from "../services/productService";

import {
    successResponse,
    errorResponse,
} from "../models/responseModel";

import type {
    ProductSearchQuery,
} from "../validations/productValidation";
import { getAuth } from "@clerk/express";

export const productController = {

    // Retrieve products with optional search filters.
    async getProducts(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            const filters: ProductSearchQuery = {
                search: req.query.search as string | undefined,

                categoryId: req.query.categoryId as string | undefined,

                sellerId: req.query.sellerId as string | undefined,

                minPrice: req.query.minPrice !== undefined
                    ? Number(req.query.minPrice)
                    : undefined,

                maxPrice: req.query.maxPrice !== undefined
                    ? Number(req.query.maxPrice)
                    : undefined,
            };
            // Call the service layer to retrieve products based on filters.
            const products =
                await productService.getProducts(filters);

            res.status(200).json(
                successResponse(
                    products,
                    "Products retrieved successfully."
                )
            );

        } catch (error: unknown) {
            next(error);
        }
    },

    // Retrieve a product by its unique listing ID.
    async getProductById(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            const productId = Number(req.params.productId);

            const product =
                await productService.getProductById(productId);

            if (!product) {
                res.status(404).json(
                    errorResponse(
                        "Product not found.",
                        "PRODUCT_NOT_FOUND"
                    )
                );

                return;
            }

            res.status(200).json(
                successResponse(
                    product,
                    "Product retrieved successfully."
                )
            );

        } catch (error: unknown) {
            next(error);
        }
    },
    async deleteProduct(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {

        try {
            const { userId } = getAuth(req);

            if (!userId) {
                res.status(401).json({
                    message: "Authentication required."
                });
                return;
            }

            const listingId = Number(req.params.productId);

            if (!Number.isSafeInteger(listingId) || listingId <= 0) {
                res.status(400).json({
                    message: "Invalid product ID."
                });
                return;
            }

            const deleted = await productService.deleteProduct(
                listingId,
                userId
            );

            if (!deleted) {
                res.status(404).json({
                    message: "Product not found or not owned by you."
                });
                return;
            }

            res.status(204).send();

        } catch (error: unknown) {
            next(error);
        }
    },
};