import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as franchiseProductSalesService from '../services/franchiseProductSales.service.js';

const requireAdmin = (req) => {
  if (req.user?.userType !== 'admin') {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied: admin only');
  }
  return req.user;
};

const resolveSaleId = (req) => {
  const saleId = req.params?.id || req.body?.saleId;
  if (!saleId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'saleId is required');
  }
  return saleId;
};

export const CreateFranchisePurchase = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const sale = await franchiseProductSalesService.createFranchisePurchase(req.body, userId);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'Franchise purchase created successfully'));
});

export const UpdateFranchisePurchase = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const saleId = resolveSaleId(req);
  const { saleId: _ignored, ...payload } = req.body;
  const sale = await franchiseProductSalesService.updateFranchisePurchase(saleId, payload, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Franchise purchase updated successfully'));
});

export const DeleteFranchisePurchase = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const saleId = resolveSaleId(req);
  await franchiseProductSalesService.deleteFranchisePurchase(saleId, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Franchise purchase deleted successfully'));
});

export const GetFranchisePurchaseDetails = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const saleId = resolveSaleId(req);
  const sale = await franchiseProductSalesService.getFranchisePurchaseDetails(saleId, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, sale, 'Franchise purchase details fetched successfully')
    );
});

export const GetAllFranchisePurchases = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const sales = await franchiseProductSalesService.getAllFranchisePurchases(req.body, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, sales, 'Franchise purchases fetched successfully'));
});
