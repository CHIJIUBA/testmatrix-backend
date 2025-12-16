import { Request, Response } from 'express';
import BaseController from '../base.controller';
import ExamService from '../../services/exam.service';

class ExamController extends BaseController {
  private examService: ExamService;

  constructor() {
    super();
    this.examService = new ExamService();
  }

  public startExam = this.asyncHandler(async (req: Request, res: Response) => {
    const result = await this.examService.startExam(req.body);
    this.sendSuccess(res, result, 'Exam started');
  });

  public submitAnswer = this.asyncHandler(async (req: Request, res: Response) => {
    const result = await this.examService.submitAnswer(req.body);
    this.sendSuccess(res, result, 'Answer submitted');
  });

  public submitExam = this.asyncHandler(async (req: Request, res: Response) => {
    const result = await this.examService.submitExam(req.body);
    this.sendSuccess(res, result, 'Exam submitted');
  });
}

export default ExamController;
