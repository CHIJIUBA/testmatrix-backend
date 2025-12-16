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
  UserAttributes,
  UserRoles,
  UserStatuses,
} from '../../interfaces/models-interfaces/user.interface';

export class User
  extends Model<InferAttributes<User>, InferCreationAttributes<User>>
  implements UserAttributes
{
  public id!: CreationOptional<string>;
  public email!: string;
  public passwordHash!: string;
  public organizationId?: CreationOptional<string>;
  public role!: UserRoles;
  public status!: UserStatuses;
}

export const initUser = (sequelize: Sequelize): void => {
  User.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => uuidv4(),
        primaryKey: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      organizationId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'organizations',
          key: 'id',
        },
      },
      role: {
        type: DataTypes.ENUM(...Object.values(UserRoles)),
        allowNull: false,
        defaultValue: UserRoles.CANDIDATE,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(UserStatuses)),
        allowNull: false,
        defaultValue: UserStatuses.ACTIVE,
      },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'users',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['email'],
        },
        {
          fields: ['organization_id'],
        },
      ],
    },
  );
};

export function associate() {
  // No associations for this model
}

export default User;
