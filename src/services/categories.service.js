import fs from 'node:fs';
import path from 'node:path';
import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { CategoryModel, ProductModel } = db.models;

const removeCategoryImageSafely = (imageUrl) => {
  if (!imageUrl || !imageUrl.startsWith('/uploads/categories/')) return;
  const filename = path.basename(imageUrl);
  const filePath = path.resolve('uploads', 'categories', filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

const findCategoryById = async (id) => {
  const category = await CategoryModel.findByPk(id);
  if (!category) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Category not found');
  }
  return category;
};

export const createCategory = async (payload) => {
  const existing = await CategoryModel.findOne({
    where: { categoryName: payload.categoryName },
  });
  if (existing) {
    throw new ApiError(HTTP_STATUS.CONFLICT, 'Category name already exists');
  }

  return CategoryModel.create(payload);
};

export const updateCategory = async (id, payload) => {
  const category = await findCategoryById(id);

  if (payload.categoryName && payload.categoryName !== category.categoryName) {
    const existing = await CategoryModel.findOne({
      where: { categoryName: payload.categoryName },
    });
    if (existing) {
      throw new ApiError(HTTP_STATUS.CONFLICT, 'Category name already exists');
    }
  }

  if (
    payload.categoryImage &&
    category.categoryImage &&
    payload.categoryImage !== category.categoryImage
  ) {
    removeCategoryImageSafely(category.categoryImage);
  }

  const prevName = category.categoryName;
  await category.update(payload);

  if (payload.categoryName && payload.categoryName !== prevName) {
    await ProductModel.update(
      {
        categoryName: category.categoryName,
        category: category.categoryName,
      },
      { where: { categoryId: category.id } }
    );
  }

  return category;
};

export const deleteCategory = async (id) => {
  const category = await findCategoryById(id);
  removeCategoryImageSafely(category.categoryImage);
  await category.destroy();
  return null;
};

export const getAllCategories = async ({ search } = {}) => {
  const where = {};

  if (search && search.trim()) {
    where.categoryName = { [Op.like]: `%${search.trim()}%` };
  }

  return CategoryModel.findAll({
    where,
    order: [['createdAt', 'DESC']],
  });
};
