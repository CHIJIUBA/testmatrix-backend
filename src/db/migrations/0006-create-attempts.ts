import { DataTypes } from 'sequelize';

import db from '../index';
import logger from '../../logger';

(async () => {
  try {
    await db.connect();
    const qi = db.getSequelize().getQueryInterface();
    const tableName = 'attempts';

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
      candidate_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'candidates',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      access_code: {
        type: DataTypes.STRING(10),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('IN_PROGRESS', 'SUBMITTED', 'TERMINATED'),
        allowNull: false,
        defaultValue: 'IN_PROGRESS',
      },
      score: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
      },
      started_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      last_activity_at: {
        type: DataTypes.DATE,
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

    // Create indexes
    await qi.addIndex(tableName, ['test_id'], {
      name: 'idx_attempts_test_id',
    });

    await qi.addIndex(tableName, ['candidate_id'], {
      name: 'idx_attempts_candidate_id',
    });

    await qi.addIndex(tableName, ['status'], {
      name: 'idx_attempts_status',
    });

    await qi.addIndex(tableName, ['access_code'], {
      name: 'idx_attempts_access_code',
    });

    logger.info(`${tableName} table created successfully with indexes.`);
    process.exit(0);
  } catch (error) {
    logger.error('Migration 0006-create-attempts failed', { error });
    process.exit(1);
  }
})();
