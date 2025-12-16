import { Router } from 'express';
import OrganizationController from '../../controllers/v1/organization.controller';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import {
  validateCreateOrganization,
  validateUpdateOrganization,
} from '../../middleware/validations/organization-validation.middleware';

class OrganizationRoutes {
  public router: Router;

  private controller: OrganizationController;

  constructor() {
    this.router = Router();
    this.controller = new OrganizationController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // All organization routes require authentication and admin role
    this.router.use(requireAuth);
    this.router.use(requireRole(['ADMIN']));

    // List organizations
    this.router.get('/', this.controller.list);

    // Get single organization
    this.router.get('/:id', this.controller.get);

    // Create organization
    this.router.post('/', validateCreateOrganization, this.controller.create);

    // Update organization
    this.router.put('/:id', validateUpdateOrganization, this.controller.update);

    // Delete organization
    this.router.delete('/:id', this.controller.delete);
  }
}

export default new OrganizationRoutes().router;
