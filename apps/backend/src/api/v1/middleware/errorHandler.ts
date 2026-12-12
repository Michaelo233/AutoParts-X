import {Request, Response, NextFunction} from "express";
import { errorResponse } from "../models/responseModel";

interface ExtendedError extends Error {
    code?: string;
    statusCode?: number;
}

const errorHandler = (
    err: ExtendedError,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    const statusCode = err.statusCode || 500;
    const code = err.code || "UNKNOWN_ERROR";

    console.error(`Error: ${err.message} (Code: ${code})`);

    const message =
        statusCode < 500
            ? err.message
            : "An unexpected server error occurred.";

    res.status(statusCode).json(errorResponse(message, code));
};

export default errorHandler;