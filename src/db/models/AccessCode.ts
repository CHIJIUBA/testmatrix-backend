import {
  DataTypes,
  Model,
  Sequelize,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import { AccessCodeAttributes } from '../../interfaces/models-interfaces/access-code.interface';

export class AccessCode
  extends Model<InferAttributes<AccessCode>, InferCreationAttributes<AccessCode>>
  implements AccessCodeAttributes
{
  public id!: CreationOptional<string>;
  public testId!: string;
  public code!: string;
  public maxUses!: CreationOptional<number | null>;
  public currentUses!: CreationOptional<number>;
  public expiresAt!: CreationOptional<Date | null>;
  public isActive!: CreationOptional<boolean>;
  public createdBy!: string;
  public createdAt!: CreationOptional<Date>;
  public updatedAt!: CreationOptional<Date>;
}

export const initAccessCode = (sequelize: Sequelize): void => {
  AccessCode.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => uuidv4(),
        primaryKey: true,
      },
      testId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'test_id',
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
        validate: {
          isUppercase: true,
          len: [6, 10],
        },
      },
      maxUses: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
        field: 'max_uses',
      },
      currentUses: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'current_uses',
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
        field: 'expires_at',
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'is_active',
      },
      createdBy: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'created_by',
        references: {
          model: 'users',
          key: 'id',
        },
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: 'updated_at',
      },
    },
    {
      sequelize,
      tableName: 'access_codes',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['test_id'] },
        { fields: ['code'], unique: true },
        { fields: ['is_active'] },
        { fields: ['expires_at'] },
      ],
    },
  );
};
