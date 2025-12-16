import {
  DataTypes,
  Model,
  Sequelize,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';

import {
  ProctorLogAttributes,
  ProctorEventTypes,
  ProctorLogMetadata,
} from '../../interfaces/models-interfaces/proctor-log.interface';

export class ProctorLog
  extends Model<InferAttributes<ProctorLog>, InferCreationAttributes<ProctorLog>>
  implements ProctorLogAttributes
{
  public id!: CreationOptional<number>;
  public attemptId!: string;
  public eventType!: ProctorEventTypes;
  public clientTimestamp!: Date;
  public serverTimestamp!: CreationOptional<Date>;
  public metadata!: CreationOptional<ProctorLogMetadata>;
}

export const initProctorLog = (sequelize: Sequelize): void => {
  ProctorLog.init(
    {
      id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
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
      eventType: {
        type: DataTypes.ENUM(...Object.values(ProctorEventTypes)),
        allowNull: false,
      },
      clientTimestamp: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      serverTimestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: () => new Date(),
      },
      metadata: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: {},
      },
    },
    {
      sequelize,
      modelName: 'ProctorLog',
      tableName: 'proctor_logs',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['attempt_id'],
        },
        {
          fields: ['event_type'],
        },
      ],
    },
  );
};

export function associate() {
  // Associations set up in index.ts
}

export default ProctorLog;
