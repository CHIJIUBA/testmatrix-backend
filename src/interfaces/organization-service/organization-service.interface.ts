interface CreateOrganizationInput {
  name: string;
  domainSlug: string;
  settings?: Record<string, any>;
}

interface UpdateOrganizationInput {
  name?: string;
  domainSlug?: string;
  settings?: Record<string, any>;
}

export { CreateOrganizationInput, UpdateOrganizationInput };
