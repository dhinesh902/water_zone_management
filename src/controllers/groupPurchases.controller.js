import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as groupPurchasesService from '../services/groupPurchases.service.js';

const resolveGroupPurchaseId = (req) => {
  const groupPurchaseId = req.params?.id || req.body?.groupPurchaseId;
  if (!groupPurchaseId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'groupPurchaseId is required');
  }
  return groupPurchaseId;
};

export const AddGroupPurchase = asyncHandler(async (req, res) => {
  const groupPurchase = await groupPurchasesService.addGroupPurchase(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(
      new ApiResponse(HTTP_STATUS.CREATED, null, 'Group purchase added successfully')
    );
});

export const EditGroupPurchase = asyncHandler(async (req, res) => {
  const groupPurchaseId = resolveGroupPurchaseId(req);
  const { groupPurchaseId: _ignored, ...payload } = req.body;
  const groupPurchase = await groupPurchasesService.editGroupPurchase(
    groupPurchaseId,
    payload,
    req.user.userId
  );
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Group purchase updated successfully'));
});

export const GroupPurchaseDetails = asyncHandler(async (req, res) => {
  const groupPurchaseId = resolveGroupPurchaseId(req);
  const groupPurchase = await groupPurchasesService.getGroupPurchaseDetails(
    groupPurchaseId,
    req.user.userId
  );
  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, groupPurchase, 'Group purchase details fetched successfully')
    );
});

export const DeleteGroupPurchase = asyncHandler(async (req, res) => {
  const groupPurchaseId = resolveGroupPurchaseId(req);
  await groupPurchasesService.deleteGroupPurchase(groupPurchaseId, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Group purchase deleted successfully'));
});

export const GetAllGroupPurchase = asyncHandler(async (req, res) => {
  const groupPurchases = await groupPurchasesService.getAllGroupPurchases(
    req.body,
    req.user.userId
  );
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, groupPurchases, 'Group purchases fetched successfully'));
});
