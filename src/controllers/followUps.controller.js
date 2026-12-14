import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as followUpsService from '../services/followUps.service.js';

const resolveFollowUpId = (req) => {
  const followUpId = req.params?.id || req.body?.followUpId;
  if (!followUpId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'followUpId is required');
  }
  return followUpId;
};

export const AddFollowup = asyncHandler(async (req, res) => {
  const followUp = await followUpsService.addFollowUp(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'Follow-up added successfully'));
});

export const EditFollowup = asyncHandler(async (req, res) => {
  const followUpId = resolveFollowUpId(req);
  const { followUpId: _ignored, ...payload } = req.body;
  const followUp = await followUpsService.editFollowUp(followUpId, payload, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Follow-up updated successfully'));
});

export const DeleteFollowup = asyncHandler(async (req, res) => {
  const followUpId = resolveFollowUpId(req);
  await followUpsService.deleteFollowUp(followUpId, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Follow-up deleted successfully'));
});

export const GetAllFollowups = asyncHandler(async (req, res) => {
  const followUps = await followUpsService.getAllFollowUps(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, followUps, 'Follow-ups fetched successfully'));
});

export const GetFollowupDetails = asyncHandler(async (req, res) => {
  const followUpId = resolveFollowUpId(req);
  const followUp = await followUpsService.getFollowUpDetails(followUpId, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, followUp, 'Follow-up details fetched successfully'));
});
