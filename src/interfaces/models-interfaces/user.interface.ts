export enum UserRoles {
  ADMIN = 'ADMIN',
  RECRUITER = 'RECRUITER',
  PROCTOR = 'PROCTOR',
  CANDIDATE = 'CANDIDATE',
}

export enum UserStatuses {
  ACTIVE = 'ACTIVE',
  INVITED = 'INVITED',
  SUSPENDED = 'SUSPENDED',
}

export interface UserAttributes {
  id: string;
  email: string;
  passwordHash: string;
  organizationId?: string;
  role: UserRoles;
  status: UserStatuses;
  createdAt?: Date;
  updatedAt?: Date;
}
