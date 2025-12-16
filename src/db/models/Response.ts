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
  ResponseAttributes,
  ResponseAnswerData,
} from '../../interfaces/models-interfaces/response.interface';

export class Response
  extends Model<InferAttributes<Response>, InferCreationAttributes<Response>>
  implements ResponseAttributes
{
  public id!: CreationOptional<string>;
  public attemptId!: string;
  public questionId!: string;
  public answerData!: ResponseAnswerData;
  public isCorrect!: CreationOptional<boolean>;
  public pointsAwarded!: CreationOptional<number>;
}

export const initResponse = (sequelize: Sequelize): void => {
  Response.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => uuidv4(),
        primaryKey: true,
      },
      attemptId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'attempts',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      questionId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'questions',
          key: 'id',
        },
      },
      answerData: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: {},
      },
      isCorrect: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      pointsAwarded: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Response',
      tableName: 'responses',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['attempt_id'],
        },
        {
          fields: ['question_id'],
        },
      ],
    },
  );
};

export function associate() {
  // Associations set up in index.ts
}

export default Response;
