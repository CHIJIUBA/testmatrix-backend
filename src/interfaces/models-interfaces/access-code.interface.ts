export interface AccessCodeAttributes {
  id: string;
  testId: string;
  code: string;
  maxUses: number | null; // null = unlimited
  currentUses: number;
  expiresAt: Date | null; // null = no expiry
  isActive: boolean;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}
