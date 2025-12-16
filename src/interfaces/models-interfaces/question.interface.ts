export enum QuestionTypes {
  MCQ_SINGLE = 'MCQ_SINGLE',
  MCQ_MULTI = 'MCQ_MULTI',
  TEXT = 'TEXT',
  CODE = 'CODE',
}

export enum QuestionDifficulties {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

export interface QuestionOption {
  id: string;
  text: string;
}

export interface QuestionMetadata {
  options?: QuestionOption[];
  correctOptions?: string[];
  difficulty?: QuestionDifficulties;
  codeLanguage?: string;
  testCases?: any[];
  hints?: string;
}

export interface QuestionAttributes {
  id: string;
  testId: string;
  type: QuestionTypes;
  points: number;
  content: string;
  metadata: QuestionMetadata;
  orderIndex: number;
  createdAt?: Date;
  updatedAt?: Date;
}
