interface StartExamInput {
  accessCode: string;
  candidateEmail?: string;
  candidateExternalId?: string;
}

interface SubmitAnswerInput {
  examToken: string;
  questionId: string;
  answerData: any;
}

interface SubmitExamInput {
  examToken: string;
}
export { StartExamInput, SubmitAnswerInput, SubmitExamInput };
