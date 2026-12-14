import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { ServiceModel, CustomerModel, InvoiceModel } = db.models;

const formatDateOnly = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const buildServiceDateFilter = (fromRaw, toRaw) => {
  if (!fromRaw && !toRaw) {
    const now = new Date();
    const startOfMonth = formatDateOnly(new Date(now.getFullYear(), now.getMonth(), 1));
    const endOfMonth = formatDateOnly(new Date(now.getFullYear(), now.getMonth() + 1, 0));
    return { [Op.between]: [startOfMonth, endOfMonth] };
  }

  const start = fromRaw ? formatDateOnly(fromRaw) : null;
  const end = toRaw ? formatDateOnly(toRaw) : null;

  if (start && end) {
    return { [Op.between]: [start, end] };
  }
  if (start) {
    return { [Op.gte]: start };
  }
  return { [Op.lte]: end };
};

const findOwnedServiceById = async (id, userId) => {
  const service = await ServiceModel.findOne({
    where: { id, userId },
  });

  if (!service) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Service not found');
  }

  return service;
};

const ensureCustomerExists = async (customerId) => {
  const customer = await CustomerModel.findByPk(customerId);
  if (!customer) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Customer not found');
  }
};

const ensureInvoiceExists = async (invoiceId) => {
  if (!invoiceId) return;
  const invoice = await InvoiceModel.findByPk(invoiceId);
  if (!invoice) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Invoice not found');
  }
};

export const addService = async (payload, userId) => {
  await ensureCustomerExists(payload.customerId);
  await ensureInvoiceExists(payload.invoiceId);

  return ServiceModel.create({
    ...payload,
    serviceDate: formatDateOnly(payload.serviceDate),
    nextServiceDate: payload.nextServiceDate ? formatDateOnly(payload.nextServiceDate) : null,
    invoiceId: payload.invoiceId || null,
    userId,
  });
};

export const updateService = async (id, payload, userId) => {
  const service = await findOwnedServiceById(id, userId);

  if (payload.customerId && payload.customerId !== service.customerId) {
    await ensureCustomerExists(payload.customerId);
  }
  if (payload.invoiceId && payload.invoiceId !== service.invoiceId) {
    await ensureInvoiceExists(payload.invoiceId);
  }

  const updateData = { ...payload };
  if (updateData.serviceDate) {
    updateData.serviceDate = formatDateOnly(updateData.serviceDate);
  }
  if (updateData.nextServiceDate === '') {
    updateData.nextServiceDate = null;
  } else if (updateData.nextServiceDate) {
    updateData.nextServiceDate = formatDateOnly(updateData.nextServiceDate);
  }

  await service.update(updateData);
  return service;
};

export const deleteService = async (id, userId) => {
  const service = await findOwnedServiceById(id, userId);
  await service.destroy();
  return null;
};

export const getServiceDetails = async (id, userId) => findOwnedServiceById(id, userId);

export const getAllServices = async (
  { fromDate, toDate, fromdate, todate, status } = {},
  userId
) => {
  const where = {
    userId,
    serviceDate: buildServiceDateFilter(fromDate || fromdate, toDate || todate),
  };

  if (status) {
    where.status = status;
  }

  return ServiceModel.findAll({
    where,
    order: [
      ['serviceDate', 'ASC'],
      ['createdAt', 'DESC'],
    ],
  });
};
