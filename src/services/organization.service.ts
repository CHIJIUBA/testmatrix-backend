import { WhereOptions } from 'sequelize';

import { Organization } from '../db/models';
import BaseService from './base.service';
import { NotFoundError, ConflictError } from '../errors';
import { OrganizationAttributes } from '../interfaces/models-interfaces/organization.interface';
import {
  CreateOrganizationInput,
  UpdateOrganizationInput,
} from '../interfaces/organization-service/organization-service.interface';

class OrganizationService extends BaseService<Organization> {
  constructor() {
    super(Organization);
  }

  async createOrganization(input: CreateOrganizationInput): Promise<Organization> {
    const exists = await Organization.findOne({ where: { domainSlug: input.domainSlug } });
    if (exists) {
      throw new ConflictError('Domain slug already in use');
    }

    return Organization.create({
      name: input.name,
      domainSlug: input.domainSlug,
      settings: input.settings || {},
    });
  }

  async updateOrganization(id: string, input: UpdateOrganizationInput): Promise<Organization> {
    const org = await this.getById(id);

    if (input.domainSlug && input.domainSlug !== org.domainSlug) {
      const exists = await Organization.findOne({ where: { domainSlug: input.domainSlug } });
      if (exists) {
        throw new ConflictError('Domain slug already in use');
      }
    }

    await org.update(input);
    return org;
  }

  async listOrganizations(where?: WhereOptions<Organization>): Promise<Organization[]> {
    return Organization.findAll({ where, order: [['createdAt', 'DESC']] });
  }

  async getOrganization(id: string): Promise<Organization> {
    const org = await Organization.findByPk(id);
    if (!org) {
      throw new NotFoundError('Organization not found');
    }
    return org;
  }

  async deleteOrganization(id: string): Promise<void> {
    const org = await this.getById(id);
    await org.destroy();
  }
}

export default OrganizationService;
export { OrganizationService, CreateOrganizationInput, UpdateOrganizationInput };
