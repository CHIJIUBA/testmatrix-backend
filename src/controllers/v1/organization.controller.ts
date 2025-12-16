import { Request, Response } from 'express';

import BaseController from '../base.controller';
import OrganizationService from '../../services/organization.service';
import { Organization } from '../../db/models';

class OrganizationController extends BaseController {
  private organizationService: OrganizationService;

  constructor() {
    super();
    this.organizationService = new OrganizationService();
  }

  public list = this.asyncHandler(async (_req: Request, res: Response) => {
    const orgs = await this.organizationService.listOrganizations();
    this.sendSuccess<Organization[]>(res, orgs, 'Organizations retrieved successfully');
  });

  public get = this.asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const org = await this.organizationService.getOrganization(id);
    this.sendSuccess<Organization>(res, org, 'Organization retrieved successfully');
  });

  public create = this.asyncHandler(async (req: Request, res: Response) => {
    const { name, domainSlug, settings } = req.body;
    const org = await this.organizationService.createOrganization({ name, domainSlug, settings });
    this.sendSuccess<Organization>(res, org, 'Organization created successfully', 201);
  });

  public update = this.asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, domainSlug, settings } = req.body;
    const org = await this.organizationService.updateOrganization(id, {
      name,
      domainSlug,
      settings,
    });
    this.sendSuccess<Organization>(res, org, 'Organization updated successfully');
  });

  public delete = this.asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    await this.organizationService.deleteOrganization(id);
    this.sendSuccess(res, null, 'Organization deleted successfully');
  });
}

export default OrganizationController;
export { OrganizationController };
