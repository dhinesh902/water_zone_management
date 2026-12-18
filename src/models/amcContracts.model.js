export default (sequelize, DataTypes) => {
  const AMCContractModel = sequelize.define(
    'AMCContractModel',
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
      customerName: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      productName: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      startDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      expiryDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      renewalDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      renewalAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      overduePerDay: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 100,
      },
      overdueDays: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      overdueAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      renewalStatus: {
        type: DataTypes.ENUM('active', 'pending', 'overdue', 'renewed', 'cancelled'),
        allowNull: false,
        defaultValue: 'active',
      },
      paymentStatus: {
        type: DataTypes.ENUM('paid', 'unpaid', 'partial'),
        allowNull: false,
        defaultValue: 'unpaid',
      },
      renewedAt: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      createdBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'amc_contracts',
      timestamps: true,
    }
  );

  AMCContractModel.associate = (models) => {
    if (models.CustomerModel) {
      AMCContractModel.belongsTo(models.CustomerModel, {
        foreignKey: 'customerId',
        as: 'customer',
      });
    }
    if (models.UsersModel) {
      AMCContractModel.belongsTo(models.UsersModel, {
        foreignKey: 'createdBy',
        as: 'creator',
      });
    }
  };

  return AMCContractModel;
};
