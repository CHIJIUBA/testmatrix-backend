export interface OrganizationAttributes {
  id: string;
  name: string;
  domainSlug: string;
  settings?: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}
