import { Test } from '../../db/models';
import { TestStatuses } from '../models-interfaces/test.interface';
import { QuestionTypes } from '../models-interfaces/question.interface';
interface CreateTestInput {
  organizationId: string;
  creatorId: string;
  title: string;
  description?: string;
  settings?: Partial<Test['settings']>;
  questions?: CreateQuestionInput[];
}

interface CreateQuestionInput {
  type: QuestionTypes;
  content: string;
  points?: number;
  metadata: Record<string, any>;
  orderIndex?: number;
}

interface UpdateTestInput {
  title?: string;
  description?: string;
  settings?: Partial<Test['settings']>;
  status?: TestStatuses;
}

export { CreateTestInput, UpdateTestInput, CreateQuestionInput };
