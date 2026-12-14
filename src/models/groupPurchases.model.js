export default (sequelize, DataTypes) => {
  const GroupPurchaseModel = sequelize.define(
    'GroupPurchaseModel',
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
      groupName: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      groupDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      members: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
      },
      productList: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
      },
      totalCustomers: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      totalAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      totalDiscount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      finalAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('draft', 'confirmed', 'completed', 'cancelled'),
        allowNull: false,
        defaultValue: 'draft',
      },
    },
    {
      tableName: 'group_purchases',
      timestamps: true,
    }
  );

  GroupPurchaseModel.associate = (models) => {
    if (models.UsersModel) {
      GroupPurchaseModel.belongsTo(models.UsersModel, {
        foreignKey: 'userId',
        as: 'user',
      });
    }
    if (models.InvoiceModel) {
      GroupPurchaseModel.hasMany(models.InvoiceModel, {
        foreignKey: 'groupPurchaseId',
        as: 'invoices',
      });
    }
  };

  return GroupPurchaseModel;
};
