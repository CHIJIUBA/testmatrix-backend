export interface ResponseAnswerData {
  selectedOptions?: string[];
  code?: string;
  output?: string;
  textAnswer?: string;
}

export interface ResponseAttributes {
  id: string;
  attemptId: string;
  questionId: string;
  answerData: ResponseAnswerData;
  isCorrect?: boolean;
  pointsAwarded?: number;
  createdAt?: Date;
  updatedAt?: Date;
}
