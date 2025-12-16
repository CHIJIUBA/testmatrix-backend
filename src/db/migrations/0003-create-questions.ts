import { DataTypes } from 'sequelize';

import db from '../index';
import logger from '../../logger';

(async () => {
  try {
    await db.connect();
    const qi = db.getSequelize().getQueryInterface();
    const tableName = 'questions';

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
      type: {
        type: DataTypes.ENUM('MCQ_SINGLE', 'MCQ_MULTI', 'TEXT', 'CODE'),
        allowNull: false,
      },
      points: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      metadata: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      order_index: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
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

    await qi.addIndex(tableName, ['test_id']);

    logger.info(`${tableName} table created successfully.`);
    process.exit(0);
  } catch (error) {
    logger.error('Migration 0003-create-questions failed', { error });
    process.exit(1);
  }
})();
