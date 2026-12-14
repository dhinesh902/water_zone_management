export default (sequelize, DataTypes) => {
  const AssignedProductsModel = sequelize.define(
    'AssignedProductsModel',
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
      productIds: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
      },
      createdBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'assigned_products',
      timestamps: true,
    }
  );

  AssignedProductsModel.associate = (models) => {
    if (models.UsersModel) {
      AssignedProductsModel.belongsTo(models.UsersModel, {
        foreignKey: 'userId',
        as: 'assignedUser',
      });
      AssignedProductsModel.belongsTo(models.UsersModel, {
        foreignKey: 'createdBy',
        as: 'creator',
      });
    }
  };

  return AssignedProductsModel;
};
