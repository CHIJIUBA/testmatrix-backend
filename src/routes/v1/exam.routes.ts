import { Router } from 'express';
import ExamController from '../../controllers/v1/exam.controller';
import {
  examTokenRequired,
  validateAnswerPayload,
  validateSubmitPayload,
} from '../../middleware/exam.middleware';

class ExamRoutes {
  public router: Router;

  private controller: ExamController;

  constructor() {
    this.router = Router();
    this.controller = new ExamController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // Candidate exam endpoints (no auth token required; controlled via exam token/access code)
    this.router.post('/start', this.controller.startExam);
    this.router.post(
      '/answer',
      examTokenRequired,
      validateAnswerPayload,
      this.controller.submitAnswer,
    );
    this.router.post(
      '/submit',
      examTokenRequired,
      validateSubmitPayload,
      this.controller.submitExam,
    );
  }
}

export default new ExamRoutes().router;
