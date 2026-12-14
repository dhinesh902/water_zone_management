import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as purchaseHistoriesService from '../services/purchaseHistories.service.js';

const resolvePurchaseId = (req) => {
  const purchaseId = req.params?.id || req.body?.purchaseId;
  if (!purchaseId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'purchaseId is required');
  }
  return purchaseId;
};

export const AddPurchase = asyncHandler(async (req, res) => {
  const purchase = await purchaseHistoriesService.addPurchase(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'Purchase added successfully'));
});

export const EditPurchase = asyncHandler(async (req, res) => {
  const purchaseId = resolvePurchaseId(req);
  const { purchaseId: _ignored, ...payload } = req.body;
  const purchase = await purchaseHistoriesService.editPurchase(
    purchaseId,
    payload,
    req.user.userId
  );
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, purchase, 'Purchase updated successfully'));
});

export const DeletePurchase = asyncHandler(async (req, res) => {
  const purchaseId = resolvePurchaseId(req);
  await purchaseHistoriesService.deletePurchase(purchaseId, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Purchase deleted successfully'));
});

export const Purchasedetails = asyncHandler(async (req, res) => {
  const purchaseId = resolvePurchaseId(req);
  const purchase = await purchaseHistoriesService.getPurchaseDetails(purchaseId, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, purchase, 'Purchase details fetched successfully'));
});

export const GetAllPurchases = asyncHandler(async (req, res) => {
  const purchases = await purchaseHistoriesService.getAllPurchases(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, purchases, 'Purchases fetched successfully'));
});
