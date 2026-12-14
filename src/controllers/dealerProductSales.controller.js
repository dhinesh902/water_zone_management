import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as dealerProductSalesService from '../services/dealerProductSales.service.js';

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

export const CreateDealerPurchase = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const sale = await dealerProductSalesService.createDealerPurchase(req.body, userId);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'Dealer purchase created successfully'));
});

export const UpdateDealerPurchase = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const saleId = resolveSaleId(req);
  const { saleId: _ignored, ...payload } = req.body;
  const sale = await dealerProductSalesService.updateDealerPurchase(saleId, payload, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Dealer purchase updated successfully'));
});

export const DeleteDealerPurchase = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const saleId = resolveSaleId(req);
  await dealerProductSalesService.deleteDealerPurchase(saleId, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Dealer purchase deleted successfully'));
});

export const GetDealerPurchaseDetails = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const saleId = resolveSaleId(req);
  const sale = await dealerProductSalesService.getDealerPurchaseDetails(saleId, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, sale, 'Dealer purchase details fetched successfully'));
});

export const GetAllDealerPurchases = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const sales = await dealerProductSalesService.getAllDealerPurchases(req.body, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, sales, 'Dealer purchases fetched successfully'));
});
