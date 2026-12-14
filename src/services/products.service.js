import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { ProductModel } = db.models;

const findProductById = async (id) => {
  const product = await ProductModel.findByPk(id);
  if (!product) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Product not found');
  }
  return product;
};

export const addProduct = async (payload) => {
  const existing = await ProductModel.findOne({
    where: { productCode: payload.productCode },
  });
  if (existing) {
    throw new ApiError(HTTP_STATUS.CONFLICT, 'Product code already exists');
  }

  return ProductModel.create(payload);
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

  await product.update(payload);
  return product;
};

export const deleteProduct = async (id) => {
  const product = await findProductById(id);
  await product.destroy();
  return null;
};

export const getProductDetails = async (id) => findProductById(id);

export const getAllProducts = async ({ status, category, brand, search } = {}) => {
  const where = {};

  if (status) {
    where.status = status;
  }

  if (category && category.trim()) {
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
