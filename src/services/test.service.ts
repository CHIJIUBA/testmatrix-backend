import { WhereOptions } from 'sequelize';

import { Test, Question } from '../db/models';
import BaseService from './base.service';
import { NotFoundError, BadRequestError } from '../errors';
import {
  TestStatuses,
  AccessModes,
  TestSettings,
} from '../interfaces/models-interfaces/test.interface';
import {
  CreateTestInput,
  UpdateTestInput,
  CreateQuestionInput,
} from '../interfaces/test-service/test-service.interface';

class TestService extends BaseService<Test> {
  constructor() {
    super(Test);
  }

  async createTest(input: CreateTestInput): Promise<Test> {
    const { questions, settings, ...testData } = input;

    console.log('=== CREATE TEST ===');
    console.log('Number of questions:', questions?.length || 0);

    // Merge user settings with defaults to ensure complete TestSettings object
    const defaultSettings: TestSettings = {
      durationMins: 60,
      passingScore: 70,
      shuffleQuestions: false,
      accessMode: AccessModes.PUBLIC_LINK,
      proctoring: { captureFocus: true, captureWebcam: false },
    };

    const test = await Test.create({
      ...testData,
      settings: { ...defaultSettings, ...settings },
      status: TestStatuses.DRAFT,
    });

    if (questions && questions.length > 0) {
      const questionRecords = questions.map((q, index) => {
        console.log(`Question ${index} metadata received:`, JSON.stringify(q.metadata, null, 2));

        return {
          testId: test.id,
          type: q.type,
          content: q.content,
          points: q.points || 1,
          metadata: q.metadata,
          orderIndex: q.orderIndex ?? index,
        };
      });

      console.log('Question records to create:', JSON.stringify(questionRecords, null, 2));
      await Question.bulkCreate(questionRecords);
    }

    return this.getTestWithQuestions(test.id);
  }

  async updateTest(testId: string, input: UpdateTestInput): Promise<Test> {
    const test = await this.getById(testId);

    if (test.status === TestStatuses.ARCHIVED) {
      throw new BadRequestError('Cannot update archived test');
    }

    // If settings are provided, merge with existing to ensure complete TestSettings object
    const updateData: any = { ...input };
    if (input.settings) {
      updateData.settings = {
        ...test.settings,
        ...input.settings,
      };
    }

    await test.update(updateData);
    return this.getTestWithQuestions(testId);
  }

  async getTestWithQuestions(testId: string): Promise<Test> {
    const test = await Test.findByPk(testId, {
      include: [
        {
          model: Question,
          as: 'questions',
          separate: true,
          order: [['orderIndex', 'ASC']],
        },
      ],
    });

    if (!test) {
      throw new NotFoundError('Test not found');
    }

    return test;
  }

