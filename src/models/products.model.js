export default (sequelize, DataTypes) => {
  const ProductModel = sequelize.define(
    'ProductModel',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      productName: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      productCode: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      brand: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      categoryId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      categoryName: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      category: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      shortDescription: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      thumbnailImage: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      productImages: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      basePrice: {
        type: DataTypes.DOUBLE,
        allowNull: true,
      },
      taxIncluded: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
      },
      installationType: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      specifications: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      warranty: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      features: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      variants: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('active', 'inactive'),
        allowNull: false,
        defaultValue: 'active',
      },
    },
    {
      tableName: 'products',
      timestamps: true,
      indexes: [
        {
          unique: true,
          name: 'uq_products_product_code',
          fields: ['productCode'],
        },
      ],
    }
  );

  ProductModel.associate = (models) => {
    if (models.CategoryModel) {
      ProductModel.belongsTo(models.CategoryModel, {
        foreignKey: 'categoryId',
        as: 'categoryDetails',
      });
    }
  };

  return ProductModel;
};
