import {
  DataTypes,
  Model,
  Sequelize,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { v4 as uuidv4 } from 'uuid';

import { OrganizationAttributes } from '../../interfaces/models-interfaces/organization.interface';

export class Organization
  extends Model<InferAttributes<Organization>, InferCreationAttributes<Organization>>
  implements OrganizationAttributes
{
  public id!: CreationOptional<string>;
  public name!: string;
  public domainSlug!: string;
  public settings!: CreationOptional<Record<string, any>>;
}

export const initOrganization = (sequelize: Sequelize): void => {
  Organization.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => uuidv4(),
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      domainSlug: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },
      settings: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: { logoUrl: '', themeColor: '#000000' },
      },
    },
    {
      sequelize,
      modelName: 'Organization',
      tableName: 'organizations',
      timestamps: true,
      underscored: true,
    },
  );
};

export function associate() {
  // Associations set up in index.ts
}

export default Organization;
