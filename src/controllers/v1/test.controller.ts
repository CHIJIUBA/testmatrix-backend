import { Request, Response } from 'express';

import BaseController from '../base.controller';
import TestService from '../../services/test.service';
import { TestStatuses } from '../../interfaces/models-interfaces/test.interface';

class TestController extends BaseController {
  private testService: TestService;

  constructor() {
    super();
    this.testService = new TestService();
  }

  public createTest = this.asyncHandler(async (req: Request, res: Response) => {
    const { title, description, settings, questions } = req.body;
    const { userId, organizationId } = req.user!;

    if (!organizationId) {
      this.sendError(res, 'Organization ID required to create tests', 403);
    } else {
      const test = await this.testService.createTest({
        organizationId,
        creatorId: userId,
        title,
        description,
        settings,
        questions,
      });
      this.sendSuccess(res, test, 'Test created successfully', 201);
    }
  });

  public getTest = this.asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const test = await this.testService.getTestWithQuestions(id);

    this.sendSuccess(res, test, 'Test retrieved successfully');
  });

  public listTests = this.asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.user!;
    const { status, creatorId } = req.query;

    if (!organizationId) {
      this.sendError(res, 'Organization ID required', 403);
    } else {
      const tests = await this.testService.getTestsByOrganization(organizationId, {
        status: status as TestStatuses,
        creatorId: creatorId as string,
      });

      this.sendSuccess(res, tests, 'Tests retrieved successfully');
    }
  });

  public updateTest = this.asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { title, description, settings, status } = req.body;

    const test = await this.testService.updateTest(id, {
      title,
      description,
      settings,
      status,
    });

    this.sendSuccess(res, test, 'Test updated successfully');
  });

  public deleteTest = this.asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    await this.testService.delete(id);

    this.sendSuccess(res, null, 'Test deleted successfully');
  });

  public publishTest = this.asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId, organizationId } = req.user!;

    if (!organizationId) {
      this.sendError(res, 'Organization ID required', 403);
    } else {
      const test = await this.testService.publishTest(id, userId, organizationId);

      this.sendSuccess(res, test, 'Test published successfully');
    }
  });

  public archiveTest = this.asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const test = await this.testService.archiveTest(id);

    this.sendSuccess(res, test, 'Test archived successfully');
  });

  public addQuestion = this.asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { type, content, points, metadata, orderIndex } = req.body;

    const question = await this.testService.addQuestion(id, {
      type,
      content,
      points,
      metadata,
      orderIndex,
    });

    this.sendSuccess(res, question, 'Question added successfully', 201);
  });

  public updateQuestion = this.asyncHandler(async (req: Request, res: Response) => {
    const { questionId } = req.params;
    const { type, content, points, metadata, orderIndex } = req.body;

    const question = await this.testService.updateQuestion(questionId, {
      type,
      content,
      points,
      metadata,
      orderIndex,
    });

    this.sendSuccess(res, question, 'Question updated successfully');
  });

  public deleteQuestion = this.asyncHandler(async (req: Request, res: Response) => {
    const { questionId } = req.params;

    await this.testService.deleteQuestion(questionId);

    this.sendSuccess(res, null, 'Question deleted successfully');
  });

  public getTestAttempts = this.asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { organizationId } = req.user!;

    if (!organizationId) {
      this.sendError(res, 'Organization ID required', 403);
    } else {
      const attempts = await this.testService.getTestAttempts(id, organizationId);
      this.sendSuccess(res, attempts, 'Attempts retrieved successfully');
    }
  });

  public getAttemptDetail = this.asyncHandler(async (req: Request, res: Response) => {
    const { attemptId } = req.params;
    const { organizationId } = req.user!;

    if (!organizationId) {
      this.sendError(res, 'Organization ID required', 403);
    } else {
      const attempt = await this.testService.getAttemptDetail(attemptId, organizationId);
      this.sendSuccess(res, attempt, 'Attempt details retrieved successfully');
    }
  });

  public gradeResponse = this.asyncHandler(async (req: Request, res: Response) => {
    const { responseId } = req.params;
    const { pointsAwarded } = req.body;
    const { organizationId } = req.user!;

    if (!organizationId) {
      this.sendError(res, 'Organization ID required', 403);
    } else if (typeof pointsAwarded !== 'number' || pointsAwarded < 0) {
      this.sendError(res, 'Invalid points awarded', 400);
    } else {
      const response = await this.testService.gradeResponse(
        responseId,
        pointsAwarded,
        organizationId,
      );
      this.sendSuccess(res, response, 'Response graded successfully');
    }
  });
}

export default TestController;
export { TestController };
