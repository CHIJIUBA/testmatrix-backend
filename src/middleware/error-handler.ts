import { NextFunction, Request, Response } from 'express';

import { SystemError } from '../errors';
import logger from '../logger';

export const errorHandler = (err: Error | SystemError, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof SystemError) {
    logger.error(err.message, { code: err.code, details: err.details });
    return res.status(err.code).json({
      success: false,
      message: err.message,
      code: err.code,
      details: err.details,
    });
  }

  logger.error('Unhandled Error', { message: err.message, stack: err.stack });

  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    code: 500,
  });
};
