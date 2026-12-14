import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { ProductModel, CategoryModel } = db.models;

const findProductById = async (id) => {
  const product = await ProductModel.findByPk(id);
  if (!product) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Product not found');
  }
  return product;
};

const resolveCategoryFields = async ({ categoryId, categoryName, category }, required = false) => {
  const hasCategoryInput = Boolean(categoryId || categoryName || category);
  if (!hasCategoryInput) {
    if (required) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'categoryId or categoryName is required');
    }
    return {};
  }

  let matchedCategory = null;
  if (categoryId) {
    matchedCategory = await CategoryModel.findByPk(categoryId);
  } else {
    const targetName = (categoryName || category).trim();
    matchedCategory = await CategoryModel.findOne({
      where: { categoryName: targetName },
    });
  }

  if (!matchedCategory) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Category not found');
  }

  return {
    categoryId: matchedCategory.id,
    categoryName: matchedCategory.categoryName,
    category: matchedCategory.categoryName,
  };
};

export const addProduct = async (payload) => {
  const existing = await ProductModel.findOne({
    where: { productCode: payload.productCode },
  });
  if (existing) {
    throw new ApiError(HTTP_STATUS.CONFLICT, 'Product code already exists');
  }

  const categoryFields = await resolveCategoryFields(payload, true);

  return ProductModel.create({
    ...payload,
    ...categoryFields,
  });
};

export const editProduct = async (id, payload) => {
  const product = await findProductById(id);

  if (payload.productCode && payload.productCode !== product.productCode) {
    const existing = await ProductModel.findOne({
      where: { productCode: payload.productCode },
    });
    if (existing) {
      throw new ApiError(HTTP_STATUS.CONFLICT, 'Product code already exists');
    }
  }

  const categoryFields = await resolveCategoryFields(payload, false);

  await product.update({
    ...payload,
    ...categoryFields,
  });
  return product;
};

export const deleteProduct = async (id) => {
  const product = await findProductById(id);
  await product.destroy();
  return null;
};

export const getProductDetails = async (id) => findProductById(id);

export const getAllProducts = async ({
  status,
  categoryId,
  categoryName,
  category,
  brand,
  search,
} = {}) => {
  const where = {};

  if (status) {
    where.status = status;
  }

  if (categoryId) {
    where.categoryId = Number(categoryId);
  } else if (categoryName && categoryName.trim()) {
    where.categoryName = categoryName.trim();
  } else if (category && category.trim()) {
    where.category = category.trim();
  }

  if (brand && brand.trim()) {
    where.brand = brand.trim();
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    where[Op.or] = [
      { productName: { [Op.like]: term } },
      { productCode: { [Op.like]: term } },
    ];
  }

  return ProductModel.findAll({
    where,
    order: [['createdAt', 'DESC']],
  });
};
