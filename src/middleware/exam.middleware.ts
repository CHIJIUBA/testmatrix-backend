import { Router, Request, Response, NextFunction } from 'express';
import { BadRequestError } from '../errors';

const examTokenRequired = (req: Request, _res: Response, next: NextFunction): void => {
  if (!req.body?.examToken) {
    return next(new BadRequestError('examToken is required'));
  }
  return next();
};

const validateAnswerPayload = (req: Request, _res: Response, next: NextFunction): void => {
  const { questionId, answerData } = req.body || {};
  if (!questionId) {
    return next(new BadRequestError('questionId is required'));
  }
  if (answerData === undefined || answerData === null) {
    return next(new BadRequestError('answerData is required'));
  }
  return next();
};

const validateSubmitPayload = (req: Request, _res: Response, next: NextFunction): void => {
  // examToken is already checked by examTokenRequired; no extra fields required now
  return next();
};

export { examTokenRequired, validateAnswerPayload, validateSubmitPayload };
