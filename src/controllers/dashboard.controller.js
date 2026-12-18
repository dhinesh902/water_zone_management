import HTTP_STATUS from '../constants/httpStatus.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as dashboardService from '../services/dashboard.service.js';

export const DashboardData = asyncHandler(async (req, res) => {
  const data = await dashboardService.getDashboardData(req.body, req.user);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, data, 'Dashboard data fetched successfully'));
});

export const DashboardMonthlySales = asyncHandler(async (req, res) => {
  const data = await dashboardService.getDashboardMonthlySales(req.body, req.user);
  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, data, 'Dashboard monthly sales fetched successfully')
    );
});
