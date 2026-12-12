import type { Request, Response } from "express";
import { getAuthenticatedClerkUserId } from "../middleware/clerkAuth";
import { userPartService } from "../services/userPartService";
import type { Part } from "../types/UserParts";

export const userPartController = {
  async getAllUsers(_req: Request, res: Response): Promise<void> {
    const users = await userPartService.getAllUsers();
    res.status(200).json(users);
  },

  async getCurrentUser(req: Request, res: Response): Promise<void> {
    const clerkUserId = getAuthenticatedClerkUserId(req);
    const user = await userPartService.getCurrentUser(clerkUserId);
    res.status(200).json(user);
  },

  async addPartToUser(req: Request, res: Response): Promise<void> {
    const clerkUserId = getAuthenticatedClerkUserId(req);
    const currentUser = await userPartService.getCurrentUser(clerkUserId);
    const part = req.body as Part;
    if (!part || typeof part.partName !== "string") {
      res.status(400).json({ error: "Part name is required" });
      return;
    }

    const updatedUser = await userPartService.addPartToUser(
      String(currentUser.userId),
      part
    );
    res.status(201).json(updatedUser);
  },

  async removePartFromUser(
    req: Request<{ partId: string }>,
    res: Response
  ): Promise<void> {
    const clerkUserId = getAuthenticatedClerkUserId(req);
    const currentUser = await userPartService.getCurrentUser(clerkUserId);
    const updatedUser = await userPartService.removePartFromUser(
      String(currentUser.userId),
      req.params.partId
    );
    if (!updatedUser) {
      res.status(404).json({ error: "Part not found for this user" });
      return;
    }

    res.status(200).json(updatedUser);
  },

  async removePartById(
    req: Request<{ partId: string }>,
    res: Response
  ): Promise<void> {
    const clerkUserId = getAuthenticatedClerkUserId(req);
    const user = await userPartService.getCurrentUser(clerkUserId);
    const removed = await userPartService.removePartById(
      String(user.userId),
      req.params.partId
    );
    if (!removed) {
      res.status(404).json({ error: "Part not found" });
      return;
    }

    res.status(200).json({ removed });
  },

  async updatePart(
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> {
    const clerkUserId = getAuthenticatedClerkUserId(req);
    const user = await userPartService.getCurrentUser(clerkUserId);
    const part = await userPartService.updatePart(
      {
        ...(req.body as Part),
        id: req.params.id,
      },
      String(user.userId)
    );
    if (!part) {
      res.status(404).json({ error: "Part not found" });
      return;
    }

    res.status(200).json(part);
  },

  async togglePartSaleStatus(
    req: Request<{ partId: string }>,
    res: Response
  ): Promise<void> {
    const clerkUserId = getAuthenticatedClerkUserId(req);
    const currentUser = await userPartService.getCurrentUser(clerkUserId);
    const { isForSale } = req.body as { isForSale?: unknown };
    if (typeof isForSale !== "boolean") {
      res.status(400).json({ error: "isForSale must be a boolean" });
      return;
    }

    const user = await userPartService.togglePartSaleStatus(
      String(currentUser.userId),
      req.params.partId,
      isForSale
    );
    if (!user) {
      res.status(404).json({ error: "Part not found for this user" });
      return;
    }

    res.status(200).json(user);
  },
};
