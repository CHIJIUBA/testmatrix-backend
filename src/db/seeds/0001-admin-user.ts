import argon2 from 'argon2';
import { v4 as uuidv4 } from 'uuid';
import { UserRoles, UserStatuses } from '../../interfaces/models-interfaces/user.interface';

import db from '../index';
import { User, initModels } from '../models';
import logger from '../../logger';

const ADMIN_EMAIL = 'chijiubaonyedikachukwu@gmail.com';
const ADMIN_PASSWORD = 'Admin@123';

(async () => {
  try {
    await db.connect();
    // Ensure models are initialized (connect already does this, but keep explicit for clarity)
    if (!User.sequelize) {
      await initModels(db.getSequelize());
    }

    const existing = await User.findOne({ where: { email: ADMIN_EMAIL } });

    if (existing) {
      logger.info('Admin user already exists, skipping seed.');
      process.exit(0);
    }

    const passwordHash = await argon2.hash(ADMIN_PASSWORD);

    await User.create({
      id: uuidv4(),
      email: ADMIN_EMAIL,
      passwordHash,
      role: UserRoles.ADMIN,
      status: UserStatuses.ACTIVE,
    });

    logger.info(`Seeded admin user: ${ADMIN_EMAIL}`);
    process.exit(0);
  } catch (error) {
    logger.error('Seed 0001-admin-user failed', { error });
    process.exit(1);
  }
})();
