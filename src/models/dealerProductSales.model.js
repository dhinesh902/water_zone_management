export default (sequelize, DataTypes) => {
  const DealerProductsSaleHistoryModel = sequelize.define(
    'DealerProductsSaleHistoryModel',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      dealerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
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
      subtotal: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      discountAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      taxAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      totalAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      paidAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      pendingAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      paymentStatus: {
        type: DataTypes.ENUM('unpaid', 'partially_paid', 'paid', 'overdue'),
        allowNull: false,
        defaultValue: 'unpaid',
      },
      paymentMethod: {
        type: DataTypes.ENUM('cash', 'upi', 'bank_transfer', 'card', 'cheque'),
        allowNull: true,
      },
      paymentDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'dealer_products_sale_histories',
      timestamps: true,
    }
  );

  DealerProductsSaleHistoryModel.associate = (models) => {
    if (models.UsersModel) {
      DealerProductsSaleHistoryModel.belongsTo(models.UsersModel, {
        foreignKey: 'dealerId',
        as: 'dealer',
      });
      DealerProductsSaleHistoryModel.belongsTo(models.UsersModel, {
        foreignKey: 'userId',
        as: 'admin',
      });
    }
  };

  return DealerProductsSaleHistoryModel;
};
