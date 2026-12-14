import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as assignedProductsService from '../services/assignedProducts.service.js';

const requireAdmin = (req) => {
  if (req.user?.userType !== 'admin') {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied: admin only');
  }
  return req.user;
};

const resolveAssignId = (req) => {
  const assignId = req.params?.id || req.body?.assignId;
  if (!assignId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'assignId is required');
  }
  return assignId;
};

export const AddAssignedProducts = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const assigning = await assignedProductsService.addAssignedProducts(req.body, userId);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, assigning, 'Products assigned successfully'));
});

export const EditAssignedProducts = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const assignId = resolveAssignId(req);
  const { assignId: _ignored, ...payload } = req.body;
  const assigning = await assignedProductsService.editAssignedProducts(assignId, payload, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, assigning, 'Assigned products updated successfully'));
});

export const DeleteAssigning = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const assignId = resolveAssignId(req);
  await assignedProductsService.deleteAssigning(assignId, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Assigned products deleted successfully'));
});

export const GetAllAssignings = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const assignings = await assignedProductsService.getAllAssignings(req.body, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, assignings, 'Assigned products fetched successfully')
    );
});

export const AssignedProductsList = asyncHandler(async (req, res) => {
  const { userId, userType } = req.user || {};
  if (userType !== 'dealer' && userType !== 'franchise') {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied: dealer or franchise only');
  }

  const products = await assignedProductsService.getAssignedProductsList(userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, products, 'Assigned products list fetched successfully'));
});
