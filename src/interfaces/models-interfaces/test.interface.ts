export enum TestStatuses {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum AccessModes {
  PUBLIC_LINK = 'PUBLIC_LINK',
  INVITE_ONLY = 'INVITE_ONLY',
}

export interface TestSettings {
  durationMins: number;
  passingScore: number;
  shuffleQuestions: boolean;
  accessMode: AccessModes;
  proctoring?: {
    captureFocus: boolean;
    captureWebcam: boolean;
  };
}

export interface TestAttributes {
  id: string;
  organizationId: string;
  creatorId: string;
  title: string;
  description?: string;
  settings: TestSettings;
  status: TestStatuses;
  createdAt?: Date;
  updatedAt?: Date;
}
