import { Router } from "express";
import { favouriteController } from "../controllers/favouriteController";
import { requireUser } from "../middleware/requireUser";

const router = Router();

// Protect all favourite endpoints
router.use(requireUser);

// GET all favourites
router.get(
    "/",
    favouriteController.getAll
);

// GET favourite by ID
router.get(
    "/:productId",
    favouriteController.getBYId
);

// POST favourite
router.post(
    "/",
    favouriteController.addFavourite
);

// DELETE favourite
router.delete(
    "/:productId",
    favouriteController.removeFavourite
);

export default router;