import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as usersService from '../services/users.service.js';

const requireAdmin = (req) => {
  if (req.user?.userType !== 'admin') {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied: admin only');
  }
  return req.user;
};

const resolveDealerId = (req) => {
  const { userId, userType } = req.user || {};
  if (userType === 'dealer') {
    return userId;
  }
  if (userType === 'admin') {
    if (!req.body?.dealerId) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'dealerId is required');
    }
    return req.body.dealerId;
  }
  throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied');
};

export const RegisterAdmin = asyncHandler(async (req, res) => {
  await usersService.registerAdmin(req.body);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'Admin registered successfully'));
});

export const LoginAdmin = asyncHandler(async (req, res) => {
  const admin = await usersService.loginAdmin(req.body);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, admin, 'Admin logged in successfully'));
});

export const RegisterDealer = asyncHandler(async (req, res) => {
  requireAdmin(req);
  await usersService.registerDealer(req.body);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'Dealer registered successfully'));
});

export const LoginDealer = asyncHandler(async (req, res) => {
  const dealer = await usersService.loginDealer(req.body);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, dealer, 'Dealer logged in successfully'));
});

export const UpdateDealerStatus = asyncHandler(async (req, res) => {
  requireAdmin(req);
  await usersService.updateDealerStatus(req.body.dealerId, req.body.status);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Dealer status updated successfully'));
});

export const UpdateDealerProfile = asyncHandler(async (req, res) => {
  const dealerId = resolveDealerId(req);
  const { dealerId: _ignored, ...payload } = req.body;
  await usersService.updateDealerProfile(dealerId, payload);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Dealer profile updated successfully'));
});

export const DeleteDealer = asyncHandler(async (req, res) => {
  requireAdmin(req);
  await usersService.deleteDealer(req.body.dealerId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Dealer deleted successfully'));
});

export const GetAdminDetails = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const admin = await usersService.getAdminDetails(userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, admin, 'Admin details fetched successfully'));
});

export const UpdateAdminDetails = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  await usersService.updateAdminDetails(userId, req.body);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Admin details updated successfully'));
});

export const GetDealerDetails = asyncHandler(async (req, res) => {
  const { userId, userType } = req.user || {};
  const dealerId =
    req.params?.id || req.params?.dealerId || req.body?.dealerId || (userType === 'dealer' ? userId : null);

  if (!dealerId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'dealerId is required');
  }

  const dealer = await usersService.getDealerDetails(dealerId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, dealer, 'Dealer details fetched successfully'));
});

export const GetAllDealers = asyncHandler(async (req, res) => {
  requireAdmin(req);
  const dealers = await usersService.getAllDealers(req.body);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, dealers, 'Dealers fetched successfully'));
});

const resolveFranchiseId = (req) => {
  const franchiseId = req.params?.id || req.body?.franchiseId;
  if (!franchiseId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'franchiseId is required');
  }
  return franchiseId;
};

export const CreateFranchise = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const franchise = await usersService.createFranchise(req.body, userId);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'Franchise created successfully'));
});

export const UpdateFranchise = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const franchiseId = resolveFranchiseId(req);
  const { franchiseId: _ignored, ...payload } = req.body;
  const franchise = await usersService.updateFranchise(franchiseId, payload, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Franchise updated successfully'));
});

export const DeleteFranchise = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const franchiseId = resolveFranchiseId(req);
  await usersService.deleteFranchise(franchiseId, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Franchise deleted successfully'));
});

export const FranchiseDetails = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const franchiseId = resolveFranchiseId(req);
  const franchise = await usersService.getFranchiseDetails(franchiseId, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, franchise, 'Franchise details fetched successfully'));
});

export const GetAllFranchises = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const franchises = await usersService.getAllFranchises(req.body, userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, franchises, 'Franchises fetched successfully'));
});

export const FranchiseLogin = asyncHandler(async (req, res) => {
  const franchise = await usersService.loginFranchise(req.body);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, franchise, 'Franchise logged in successfully'));
});

export const UpdateFranchiseStatus = asyncHandler(async (req, res) => {
  const { userId } = requireAdmin(req);
  const franchiseId = resolveFranchiseId(req);
  const franchise = await usersService.updateFranchiseStatus(
    franchiseId,
    req.body.status,
    userId
  );
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, franchise, 'Franchise status updated successfully'));
});
