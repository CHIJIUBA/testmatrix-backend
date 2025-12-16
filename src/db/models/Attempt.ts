import {
  DataTypes,
  Model,
  Sequelize,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { v4 as uuidv4 } from 'uuid';

import {
  AttemptAttributes,
  AttemptStatuses,
} from '../../interfaces/models-interfaces/attempt.interface';

export class Attempt
  extends Model<InferAttributes<Attempt>, InferCreationAttributes<Attempt>>
  implements AttemptAttributes
{
  public id!: CreationOptional<string>;
  public testId!: string;
  public candidateId!: string;
  public accessCode!: string;
  public startedAt!: CreationOptional<Date>;
  public completedAt!: CreationOptional<Date>;
  public score!: CreationOptional<number>;
  public status!: CreationOptional<AttemptStatuses>;
  public lastActivityAt!: CreationOptional<Date>;
}

export const initAttempt = (sequelize: Sequelize): void => {
  Attempt.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => uuidv4(),
        primaryKey: true,
      },
      testId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'tests',
          key: 'id',
        },
      },
      candidateId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'candidates',
          key: 'id',
        },
      },
      accessCode: {
        type: DataTypes.STRING(10),
        allowNull: false,
        unique: true,
      },
      startedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: () => new Date(),
      },
      completedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      score: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(AttemptStatuses)),
        allowNull: false,
        defaultValue: AttemptStatuses.IN_PROGRESS,
      },
      lastActivityAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Attempt',
      tableName: 'attempts',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['test_id'],
        },
        {
          fields: ['candidate_id'],
        },
        {
          fields: ['access_code'],
        },
      ],
    },
  );
};

export function associate() {
  // Associations set up in index.ts
}

export default Attempt;
