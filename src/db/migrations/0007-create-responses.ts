import { DataTypes } from 'sequelize';

import db from '../index';
import logger from '../../logger';

(async () => {
  try {
    await db.connect();
    const qi = db.getSequelize().getQueryInterface();
    const tableName = 'responses';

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
      attempt_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'attempts',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      question_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'questions',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      answer_data: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      is_correct: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      points_awarded: {
        type: DataTypes.DECIMAL(5, 2),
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
    await qi.addIndex(tableName, ['attempt_id'], {
      name: 'idx_responses_attempt_id',
    });

    await qi.addIndex(tableName, ['question_id'], {
      name: 'idx_responses_question_id',
    });

    await qi.addIndex(tableName, ['attempt_id', 'question_id'], {
      name: 'idx_responses_attempt_question',
      unique: true,
    });

    logger.info(`${tableName} table created successfully with indexes.`);
    process.exit(0);
  } catch (error) {
    logger.error('Migration 0007-create-responses failed', { error });
    process.exit(1);
  }
})();
