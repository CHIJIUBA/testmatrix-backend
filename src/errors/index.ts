export type ErrorDetails = Record<string, unknown>;

export class SystemError extends Error {
  readonly code: number;

  readonly details?: ErrorDetails;

  constructor(
    code: number = 500,
    message: string = 'Internal Server Error',
    details?: ErrorDetails,
  ) {
    super(message);
    this.code = code;
    this.details = details;

    Object.setPrototypeOf(this, new.target.prototype);

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  toJSON(): object {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
    };
  }
}

export class ApplicationError extends SystemError {
  constructor(code: number, message: string, details?: ErrorDetails) {
    super(code, message, details);
  }
}

export class NotFoundError extends SystemError {
  constructor(message: string = 'Resource not found', details?: ErrorDetails) {
    super(404, message, details);
  }
}

export class ConflictError extends SystemError {
  constructor(message: string = 'Conflict', details?: ErrorDetails) {
    super(409, message, details);
  }
}

export class BadRequestError extends SystemError {
  constructor(message: string = 'Bad Request', details?: ErrorDetails) {
    super(400, message, details);
  }
}

export class UnauthorizedError extends SystemError {
  constructor(message: string = 'Unauthorized', details?: ErrorDetails) {
    super(401, message, details);
  }
}

export class ForbiddenError extends SystemError {
  constructor(message: string = 'Forbidden', details?: ErrorDetails) {
    super(403, message, details);
  }
}

export class ValidationError extends SystemError {
  constructor(message: string = 'Validation Error', details?: ErrorDetails) {
    super(422, message, details);
  }
}
