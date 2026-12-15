import { getAuth } from "@clerk/express";
import type { Request, RequestHandler } from "express";

interface AuthError extends Error {
  statusCode: number;
  code: string;
}

export const requireClerkAuth: RequestHandler = (req, res, next) => {
  if (!getAuth(req).userId) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  next();
};

export function getAuthenticatedClerkUserId(req: Request): string {
  const userId = getAuth(req).userId;
  if (userId) return userId;

  const error: AuthError = Object.assign(
    new Error("Authentication required."),
    { statusCode: 401, code: "UNAUTHENTICATED" }
  );
  throw error;
}
