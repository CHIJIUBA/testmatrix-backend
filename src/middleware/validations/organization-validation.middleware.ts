import { NextFunction, Request, Response } from 'express';
import Joi from 'joi';

import { BadRequestError } from '../../errors';

const settingsSchema = Joi.object().unknown(true);

const baseSchema = {
  name: Joi.string().trim().min(2).max(255).required(),
  domainSlug: Joi.string().trim().lowercase().min(2).max(255).required(),
  settings: settingsSchema.optional(),
};

const createOrganizationSchema = Joi.object(baseSchema);

const updateOrganizationSchema = Joi.object({
  name: baseSchema.name.optional(),
  domainSlug: baseSchema.domainSlug.optional(),
  settings: baseSchema.settings,
}).min(1);

const validateCreateOrganization = (req: Request, _res: Response, next: NextFunction): void => {
  const { error } = createOrganizationSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return next(new BadRequestError(error.details.map((d) => d.message).join(', ')));
  }
  return next();
};

const validateUpdateOrganization = (req: Request, _res: Response, next: NextFunction): void => {
  const { error } = updateOrganizationSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return next(new BadRequestError(error.details.map((d) => d.message).join(', ')));
  }
  return next();
};

export { validateCreateOrganization, validateUpdateOrganization };
