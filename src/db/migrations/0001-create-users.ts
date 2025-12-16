import { DataTypes } from 'sequelize';

import db from '../index';
import logger from '../../logger';
import { UserRoles, UserStatuses } from '../../interfaces/models-interfaces/user.interface';

(async () => {
  try {
    await db.connect();
    const qi = db.getSequelize().getQueryInterface();
    const tableName = 'users';

    const tableExists = await qi
      .describeTable(tableName)
      .then(() => true)
      .catch(() => false);

    if (tableExists) {
      logger.info(`${tableName} table already exists, skipping creation.`);
      process.exit(0);
    }

    await qi.createTable(tableName, {
      id: {
        type: DataTypes.UUID,
        allowNull: false,
        primaryKey: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },
      password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      organization_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      role: {
        type: DataTypes.ENUM(...Object.values(UserRoles)),
        allowNull: false,
        defaultValue: UserRoles.CANDIDATE,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(UserStatuses)),
        allowNull: false,
        defaultValue: UserStatuses.ACTIVE,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });

    await qi.addIndex(tableName, ['email']);
    await qi.addIndex(tableName, ['organization_id']);

    logger.info(`${tableName} table created successfully.`);
    process.exit(0);
  } catch (error) {
    logger.error('Migration 0001-create-users failed', { error });
    process.exit(1);
  }
})();
