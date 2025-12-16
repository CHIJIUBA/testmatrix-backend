import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../interfaces/common.interface';

abstract class BaseController {
  protected sendSuccess<T>(
    res: Response,
    data: T,
    message: string = 'Success',
    statusCode: number = 200,
  ): Response {
    const response: ApiResponse<T> = {
      success: true,
      message,
      data,
    };
    return res.status(statusCode).json(response);
  }

  protected sendError(
    res: Response,
    message: string = 'Error',
    statusCode: number = 400,
    error?: any,
  ): Response {
    const response: ApiResponse<null> = {
      success: false,
      message,
      error,
    };
    return res.status(statusCode).json(response);
  }

  protected asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) {
    return (req: Request, res: Response, next: NextFunction) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  }
}

export default BaseController;
export { BaseController };
