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
  QuestionAttributes,
  QuestionTypes,
  QuestionMetadata,
} from '../../interfaces/models-interfaces/question.interface';

export class Question
  extends Model<InferAttributes<Question>, InferCreationAttributes<Question>>
  implements QuestionAttributes
{
  public id!: CreationOptional<string>;
  public testId!: string;
  public type!: QuestionTypes;
  public points!: CreationOptional<number>;
  public content!: string;
  public metadata!: QuestionMetadata;
  public orderIndex!: CreationOptional<number>;
}

export const initQuestion = (sequelize: Sequelize): void => {
  Question.init(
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
        onDelete: 'CASCADE',
      },
      type: {
        type: DataTypes.ENUM(...Object.values(QuestionTypes)),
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
        defaultValue: {},
      },
      orderIndex: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      modelName: 'Question',
      tableName: 'questions',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['test_id'],
        },
      ],
    },
  );
};

export function associate() {
  // Associations set up in index.ts
}

export default Question;
