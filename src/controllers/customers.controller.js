import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as customersService from '../services/customers.service.js';

const resolveCustomerId = (req) => {
  const customerId = req.params?.id || req.body?.customerId;
  if (!customerId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'customerId is required');
  }
  return customerId;
};

export const AddUser = asyncHandler(async (req, res) => {
  const customer = await customersService.addCustomer(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'Customer added successfully'));
});

export const EditUser = asyncHandler(async (req, res) => {
  const customerId = resolveCustomerId(req);
  const { customerId: _ignored, ...payload } = req.body;
  const customer = await customersService.editCustomer(customerId, payload, req.user);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Customer updated successfully'));
});

export const UserDetails = asyncHandler(async (req, res) => {
  const customerId = resolveCustomerId(req);
  const customer = await customersService.getCustomerDetails(customerId, req.user);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, customer, 'Customer details fetched successfully'));
});

export const DeleteUser = asyncHandler(async (req, res) => {
  const customerId = resolveCustomerId(req);
  await customersService.deleteCustomer(customerId, req.user);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Customer deleted successfully'));
});

export const GetAllUsers = asyncHandler(async (req, res) => {
  const customers = await customersService.getAllCustomers(req.body, req.user);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, customers, 'Customers fetched successfully'));
});

export const SearchCustomer = asyncHandler(async (req, res) => {
  const customers = await customersService.searchCustomer(req.body, req.user);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, customers, 'Customers searched successfully'));
});
