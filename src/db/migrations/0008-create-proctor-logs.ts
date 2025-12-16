import { DataTypes } from 'sequelize';

import db from '../index';
import logger from '../../logger';

(async () => {
  try {
    await db.connect();
    const qi = db.getSequelize().getQueryInterface();
    const tableName = 'proctor_logs';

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
        type: DataTypes.BIGINT,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      attempt_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'attempts',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      event_type: {
        type: DataTypes.ENUM('FOCUS_LOST', 'FOCUS_GAINED', 'FULLSCREEN_EXIT', 'BROWSER_RESIZE'),
        allowNull: false,
      },
      client_timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      server_timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      metadata: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });

    // Create indexes
    await qi.addIndex(tableName, ['attempt_id'], {
      name: 'idx_proctor_logs_attempt_id',
    });

    await qi.addIndex(tableName, ['event_type'], {
      name: 'idx_proctor_logs_event_type',
    });

    await qi.addIndex(tableName, ['server_timestamp'], {
      name: 'idx_proctor_logs_server_timestamp',
    });

    logger.info(`${tableName} table created successfully with indexes.`);
    process.exit(0);
  } catch (error) {
    logger.error('Migration 0008-create-proctor-logs failed', { error });
    process.exit(1);
  }
})();
