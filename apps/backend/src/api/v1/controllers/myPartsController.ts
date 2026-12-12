import type { Request, Response } from "express";
import { getAuthenticatedClerkUserId } from "../middleware/clerkAuth";
import { userPartService } from "../services/userPartService";

export const myPartsController = {
  async getAllUsers(req: Request, res: Response): Promise<void> {
    const user = await userPartService.getCurrentUser(
      getAuthenticatedClerkUserId(req)
    );
    res.status(200).json([user]);
  },

  async getUserById(req: Request, res: Response): Promise<void> {
    const user = await userPartService.getCurrentUser(
      getAuthenticatedClerkUserId(req)
    );
    if (String(user.userId) !== req.params.userId) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.status(200).json(user);
  },

  async getPartsByUserId(req: Request, res: Response): Promise<void> {
    const user = await userPartService.getCurrentUser(
      getAuthenticatedClerkUserId(req)
    );
    if (String(user.userId) !== req.params.userId) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.status(200).json(user.partsOwned);
  },

  async getAllParts(req: Request, res: Response): Promise<void> {
    const user = await userPartService.getCurrentUser(
      getAuthenticatedClerkUserId(req)
    );
    res.status(200).json(user.partsOwned);
  },
};