  async getTestsByOrganization(
    organizationId: string,
    options?: { status?: TestStatuses; creatorId?: string },
  ): Promise<Test[]> {
    const where: WhereOptions<Test> = { organizationId };

    if (options?.status) {
      where.status = options.status;
    }

    if (options?.creatorId) {
      where.creatorId = options.creatorId;
    }

    return Test.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });
  }

  async publishTest(testId: string, userId: string, organizationId: string): Promise<Test> {
    const test = await this.getTestWithQuestions(testId);

    // Verify ownership
    if (test.organizationId !== organizationId) {
      throw new BadRequestError('Unauthorized to publish this test');
    }

    const questions = await Question.count({ where: { testId } });
    if (questions === 0) {
      throw new BadRequestError('Cannot publish test without questions');
    }

    if (test.status === TestStatuses.PUBLISHED) {
      throw new BadRequestError('Test is already published');
    }

    await test.update({ status: TestStatuses.PUBLISHED });
    return test;
  }

  async archiveTest(testId: string): Promise<Test> {
    const test = await this.getById(testId);
    await test.update({ status: TestStatuses.ARCHIVED });
    return test;
  }

  async addQuestion(testId: string, input: CreateQuestionInput): Promise<Question> {
    const test = await this.getById(testId);

    if (test.status === TestStatuses.ARCHIVED) {
      throw new BadRequestError('Cannot add questions to archived test');
    }

    const maxOrder = await Question.max('orderIndex', { where: { testId } });
    const orderIndex = input.orderIndex ?? ((maxOrder as number) || 0) + 1;

    return Question.create({
      testId,
      type: input.type,
      content: input.content,
      points: input.points || 1,
      metadata: input.metadata,
      orderIndex,
    });
  }

  async updateQuestion(questionId: string, input: Partial<CreateQuestionInput>): Promise<Question> {
    const question = await Question.findByPk(questionId);
    if (!question) {
      throw new NotFoundError('Question not found');
    }

    await question.update(input);
    return question;
  }

  async deleteQuestion(questionId: string): Promise<void> {
    const question = await Question.findByPk(questionId);
    if (!question) {
      throw new NotFoundError('Question not found');
    }

    await question.destroy();
  }

  async getTestAttempts(testId: string, organizationId: string): Promise<any[]> {
    const { Attempt, Candidate } = await import('../db/models');

    const test = await this.getById(testId);
    if (test.organizationId !== organizationId) {
      throw new BadRequestError('Unauthorized to view attempts for this test');
    }

    const attempts = await Attempt.findAll({
      where: { testId },
      include: [
        {
          model: Candidate,
          as: 'candidate',
          attributes: ['id', 'email', 'externalId'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    return attempts;
  }

  async getAttemptDetail(attemptId: string, organizationId: string): Promise<any> {
    const { Attempt, Candidate, Response, Question } = await import('../db/models');

    const attempt = await Attempt.findByPk(attemptId, {
      include: [
        {
          model: Candidate,
          as: 'candidate',
          attributes: ['id', 'email', 'fullName'],
        },
        {
          model: Response,
          as: 'responses',
          include: [
            {
              model: Question,
              as: 'question',
              attributes: ['id', 'content', 'type', 'points'],
            },
          ],
        },
      ],
    });

    if (!attempt) {
      throw new NotFoundError('Attempt not found');
    }

    // Verify ownership through test
    const test = await this.getById(attempt.testId);
    if (test.organizationId !== organizationId) {
      throw new BadRequestError('Unauthorized to view this attempt');
    }

    // Include test info in response
    return {
      ...attempt.toJSON(),
      test: {
        title: test.title,
        settings: test.settings,
      },
    };
  }

  async gradeResponse(
    responseId: string,
    pointsAwarded: number,
    organizationId: string,
  ): Promise<any> {
    const { Response, Question, Attempt } = await import('../db/models');

    const response = await Response.findByPk(responseId);

    if (!response) {
      throw new NotFoundError('Response not found');
    }

    // Verify ownership
    const attempt = await Attempt.findByPk(response.attemptId);
    if (!attempt) {
      throw new NotFoundError('Attempt not found');
    }

    const test = await this.getById(attempt.testId);
    if (test.organizationId !== organizationId) {
      throw new BadRequestError('Unauthorized to grade this response');
    }

    // Fetch the question to validate points
    const question = await Question.findByPk(response.questionId);
    if (!question) {
      throw new NotFoundError('Question not found');
    }

    if (pointsAwarded > question.points) {
      throw new BadRequestError(
        `Points awarded cannot exceed question points (${question.points})`,
      );
    }

    await response.update({
      pointsAwarded,
      isCorrect: pointsAwarded === question.points,
    });

    // Recalculate attempt score
    const allResponses = await Response.findAll({
      where: { attemptId: attempt.id },
    });

    let totalPoints = 0;
    let earnedPoints = 0;

    for (const r of allResponses) {
      const q = await Question.findByPk(r.questionId);
      if (q) {
        totalPoints += q.points;
        earnedPoints += r.pointsAwarded || 0;
      }
    }

    const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;

    await attempt.update({ score });

    return response;
  }
}

export default TestService;
export { TestService, CreateTestInput, CreateQuestionInput, UpdateTestInput };
