import { DataTypes } from 'sequelize';

import db from '../index';
import logger from '../../logger';

(async () => {
  try {
    await db.connect();
    const qi = db.getSequelize().getQueryInterface();
    const tableName = 'access_codes';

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
      test_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'tests',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      code: {
        type: DataTypes.STRING(10),
        allowNull: false,
        unique: true,
      },
      max_uses: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
      },
      current_uses: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_by: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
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

    // Create indexes
    await qi.addIndex(tableName, ['test_id'], {
      name: 'idx_access_codes_test_id',
    });

    await qi.addIndex(tableName, ['code'], {
      name: 'idx_access_codes_code',
      unique: true,
    });

    await qi.addIndex(tableName, ['is_active'], {
      name: 'idx_access_codes_is_active',
    });

    await qi.addIndex(tableName, ['expires_at'], {
      name: 'idx_access_codes_expires_at',
    });

    logger.info(`${tableName} table created successfully with indexes.`);
    process.exit(0);
  } catch (error) {
    logger.error('Migration 0004-create-access-codes failed', { error });
    process.exit(1);
  }
})();
