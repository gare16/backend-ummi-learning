import type { Response } from "express";

export interface ApiResponseBase {
  success: boolean;
  message?: string;
  code?: string;
  timestamp: string;
}

export interface ApiSuccess<T> extends ApiResponseBase {
  success: true;
  data: T;
}

export interface ApiError extends ApiResponseBase {
  success: false;
  data?: never;
  message: string;
  code?: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export class ResponseHandler {
  /**
   * Sends a successful response with standardized format
   */
  static sendSuccess<T = string>(
    res: Response,
    data: T,
    message: string = "Request processed successfully",
    statusCode: number = 200,
  ): Response<ApiResponse<T>> {
    return res.status(statusCode).json({
      success: true,
      data,
      message,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Sends an error response with standardized format
   */
  static sendError(
    res: Response,
    message: string,
    code?: string,
    statusCode: number = 500,
  ): Response<ApiError> {
    return res.status(statusCode).json({
      success: false,
      message,
      code: code || `ERROR_${statusCode}`,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Sends a custom response with specific status code
   */
  static sendCustom<T = string>(
    res: Response,
    statusCode: number,
    success: boolean,
    data?: T,
    message?: string,
    code?: string,
  ): Response<ApiResponse<T> | ApiError> {
    if (success) {
      return res.status(statusCode).json({
        success: true,
        data,
        message,
        timestamp: new Date().toISOString(),
      });
    } else {
      return res.status(statusCode).json({
        success: false,
        message,
        code: code || `ERROR_${statusCode}`,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Sends a 400 Bad Request response
   */
  static sendBadRequest(
    res: Response,
    message: string = "Bad Request",
    code?: string,
  ): Response<ApiError> {
    return ResponseHandler.sendError(res, message, code, 400);
  }

  /**
   * Sends a 401 Unauthorized response
   */
  static sendUnauthorized(
    res: Response,
    message: string = "Unauthorized",
    code?: string,
  ): Response<ApiError> {
    return ResponseHandler.sendError(res, message, code, 401);
  }

  /**
   * Sends a 403 Forbidden response
   */
  static sendForbidden(
    res: Response,
    message: string = "Forbidden",
    code?: string,
  ): Response<ApiError> {
    return ResponseHandler.sendError(res, message, code, 403);
  }

  /**
   * Sends a 404 Not Found response
   */
  static sendNotFound(
    res: Response,
    message: string = "Not Found",
    code?: string,
  ): Response<ApiError> {
    return ResponseHandler.sendError(res, message, code, 404);
  }

  /**
   * Sends a 429 Too Many Requests response
   */
  static sendTooManyRequests(
    res: Response,
    message: string = "Too Many Requests",
    code?: string,
  ): Response<ApiError> {
    return ResponseHandler.sendError(res, message, code, 429);
  }

  /**
   * Sends a 500 Internal Server Error response
   */
  static sendInternalServerError(
    res: Response,
    message: string = "Internal Server Error",
    code?: string,
  ): Response<ApiError> {
    return ResponseHandler.sendError(res, message, code, 500);
  }
}
