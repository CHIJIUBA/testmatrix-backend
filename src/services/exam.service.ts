import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';

import { Test, Question, Attempt, Response, Candidate } from '../db/models';
import { AttemptStatuses } from '../interfaces/models-interfaces/attempt.interface';
import { QuestionTypes } from '../interfaces/models-interfaces/question.interface';
import { TestStatuses } from '../interfaces/models-interfaces/test.interface';
import serverConfig from '../config/server.config';
import { BadRequestError, NotFoundError } from '../errors';
import {
  StartExamInput,
  SubmitAnswerInput,
  SubmitExamInput,
} from '../interfaces/exam-service/exam-service.interface';
import BaseService from './base.service';
import { AccessCodeService } from './accessCode.service';

class ExamService extends BaseService<Attempt> {
  private accessCodeService: AccessCodeService;

  constructor() {
    super(Attempt);
    this.accessCodeService = new AccessCodeService();
  }

  private generateExamToken(attemptId: string, testId: string): string {
    return jwt.sign({ attemptId, testId }, serverConfig.jwt.secret, { expiresIn: '2h' });
  }

  private decodeExamToken(token: string): { attemptId: string; testId: string } {
    try {
      return jwt.verify(token, serverConfig.jwt.secret) as { attemptId: string; testId: string };
    } catch (err) {
      throw new BadRequestError('Invalid or expired exam token');
    }
  }

  private sanitizeQuestions(questions: Question[]): any[] {
    return questions
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((q) => {
        const { correctOptions, ...restMeta } = q.metadata || {};
        return {
          id: q.id,
          type: q.type,
          points: q.points,
          content: q.content,
          orderIndex: q.orderIndex,
          metadata: restMeta,
        };
      });
  }

  private gradeQuestion(
    question: Question,
    answerData: any,
  ): { isCorrect: boolean | null; points: number | null } {
    console.log('==== GRADING QUESTION ====');
    console.log('Question ID:', question.id);
    console.log('Question Type:', question.type);
    console.log('Question Points:', question.points);
    console.log('Question Metadata:', JSON.stringify(question.metadata, null, 2));
    console.log('Answer Data Received:', JSON.stringify(answerData, null, 2));

    // Handle both camelCase and snake_case, and both string and array formats
    let correctOptions: string[] = [];
    const correctFromMeta = question.metadata?.correctOptions || question.metadata?.correct_options;

    if (typeof correctFromMeta === 'string') {
      // If it's a comma-separated string, split it
      correctOptions = correctFromMeta
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s);
    } else if (Array.isArray(correctFromMeta)) {
      correctOptions = correctFromMeta;
    }

    console.log('Extracted correctOptions:', correctOptions);

    // Handle both camelCase and snake_case for compatibility
    const selectedOptions = answerData?.selectedOptions || answerData?.selected_options || [];
    console.log('Extracted selectedOptions:', selectedOptions);

    if (question.type === QuestionTypes.MCQ_SINGLE) {
      const selected = Array.isArray(selectedOptions) ? selectedOptions[0] : selectedOptions;
      const expectedCorrect = correctOptions[0];
      const isCorrect = !!selected && correctOptions.length > 0 && selected === expectedCorrect;

      console.log('MCQ_SINGLE Comparison:');
      console.log('  Selected:', selected, typeof selected);
      console.log('  Expected:', expectedCorrect, typeof expectedCorrect);
      console.log('  Match:', selected === expectedCorrect);
      console.log('  IsCorrect:', isCorrect);
      console.log('  Points Awarded:', isCorrect ? question.points : 0);
      console.log('========================\n');

      return { isCorrect, points: isCorrect ? question.points : 0 };
    }

    if (question.type === QuestionTypes.MCQ_MULTI) {
      const selected = Array.isArray(selectedOptions) ? selectedOptions : [];
      const selectedSet = new Set(selected);
      const correctSet = new Set(correctOptions);
      const isSameSize = correctSet.size > 0 && selectedSet.size === correctSet.size;
      const isCorrect = isSameSize && [...correctSet].every((c) => selectedSet.has(c));

      console.log('MCQ_MULTI Comparison:');
      console.log('  Selected:', selected);
      console.log('  Expected:', correctOptions);
      console.log('  IsCorrect:', isCorrect);
      console.log('  Points Awarded:', isCorrect ? question.points : 0);
      console.log('========================\n');

      return { isCorrect, points: isCorrect ? question.points : 0 };
    }

    console.log('Not auto-graded (TEXT/CODE type)');
    console.log('========================\n');

