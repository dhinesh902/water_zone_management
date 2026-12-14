export default (sequelize, DataTypes) => {
  const PurchaseHistoryModel = sequelize.define(
    'PurchaseHistoryModel',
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
      purchase: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      supplierName: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      supplierContact: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      purchaseDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      products: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
      },
      totalQuantity: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      subtotal: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'purchase_histories',
      timestamps: true,
    }
  );

  PurchaseHistoryModel.associate = (models) => {
    if (models.UsersModel) {
      PurchaseHistoryModel.belongsTo(models.UsersModel, {
        foreignKey: 'userId',
        as: 'user',
      });
    }
  };

  return PurchaseHistoryModel;
};
