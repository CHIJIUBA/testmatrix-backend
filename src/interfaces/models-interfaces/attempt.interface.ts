export enum AttemptStatuses {
  IN_PROGRESS = 'IN_PROGRESS',
  SUBMITTED = 'SUBMITTED',
  TERMINATED = 'TERMINATED',
}

export interface AttemptAttributes {
  id: string;
  testId: string;
  candidateId: string;
  accessCode: string;
  startedAt: Date;
  completedAt?: Date;
  score?: number;
  status: AttemptStatuses;
  lastActivityAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}