    // Subjective/Code not auto-graded here
    return { isCorrect: null, points: null };
  }

  private computeTimeRemainingSeconds(startedAt: Date, durationMins: number): number {
    const elapsedMs = Date.now() - new Date(startedAt).getTime();
    const totalMs = durationMins * 60 * 1000;
    const remaining = Math.max(totalMs - elapsedMs, 0);
    return Math.floor(remaining / 1000);
  }

  public async startExam(input: StartExamInput) {
    const { accessCode, candidateEmail, candidateExternalId } = input;

    if (!accessCode) {
      throw new BadRequestError('accessCode is required');
    }

    // Validate access code
    const validation = await this.accessCodeService.validateAccessCode(accessCode);
    if (!validation.isValid) {
      throw new BadRequestError(validation.reason || 'Invalid access code');
    }

    const testId = validation.accessCode.testId;

    const test = await Test.findByPk(testId, { include: [{ model: Question, as: 'questions' }] });
    if (!test) {
      throw new NotFoundError('Test not found');
    }
    if (test.status !== TestStatuses.PUBLISHED) {
      throw new BadRequestError('Test is not published');
    }

    const identifierClauses = [
      candidateEmail ? { email: candidateEmail } : undefined,
      candidateExternalId ? { externalId: candidateExternalId } : undefined,
    ].filter(Boolean) as any;

    let candidate = await Candidate.findOne({
      where: { [Op.or]: identifierClauses },
    });

    if (!candidate) {
      candidate = await Candidate.create({
        email: candidateEmail,
        externalId: candidateExternalId,
      });
    }

    // Resume existing in-progress attempt if present
    let attempt = await Attempt.findOne({
      where: {
        testId,
        candidateId: candidate.id,
        status: AttemptStatuses.IN_PROGRESS,
      },
    });

    if (!attempt) {
      attempt = await Attempt.create({
        testId,
        candidateId: candidate.id,
        accessCode: validation.accessCode.code,
        status: AttemptStatuses.IN_PROGRESS,
        lastActivityAt: new Date(),
      });

      // Increment access code usage
      await this.accessCodeService.incrementUsage(validation.accessCode.id);
    }

    const examToken = this.generateExamToken(attempt.id, testId);
    const timeRemainingSeconds = this.computeTimeRemainingSeconds(
      attempt.startedAt,
      test.settings.durationMins,
    );

    const questions = (test as Test & { questions?: Question[] }).questions || [];
    const sanitizedQuestions = this.sanitizeQuestions(questions);

    return {
      examToken,
      attemptId: attempt.id,
      test: {
        id: test.id,
        title: test.title,
        settings: test.settings,
        questions: sanitizedQuestions,
      },
      timeRemaining: timeRemainingSeconds,
    };
  }

  public async submitAnswer(input: SubmitAnswerInput) {
    const { examToken, questionId, answerData } = input;
    if (!examToken || !questionId) {
      throw new BadRequestError('examToken and questionId are required');
    }

    const { attemptId, testId } = this.decodeExamToken(examToken);

    const attempt = await Attempt.findByPk(attemptId);
    if (!attempt) throw new NotFoundError('Attempt not found');
    if (attempt.status !== AttemptStatuses.IN_PROGRESS) {
      throw new BadRequestError('Attempt is not active');
    }

    const question = await Question.findByPk(questionId);
    if (!question || question.testId !== testId) {
      throw new BadRequestError('Question not found for this test');
    }

    const grading = this.gradeQuestion(question, answerData);

    const [response] = await Response.findOrCreate({
      where: { attemptId, questionId },
      defaults: {
        attemptId,
        questionId,
        answerData,
        isCorrect: grading.isCorrect ?? undefined,
        pointsAwarded: grading.points ?? undefined,
      },
    });

    if (response) {
      await response.update({
        answerData,
        isCorrect: grading.isCorrect ?? undefined,
        pointsAwarded: grading.points ?? undefined,
      });
    }

    await attempt.update({ lastActivityAt: new Date() });

    return {
      attemptId,
      questionId,
      isCorrect: grading.isCorrect,
      pointsAwarded: grading.points,
    };
  }

  public async submitExam(input: SubmitExamInput) {
    const { examToken } = input;
    if (!examToken) throw new BadRequestError('examToken is required');

    const { attemptId, testId } = this.decodeExamToken(examToken);

    const attempt = (await Attempt.findByPk(attemptId, {
      include: [{ model: Response, as: 'responses' }],
    })) as (Attempt & { responses?: Response[] }) | null;
    if (!attempt) throw new NotFoundError('Attempt not found');
    if (attempt.status !== AttemptStatuses.IN_PROGRESS) {
      throw new BadRequestError('Attempt is not active');
    }

    // Get test to retrieve passing score
    const test = await Test.findByPk(testId);
    if (!test) throw new NotFoundError('Test not found');

    const questions = await Question.findAll({ where: { testId } });

    let earnedPoints = 0;
    let totalPoints = 0;

    for (const question of questions) {
      totalPoints += question.points;

      const existing = attempt.responses?.find((r) => r.questionId === question.id);
      const grading = this.gradeQuestion(question, existing?.answerData);

      if (existing) {
        await existing.update({
          isCorrect: grading.isCorrect ?? undefined,
          pointsAwarded: grading.points ?? undefined,
        });
      }

      if (typeof grading.points === 'number') {
        earnedPoints += grading.points;
      }
    }

    // Calculate percentage and check if passed
    const percentage = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;
    const passingScore = test.settings?.passingScore || 70;
    const passed = percentage >= passingScore;

    await attempt.update({
      status: AttemptStatuses.SUBMITTED,
      completedAt: new Date(),
      lastActivityAt: new Date(),
      score: earnedPoints,
    });

    const resultData = {
      attemptId,
      score: earnedPoints,
      earnedPoints,
      totalPoints,
      passed,
    };

    console.log('SubmitExam result:', resultData);
    console.log(`Percentage: ${percentage}%, Passing: ${passingScore}%, Passed: ${passed}`);

    return resultData;
  }
}

export default ExamService;
