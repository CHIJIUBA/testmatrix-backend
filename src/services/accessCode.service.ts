import { AccessCode } from '../db/models';
import { BaseService } from './base.service';
import { BadRequestError, NotFoundError } from '../errors';

interface GenerateAccessCodeInput {
  testId: string;
  maxUses?: number | null;
  expiresAt?: Date | null;
  createdBy: string;
}

interface ValidateAccessCodeResult {
  accessCode: AccessCode;
  isValid: boolean;
  reason?: string;
}

export class AccessCodeService extends BaseService<AccessCode> {
  constructor() {
    super(AccessCode);
  }

  /**
   * Generate a unique random access code (6-8 characters, alphanumeric uppercase)
   */
  private generateUniqueCode(length: number = 6): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < length; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  /**
   * Generate a new access code for a test
   */
  async generateAccessCode(input: GenerateAccessCodeInput): Promise<AccessCode> {
    const { testId, maxUses = null, expiresAt = null, createdBy } = input;

    // Generate unique code (retry if collision)
    let code: string;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      code = this.generateUniqueCode(6);
      const existing = await AccessCode.findOne({ where: { code } });
      if (!existing) break;
      attempts++;
    } while (attempts < maxAttempts);

    if (attempts >= maxAttempts) {
      throw new BadRequestError('Failed to generate unique access code. Please try again.');
    }

    const accessCode = await AccessCode.create({
      testId,
      code,
      maxUses,
      expiresAt,
      createdBy,
      currentUses: 0,
      isActive: true,
    });

    return accessCode;
  }

  /**
   * Get all access codes for a test
   */
  async getAccessCodesForTest(testId: string): Promise<AccessCode[]> {
    const accessCodes = await AccessCode.findAll({
      where: { testId },
      order: [['createdAt', 'DESC']],
    });

    return accessCodes;
  }

  /**
   * Validate an access code and check if it can be used
   */
  async validateAccessCode(code: string): Promise<ValidateAccessCodeResult> {
    const accessCode = await AccessCode.findOne({ where: { code } });

    if (!accessCode) {
      return {
        accessCode: null as any,
        isValid: false,
        reason: 'Access code not found',
      };
    }

    // Check if active
    if (!accessCode.isActive) {
      return {
        accessCode,
        isValid: false,
        reason: 'Access code has been deactivated',
      };
    }

    // Check expiry
    if (accessCode.expiresAt && new Date() > accessCode.expiresAt) {
      return {
        accessCode,
        isValid: false,
        reason: 'Access code has expired',
      };
    }

    // Check usage limit
    if (accessCode.maxUses !== null && accessCode.currentUses >= accessCode.maxUses) {
      return {
        accessCode,
        isValid: false,
        reason: 'Access code has reached maximum usage limit',
      };
    }

    return {
      accessCode,
      isValid: true,
    };
  }

  /**
   * Increment usage counter for an access code
   */
  async incrementUsage(accessCodeId: string): Promise<void> {
    const accessCode = await AccessCode.findByPk(accessCodeId);
    if (!accessCode) {
      throw new NotFoundError('Access code not found');
    }

    await accessCode.update({
      currentUses: accessCode.currentUses + 1,
    });
  }

  /**
   * Deactivate an access code
   */
  async deactivateAccessCode(accessCodeId: string): Promise<AccessCode> {
    const accessCode = await AccessCode.findByPk(accessCodeId);
    if (!accessCode) {
      throw new NotFoundError('Access code not found');
    }

    await accessCode.update({ isActive: false });
    return accessCode;
  }

  /**
   * Reactivate an access code
   */
  async reactivateAccessCode(accessCodeId: string): Promise<AccessCode> {
    const accessCode = await AccessCode.findByPk(accessCodeId);
    if (!accessCode) {
      throw new NotFoundError('Access code not found');
    }

    // Check if expired
    if (accessCode.expiresAt && new Date() > accessCode.expiresAt) {
      throw new BadRequestError('Cannot reactivate expired access code');
    }

    await accessCode.update({ isActive: true });
    return accessCode;
  }

  /**
   * Delete an access code
   */
  async deleteAccessCode(accessCodeId: string): Promise<void> {
    const accessCode = await AccessCode.findByPk(accessCodeId);
    if (!accessCode) {
      throw new NotFoundError('Access code not found');
    }

    await accessCode.destroy();
  }
}
