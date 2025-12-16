import { NextFunction, Request, Response } from 'express';

import { ValidationError } from '../../errors';
import { QuestionTypes } from '../../interfaces/models-interfaces/question.interface';
import { TestStatuses } from '../../interfaces/models-interfaces/test.interface';

class TestValidation {
  public validateCreateTest = (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const { title, questions } = req.body || {};

      if (!title || typeof title !== 'string' || title.trim().length === 0) {
        throw new ValidationError('Test title is required');
      }

      if (questions && !Array.isArray(questions)) {
        throw new ValidationError('Questions must be an array');
      }

      if (questions && questions.length > 0) {
        questions.forEach((q: any, index: number) => {
          if (!q.type || !Object.values(QuestionTypes).includes(q.type)) {
            throw new ValidationError(`Invalid question type at index ${index}`);
          }

          if (!q.content || typeof q.content !== 'string') {
            throw new ValidationError(`Question content required at index ${index}`);
          }

          if (!q.metadata || typeof q.metadata !== 'object') {
            throw new ValidationError(`Question metadata required at index ${index}`);
          }
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };

  public validateUpdateTest = (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const { title, status } = req.body || {};

      if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
        throw new ValidationError('Invalid test title');
      }

      if (status && !Object.values(TestStatuses).includes(status)) {
        throw new ValidationError('Invalid test status');
      }

      next();
    } catch (error) {
      next(error);
    }
  };

  public validateAddQuestion = (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const { type, content, metadata } = req.body || {};

      if (!type || !Object.values(QuestionTypes).includes(type)) {
        throw new ValidationError('Valid question type is required');
      }

      if (!content || typeof content !== 'string') {
        throw new ValidationError('Question content is required');
      }

      if (!metadata || typeof metadata !== 'object') {
        throw new ValidationError('Question metadata is required');
      }

      next();
    } catch (error) {
      next(error);
    }
  };

  public validateUpdateQuestion = (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const { type, content } = req.body || {};

      if (type && !Object.values(QuestionTypes).includes(type)) {
        throw new ValidationError('Invalid question type');
      }

      if (content !== undefined && typeof content !== 'string') {
        throw new ValidationError('Invalid question content');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

const testValidation = new TestValidation();
export default testValidation;
export { TestValidation };
