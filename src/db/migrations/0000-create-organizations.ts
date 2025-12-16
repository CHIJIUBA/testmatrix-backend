import { DataTypes } from 'sequelize';

import db from '../index';
import logger from '../../logger';

(async () => {
  try {
    await db.connect();
    const qi = db.getSequelize().getQueryInterface();
    const tableName = 'organizations';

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
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      domain_slug: {
        type: DataTypes.STRING(255),
        allowNull: true,
        unique: true,
      },
      settings: {
        type: DataTypes.JSON,
        allowNull: true,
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

    await qi.addIndex(tableName, ['domain_slug']);

    logger.info(`${tableName} table created successfully.`);
    process.exit(0);
  } catch (error) {
    logger.error('Migration 0000-create-organizations failed', { error });
    process.exit(1);
  }
})();
