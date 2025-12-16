import { Router } from 'express';

import TestController from '../../controllers/v1/test.controller';
import AccessCodeController from '../../controllers/v1/accessCode.controller';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import testValidation from '../../middleware/validations/test-validation.middleware';

class TestRoutes {
  public router: Router;

  private controller: TestController;
  private accessCodeController: AccessCodeController;

  constructor() {
    this.router = Router();
    this.controller = new TestController();
    this.accessCodeController = new AccessCodeController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // All test routes require authentication
    this.router.use(requireAuth);

    // List tests (all authenticated users)
    this.router.get('/', this.controller.listTests);

    // Get single test (all authenticated users)
    this.router.get('/:id', this.controller.getTest);

    // Create test (ADMIN, RECRUITER only)
    this.router.post(
      '/',
      requireRole(['ADMIN', 'RECRUITER']),
      testValidation.validateCreateTest,
      this.controller.createTest,
    );

    // Update test (ADMIN, RECRUITER only)
    this.router.put(
      '/:id',
      requireRole(['ADMIN', 'RECRUITER']),
      testValidation.validateUpdateTest,
      this.controller.updateTest,
    );

    // Delete test (ADMIN, RECRUITER only)
    this.router.delete('/:id', requireRole(['ADMIN', 'RECRUITER']), this.controller.deleteTest);

    // Publish test (ADMIN, RECRUITER only)
    this.router.patch(
      '/:id/publish',
      requireRole(['ADMIN', 'RECRUITER']),
      this.controller.publishTest,
    );

    // Archive test (ADMIN, RECRUITER only)
    this.router.post(
      '/:id/archive',
      requireRole(['ADMIN', 'RECRUITER']),
      this.controller.archiveTest,
    );

    // Test attempts and results (ADMIN, RECRUITER only)
    this.router.get(
      '/:id/attempts',
      requireRole(['ADMIN', 'RECRUITER']),
      this.controller.getTestAttempts,
    );

    // Question management (ADMIN, RECRUITER only)
    this.router.post(
      '/:id/questions',
      requireRole(['ADMIN', 'RECRUITER']),
      testValidation.validateAddQuestion,
      this.controller.addQuestion,
    );

    this.router.put(
      '/:id/questions/:questionId',
      requireRole(['ADMIN', 'RECRUITER']),
      testValidation.validateUpdateQuestion,
      this.controller.updateQuestion,
    );

    this.router.delete(
      '/:id/questions/:questionId',
      requireRole(['ADMIN', 'RECRUITER']),
      this.controller.deleteQuestion,
    );

    // Access Code Management (ADMIN, RECRUITER only)
    this.router.post(
      '/:testId/access-codes',
      requireRole(['ADMIN', 'RECRUITER']),
      this.accessCodeController.generateAccessCode,
    );

    this.router.get(
      '/:testId/access-codes',
      requireRole(['ADMIN', 'RECRUITER']),
      this.accessCodeController.getAccessCodes,
    );

    // Access code actions (separate routes for better organization)
    this.router.patch(
      '/access-codes/:id/deactivate',
      requireRole(['ADMIN', 'RECRUITER']),
      this.accessCodeController.deactivateAccessCode,
    );

    this.router.patch(
      '/access-codes/:id/reactivate',
      requireRole(['ADMIN', 'RECRUITER']),
      this.accessCodeController.reactivateAccessCode,
    );

    this.router.delete(
      '/access-codes/:id',
      requireRole(['ADMIN', 'RECRUITER']),
      this.accessCodeController.deleteAccessCode,
    );

    // Attempt detail and grading (ADMIN, RECRUITER only)
    this.router.get(
      '/attempts/:attemptId',
      requireRole(['ADMIN', 'RECRUITER']),
      this.controller.getAttemptDetail,
    );

    this.router.patch(
      '/responses/:responseId/grade',
      requireRole(['ADMIN', 'RECRUITER']),
      this.controller.gradeResponse,
    );
  }
}

export default new TestRoutes().router;
