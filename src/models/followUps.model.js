export default (sequelize, DataTypes) => {
  const FollowUpModel = sequelize.define(
    'FollowUpModel',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      customerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      customerName: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      followUpType: {
        type: DataTypes.ENUM(
          'enquiry',
          'quotation',
          'order',
          'payment',
          'installation',
          'service',
          'general'
        ),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      followUpDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      followUpTime: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      priority: {
        type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
        allowNull: false,
        defaultValue: 'medium',
      },
      status: {
        type: DataTypes.ENUM('pending', 'inprogress', 'completed', 'rescheduled', 'cancelled'),
        allowNull: false,
        defaultValue: 'pending',
      },
    },
    {
      tableName: 'follow_ups',
      timestamps: true,
    }
  );

  FollowUpModel.associate = (models) => {
    if (models.CustomerModel) {
      FollowUpModel.belongsTo(models.CustomerModel, {
        foreignKey: 'customerId',
        as: 'customer',
      });
    }
    if (models.UsersModel) {
      FollowUpModel.belongsTo(models.UsersModel, {
        foreignKey: 'userId',
        as: 'user',
      });
    }
  };

  return FollowUpModel;
};
