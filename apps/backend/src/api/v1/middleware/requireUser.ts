import { getAuth } from "@clerk/express";
import type {
    Request,
    Response,
    NextFunction
} from "express";

export const requireUser = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {

    const { isAuthenticated, userId } = getAuth(req);

    if (!isAuthenticated || !userId) {
        res.status(401).json({
            error: "You must be logged in."
        });
        return;
    }

    next();
};