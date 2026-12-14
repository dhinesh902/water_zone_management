import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as contactUsService from '../services/contactUs.service.js';

const resolveContactId = (req) => {
  const contactId = req.params?.id || req.body?.contactId;
  if (!contactId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'contactId is required');
  }
  return contactId;
};

export const AddContactUs = asyncHandler(async (req, res) => {
  const contact = await contactUsService.addContactUs(req.body);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, contact, 'Contact us submitted successfully'));
});

export const DeleteContactUs = asyncHandler(async (req, res) => {
  const contactId = resolveContactId(req);
  await contactUsService.deleteContactUs(contactId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Contact us entry deleted successfully'));
});

export const GetAllContactUs = asyncHandler(async (req, res) => {
  const contacts = await contactUsService.getAllContactUs(req.body);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, contacts, 'Contact us entries fetched successfully'));
});
