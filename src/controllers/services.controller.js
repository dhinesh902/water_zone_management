import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as servicesService from '../services/services.service.js';

const resolveServiceId = (req) => {
  const serviceId = req.params?.id || req.body?.serviceId;
  if (!serviceId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'serviceId is required');
  }
  return serviceId;
};

export const AddService = asyncHandler(async (req, res) => {
  const service = await servicesService.addService(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, service, 'Service added successfully'));
});

export const UpdateService = asyncHandler(async (req, res) => {
  const serviceId = resolveServiceId(req);
  const { serviceId: _ignored, ...payload } = req.body;
  const service = await servicesService.updateService(serviceId, payload, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, service, 'Service updated successfully'));
});

export const DeleteService = asyncHandler(async (req, res) => {
  const serviceId = resolveServiceId(req);
  await servicesService.deleteService(serviceId, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Service deleted successfully'));
});

export const GetServiceDetails = asyncHandler(async (req, res) => {
  const serviceId = resolveServiceId(req);
  const service = await servicesService.getServiceDetails(serviceId, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, service, 'Service details fetched successfully'));
});

export const GetAllServices = asyncHandler(async (req, res) => {
  const services = await servicesService.getAllServices(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, services, 'Services fetched successfully'));
});
