export default (sequelize, DataTypes) => {
  const CustomerModel = sequelize.define(
    'CustomerModel',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      customerName: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      contactNumber: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      alternateContactNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('active', 'inactive'),
        allowNull: false,
        defaultValue: 'active',
      },
    },
    {
      tableName: 'customers',
      timestamps: true,
    }
  );

  CustomerModel.associate = (models) => {
    if (models.UsersModel) {
      CustomerModel.belongsTo(models.UsersModel, {
        foreignKey: 'userId',
        as: 'user',
      });
    }
    if (models.FollowUpModel) {
      CustomerModel.hasMany(models.FollowUpModel, {
        foreignKey: 'customerId',
        as: 'followUps',
      });
    }
    if (models.ServiceModel) {
      CustomerModel.hasMany(models.ServiceModel, {
        foreignKey: 'customerId',
        as: 'services',
      });
    }
    if (models.InvoiceModel) {
      CustomerModel.hasMany(models.InvoiceModel, {
        foreignKey: 'customerId',
        as: 'invoices',
      });
    }
  };

  return CustomerModel;
};
