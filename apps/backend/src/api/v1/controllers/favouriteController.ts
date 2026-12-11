import { getAuth } from "@clerk/express";
import { favouriteService } from "../services/favouriteService";
import type {
    Request,
    Response,
    NextFunction
} from "express";


export const favouriteController = {
    // Get all favourite parts for a user
    async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { userId } = getAuth(req);

            if (!userId) {
                res.status(401).json({
                    error: "You must be logged in."
                });
                return;
            }

            const favourites =
                await favouriteService.getAllFavourites(userId);

            res.status(200).json(favourites);
        } catch (error) {
            next(error);
        }
    },

    // Get a favourite part by ID for a user
    async getBYId(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { userId } = getAuth(req);

            if (!userId) {
                res.status(401).json({
                    error: "You must be logged in."
                });
                return;
            }

            const listingId = Number(req.params.productId);

            if (!Number.isInteger(listingId) || listingId <= 0) {
                res.status(400).json({
                    error: "Invalid listing ID."
                });
                return;
            }

            const favourite = await favouriteService.getFavouriteByID(
                userId,
                listingId
            );

            if (!favourite) {
                res.status(404).json({
                    error: "Favourite not found."
                });
                return;
            }

            res.status(200).json(favourite);

        } catch (error) {
            next(error);
        }
    },

    // Add a favourite part for a user
    async addFavourite(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { userId } = getAuth(req);

            if (!userId) {
                res.status(401).json({
                    error: "You must be logged in."
                });
                return;
            }

            const listingId = Number(req.params.productId);

            if (!Number.isInteger(listingId) || listingId <= 0) {
                res.status(400).json({
                    error: "Invalid listing ID."
                });
                return;
            }

            res.status(501).json({
                error: "Adding favourites is not supported."
            });
        } catch (error) {
            next(error);
        }
    },
    // Remove a favourite part for a user
    async removeFavourite(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { userId } = getAuth(req);

            if (!userId) {
                res.status(401).json({
                    error: "You must be logged in."
                });
                return;
            }

            const listingId = Number(req.params.productId);

            if (!Number.isInteger(listingId) || listingId <= 0) {
                res.status(400).json({
                    error: "Invalid listing ID."
                });
                return;
            }

            res.status(501).json({
                error: "Removing favourites is not supported."
            });
        } catch (error) {
            next(error);
        }
    }
};
