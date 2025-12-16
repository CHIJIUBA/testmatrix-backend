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
  TestAttributes,
  TestStatuses,
  AccessModes,
  TestSettings,
} from '../../interfaces/models-interfaces/test.interface';

export class Test
  extends Model<InferAttributes<Test>, InferCreationAttributes<Test>>
  implements TestAttributes
{
  public id!: CreationOptional<string>;
  public organizationId!: string;
  public creatorId!: string;
  public title!: string;
  public description!: CreationOptional<string>;
  public settings!: TestSettings;
  public status!: CreationOptional<TestStatuses>;
}

export const initTest = (sequelize: Sequelize): void => {
  Test.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => uuidv4(),
        primaryKey: true,
      },
      organizationId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'organizations',
          key: 'id',
        },
      },
      creatorId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      settings: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: {
          durationMins: 60,
          passingScore: 70,
          shuffleQuestions: false,
          accessMode: AccessModes.PUBLIC_LINK,
          proctoring: { captureFocus: true, captureWebcam: false },
        },
      },
      status: {
        type: DataTypes.ENUM(...Object.values(TestStatuses)),
        allowNull: false,
        defaultValue: TestStatuses.DRAFT,
      },
    },
    {
      sequelize,
      modelName: 'Test',
      tableName: 'tests',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['organization_id'],
        },
        {
          fields: ['creator_id'],
        },
      ],
    },
  );
};

export function associate() {
  // Associations set up in index.ts
}

export default Test;
