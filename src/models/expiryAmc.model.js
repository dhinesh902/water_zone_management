export default (sequelize, DataTypes) => {
  const ExpiryAMCModel = sequelize.define(
    'ExpiryAMCModel',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      amcId: {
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
        defaultValue: 'overdue',
      },
      paymentStatus: {
        type: DataTypes.ENUM('paid', 'unpaid', 'partial'),
        allowNull: false,
        defaultValue: 'unpaid',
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
      tableName: 'amc_expiry_records',
      timestamps: true,
      indexes: [
        {
          unique: true,
          name: 'uq_amc_expiry_amc_id',
          fields: ['amcId'],
        },
      ],
    }
  );

  ExpiryAMCModel.associate = (models) => {
    if (models.AMCContractModel) {
      ExpiryAMCModel.belongsTo(models.AMCContractModel, {
        foreignKey: 'amcId',
        as: 'amcContract',
        onDelete: 'CASCADE',
      });
    }
    if (models.CustomerModel) {
      ExpiryAMCModel.belongsTo(models.CustomerModel, {
        foreignKey: 'customerId',
        as: 'customer',
      });
    }
    if (models.UsersModel) {
      ExpiryAMCModel.belongsTo(models.UsersModel, {
        foreignKey: 'createdBy',
        as: 'creator',
      });
    }
  };

  return ExpiryAMCModel;
};
