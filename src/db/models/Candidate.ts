import {
  DataTypes,
  Model,
  Sequelize,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { v4 as uuidv4 } from 'uuid';

import { CandidateAttributes } from '../../interfaces/models-interfaces/candidate.interface';

export class Candidate
  extends Model<InferAttributes<Candidate>, InferCreationAttributes<Candidate>>
  implements CandidateAttributes
{
  public id!: CreationOptional<string>;
  public email!: CreationOptional<string>;
  public externalId!: CreationOptional<string>;
}

export const initCandidate = (sequelize: Sequelize): void => {
  Candidate.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => uuidv4(),
        primaryKey: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: {
          isEmail: true,
        },
      },
      externalId: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Candidate',
      tableName: 'candidates',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['email'],
        },
        {
          fields: ['external_id'],
        },
      ],
    },
  );
};

export function associate() {
  // Associations set up in index.ts
}

export default Candidate;
