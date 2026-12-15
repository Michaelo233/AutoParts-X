import { getAuth } from "@clerk/express";
import { favouriteService } from "../services/favouriteService";

import type {
    Request,
    Response,
    NextFunction
} from "express";

export const favouriteController = {

    // GET - Retrieve all favourites for the authenticated user
    async getAll(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {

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

    // GET - Retrieve a specific favourite
    async getBYId(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {

        try {
            const { userId } = getAuth(req);

            if (!userId) {
                res.status(401).json({
                    error: "You must be logged in."
                });
                return;
            }

            const listingId = Number(req.params.productId);

            if (!Number.isSafeInteger(listingId) || listingId <= 0) {
                res.status(400).json({
                    error: "Invalid listing ID."
                });
                return;
            }

            const favourite =
                await favouriteService.getFavouriteByID(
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

    // POST - Add a favourite
    async addFavourite(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {

        try {
            const { userId } = getAuth(req);

            if (!userId) {
                res.status(401).json({
                    error: "You must be logged in."
                });
                return;
            }

            // Retrieve listing ID from the request body
            const listingId = req.body?.listingId;

            if (!Number.isSafeInteger(listingId) || listingId <= 0) {
                res.status(400).json({
                    error: "Invalid listing ID."
                });
                return;
            }

            const favourite =
                await favouriteService.addFavourite(
                    userId,
                    listingId
                );

            res.status(200).json(favourite);

        } catch (error) {
            next(error);
        }
    },

    // DELETE - Remove a favourite
    async removeFavourite(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {

        try {
            const { userId } = getAuth(req);

            if (!userId) {
                res.status(401).json({
                    error: "You must be logged in."
                });
                return;
            }

            const listingId = Number(req.params.productId);

            if (!Number.isSafeInteger(listingId) || listingId <= 0) {
                res.status(400).json({
                    error: "Invalid listing ID."
                });
                return;
            }

            const removed =
                await favouriteService.removeFavourite(
                    userId,
                    listingId
                );

            if (!removed) {
                res.status(404).json({
                    error: "Favourite not found."
                });
                return;
            }

            res.status(204).send();

        } catch (error) {
            next(error);
        }
    }
};