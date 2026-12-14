export default (sequelize, DataTypes) => {
  const InvoiceModel = sequelize.define(
    'InvoiceModel',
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
      invoiceDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      invoiceType: {
        type: DataTypes.ENUM('product', 'service', 'installation', 'general'),
        allowNull: false,
      },
      items: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      subTotal: {
        type: DataTypes.DOUBLE,
        allowNull: false,
      },
      taxPercentage: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      taxAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      discountAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      groupPurchaseId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      discountType: {
        type: DataTypes.ENUM('fixed', 'percentage'),
        allowNull: false,
        defaultValue: 'fixed',
      },
      discountValue: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      totalAmount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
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
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'invoices',
      timestamps: true,
      initialAutoIncrement: 100000,
    }
  );

  InvoiceModel.associate = (models) => {
    if (models.CustomerModel) {
      InvoiceModel.belongsTo(models.CustomerModel, {
        foreignKey: 'customerId',
        as: 'customer',
      });
    }
    if (models.UsersModel) {
      InvoiceModel.belongsTo(models.UsersModel, {
        foreignKey: 'userId',
        as: 'user',
      });
    }
    if (models.GroupPurchaseModel) {
      InvoiceModel.belongsTo(models.GroupPurchaseModel, {
        foreignKey: 'groupPurchaseId',
        as: 'groupPurchase',
      });
    }
  };

  return InvoiceModel;
};
