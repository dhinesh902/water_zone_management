export default (sequelize, DataTypes) => {
  const ServiceModel = sequelize.define(
    'ServiceModel',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      customerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      customerName: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      invoiceId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      serviceType: {
        type: DataTypes.ENUM('complaint', 'maintenance', 'repair', 'installation', 'general'),
        allowNull: false,
      },
      serviceTitle: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      serviceDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      serviceCharge: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      nextServiceDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      priority: {
        type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
        allowNull: false,
        defaultValue: 'medium',
      },
      status: {
        type: DataTypes.ENUM('pending', 'inprogress', 'completed', 'cancelled', 'rescheduled'),
        allowNull: false,
        defaultValue: 'pending',
      },
    },
    {
      tableName: 'services',
      timestamps: true,
    }
  );

  ServiceModel.associate = (models) => {
    if (models.UsersModel) {
      ServiceModel.belongsTo(models.UsersModel, {
        foreignKey: 'userId',
        as: 'user',
      });
    }
    if (models.CustomerModel) {
      ServiceModel.belongsTo(models.CustomerModel, {
        foreignKey: 'customerId',
        as: 'customer',
      });
    }
    if (models.InvoiceModel) {
      ServiceModel.belongsTo(models.InvoiceModel, {
        foreignKey: 'invoiceId',
        as: 'invoice',
      });
    }
  };

  return ServiceModel;
};
