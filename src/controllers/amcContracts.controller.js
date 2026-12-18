import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as amcContractsService from '../services/amcContracts.service.js';

const resolveAMCId = (req) => {
  const amcId = req.params?.id || req.body?.amcId;
  if (!amcId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'amcId is required');
  }
  return amcId;
};

export const AddAMC = asyncHandler(async (req, res) => {
  const amc = await amcContractsService.addAMC(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'AMC contract added successfully'));
});

export const UpdateAMC = asyncHandler(async (req, res) => {
  const amcId = resolveAMCId(req);
  const { amcId: _ignored, ...payload } = req.body;
  const amc = await amcContractsService.updateAMC(amcId, payload, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'AMC contract updated successfully'));
});

export const DeletAMC = asyncHandler(async (req, res) => {
  const amcId = resolveAMCId(req);
  await amcContractsService.deleteAMC(amcId, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'AMC contract deleted successfully'));
});

export const AMCDetails = asyncHandler(async (req, res) => {
  const amcId = resolveAMCId(req);
  const amc = await amcContractsService.getAMCDetails(amcId, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, amc, 'AMC contract details fetched successfully'));
});

export const GetAllAmc = asyncHandler(async (req, res) => {
  const contracts = await amcContractsService.getAllAMC(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, contracts, 'AMC contracts fetched successfully'));
});

export const ExpiryAmc = asyncHandler(async (req, res) => {
  const expiredContracts = await amcContractsService.getExpiryAMCList(req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, expiredContracts, 'Expired AMC contracts fetched successfully')
    );
});

export const UpdateAMCRenewalStatus = asyncHandler(async (req, res) => {
  const amcId = resolveAMCId(req);
  const { amcId: _ignored, ...payload } = req.body;
  const amc = await amcContractsService.updateAMCRenewalStatus(
    amcId,
    payload,
    req.user.userId
  );
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, amc, 'AMC renewal status updated successfully'));
});
