import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as invoicesService from '../services/invoices.service.js';

const resolveInvoiceId = (req) => {
  const invoiceId = req.params?.id || req.body?.invoiceId;
  if (!invoiceId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'invoiceId is required');
  }
  return invoiceId;
};

export const AddInvoice = asyncHandler(async (req, res) => {
  const invoice = await invoicesService.addInvoice(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'Invoice added successfully'));
});

export const EditInvoice = asyncHandler(async (req, res) => {
  const invoiceId = resolveInvoiceId(req);
  const { invoiceId: _ignored, ...payload } = req.body;
  const invoice = await invoicesService.editInvoice(invoiceId, payload, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, invoice, 'Invoice updated successfully'));
});

export const DeleteInvoice = asyncHandler(async (req, res) => {
  const invoiceId = resolveInvoiceId(req);
  await invoicesService.deleteInvoice(invoiceId, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Invoice deleted successfully'));
});

export const InvoiceDetails = asyncHandler(async (req, res) => {
  const invoiceId = resolveInvoiceId(req);
  const invoice = await invoicesService.getInvoiceDetails(invoiceId, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, invoice, 'Invoice details fetched successfully'));
});

export const GetAllInvoices = asyncHandler(async (req, res) => {
  const invoices = await invoicesService.getAllInvoices(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, invoices, 'Invoices fetched successfully'));
});

export const SearchInvoice = asyncHandler(async (req, res) => {
  const invoices = await invoicesService.searchInvoice(req.body, req.user.userId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, invoices, 'Invoices searched successfully'));
});
