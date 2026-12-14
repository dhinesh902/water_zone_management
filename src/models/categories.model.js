export default (sequelize, DataTypes) => {
  const CategoryModel = sequelize.define(
    'CategoryModel',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      categoryName: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      categoryImage: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'categories',
      timestamps: true,
      indexes: [
        {
          unique: true,
          name: 'uq_categories_category_name',
          fields: ['categoryName'],
        },
      ],
    }
  );

  CategoryModel.associate = (models) => {
    if (models.ProductModel) {
      CategoryModel.hasMany(models.ProductModel, {
        foreignKey: 'categoryId',
        as: 'products',
      });
    }
  };

  return CategoryModel;
};
