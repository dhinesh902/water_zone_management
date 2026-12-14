import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as categoriesService from '../services/categories.service.js';

const requireAdmin = (req) => {
  if (req.user?.userType !== 'admin') {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied: admin only');
  }
  return req.user;
};

const resolveCategoryId = (req) => {
  const categoryId = req.params?.id || req.body?.categoryId;
  if (!categoryId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'categoryId is required');
  }
  return categoryId;
};

export const CreateCategory = asyncHandler(async (req, res) => {
  requireAdmin(req);
  const payload = { ...req.body };
  if (req.file?.url) {
    payload.categoryImage = req.file.url;
  }

  const category = await categoriesService.createCategory(payload);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, category, 'Category created successfully'));
});

export const UpdateCategory = asyncHandler(async (req, res) => {
  requireAdmin(req);
  const categoryId = resolveCategoryId(req);
  const { categoryId: _ignored, ...payload } = req.body;
  if (req.file?.url) {
    payload.categoryImage = req.file.url;
  }

  const category = await categoriesService.updateCategory(categoryId, payload);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, category, 'Category updated successfully'));
});

export const DeleteCategory = asyncHandler(async (req, res) => {
  requireAdmin(req);
  const categoryId = resolveCategoryId(req);
  await categoriesService.deleteCategory(categoryId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Category deleted successfully'));
});

export const GetAllCategory = asyncHandler(async (req, res) => {
  const categories = await categoriesService.getAllCategories(req.body);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, categories, 'Categories fetched successfully'));
});
