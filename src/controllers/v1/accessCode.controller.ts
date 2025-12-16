import { Request, Response, NextFunction } from 'express';
import { AccessCodeService } from '../../services/accessCode.service';
import BaseController from '../base.controller';
import { BadRequestError } from '../../errors';

export default class AccessCodeController extends BaseController {
  private accessCodeService: AccessCodeService;

  constructor() {
    super();
    this.accessCodeService = new AccessCodeService();
  }

  /**
   * Generate a new access code for a test
   * POST /tests/:testId/access-codes
   */
  generateAccessCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { testId } = req.params;
      const { maxUses, expiresAt } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        throw new BadRequestError('User ID not found');
      }

      const accessCode = await this.accessCodeService.generateAccessCode({
        testId,
        maxUses: maxUses || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        createdBy: userId,
      });

      this.sendSuccess(res, accessCode, 'Access code generated successfully', 201);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all access codes for a test
   * GET /tests/:testId/access-codes
   */
  getAccessCodes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { testId } = req.params;

      const accessCodes = await this.accessCodeService.getAccessCodesForTest(testId);

      this.sendSuccess(res, accessCodes, 'Access codes retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * Deactivate an access code
   * PATCH /access-codes/:id/deactivate
   */
  deactivateAccessCode = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;

      const accessCode = await this.accessCodeService.deactivateAccessCode(id);

      this.sendSuccess(res, accessCode, 'Access code deactivated successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * Reactivate an access code
   * PATCH /access-codes/:id/reactivate
   */
  reactivateAccessCode = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;

      const accessCode = await this.accessCodeService.reactivateAccessCode(id);

      this.sendSuccess(res, accessCode, 'Access code reactivated successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete an access code
   * DELETE /access-codes/:id
   */
  deleteAccessCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      await this.accessCodeService.deleteAccessCode(id);

      this.sendSuccess(res, null, 'Access code deleted successfully');
    } catch (error) {
      next(error);
    }
  };
}
