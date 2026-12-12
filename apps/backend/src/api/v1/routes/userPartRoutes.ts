import { Router } from "express";
import { userPartController } from "../controllers/userPartController";
import { requireClerkAuth } from "../middleware/clerkAuth";
import {
  validateAddPart,
  validatePartId,
  validateRemovePartFromUser,
  validateTogglePartSaleStatus,
  validateUpdatePart,
  validateUserName,
  validateUserNameParam,
  validateCreateOwnedListing,
} from "../validations/userPartValidation";

const userPartRouter = Router();

/**
 * @swagger
 * /api/addPart/users:
 *   get:
 *     summary: Get public seller profiles and parts listed for sale
 *     tags: [User Parts]
 *     responses:
 *       200:
 *         description: Public seller listings retrieved successfully.
 */
userPartRouter.get("/users", userPartController.getAllUsers);

/**
 * @swagger
 * /api/addPart/users/me:
 *   get:
 *     summary: Get or link the signed-in user's profile and inventory
 *     tags: [User Parts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: The authenticated user's profile.
 *       401:
 *         description: A valid Clerk session is required.
 */
userPartRouter.get(
  "/users/me",
  requireClerkAuth,
  userPartController.getCurrentUser
);

userPartRouter.post(
  "/me/listings",
  validateCreateOwnedListing,
  userPartController.createOwnedListing
);

/**
 * @swagger
 * /api/addPart/users/me/parts:
 *   post:
 *     summary: Add a part to the signed-in user's inventory
 *     tags: [User Parts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Part added to the authenticated user's inventory.
 *       401:
 *         description: A valid Clerk session is required.
 */
userPartRouter.post(
  "/users/me/parts",
  requireClerkAuth,
  validateAddPart,
  userPartController.addPartToUser
);

/**
 * @swagger
 * /api/addPart/users/me/parts/{partId}:
 *   delete:
 *     summary: Remove a part from the signed-in user's inventory
 *     tags: [User Parts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Part removed from the authenticated user's inventory.
 *       401:
 *         description: A valid Clerk session is required.
 */
userPartRouter.delete(
  "/users/me/parts/:partId",
  requireClerkAuth,
  validateRemovePartFromUser,
  userPartController.removePartFromUser
);

/**
 * @swagger
 * /api/addPart/users/me/parts/{partId}/sale:
 *   patch:
 *     summary: Set the sale status of the signed-in user's part
 *     tags: [User Parts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sale status updated.
 *       401:
 *         description: A valid Clerk session is required.
 */
userPartRouter.patch(
  "/users/me/parts/:partId/sale",
  requireClerkAuth,
  validateTogglePartSaleStatus,
  userPartController.togglePartSaleStatus
);

/**
 * @swagger
 * /api/addPart/{id}:
 *   patch:
 *     summary: Update a listing owned by the signed-in user
 *     tags: [User Parts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Listing updated.
 *       401:
 *         description: A valid Clerk session is required.
 *       404:
 *         description: Listing not found for this user.
 */
userPartRouter.patch(
  "/:id",
  requireClerkAuth,
  validateUpdatePart,
  userPartController.updatePart
);

/**
 * @swagger
 * /api/addPart/{partId}:
 *   delete:
 *     summary: Remove a listing owned by the signed-in user
 *     tags: [User Parts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Listing removed.
 *       401:
 *         description: A valid Clerk session is required.
 *       404:
 *         description: Listing not found for this user.
 */
userPartRouter.delete(
  "/:partId",
  requireClerkAuth,
  validatePartId,
  userPartController.removePartById
);

export default userPartRouter;
