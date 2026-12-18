import { Op, Sequelize } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { InvoiceModel, CustomerModel } = db.models;

const formatDateOnly = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const buildInvoiceDateFilter = (fromRaw, toRaw) => {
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

const findOwnedInvoiceById = async (id, userId) => {
  const invoice = await InvoiceModel.findOne({
    where: { id, userId },
  });

  if (!invoice) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Invoice not found');
  }

  return invoice;
};

const ensureCustomerExists = async (customerId) => {
  const customer = await CustomerModel.findByPk(customerId);
  if (!customer) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Customer not found');
  }
};

export const addInvoice = async (payload, userId) => {
  await ensureCustomerExists(payload.customerId);

  const maxId = await InvoiceModel.max('id');
  const nextId = maxId && maxId >= 100000 ? maxId + 1 : 100000;

  return InvoiceModel.create({
    id: nextId,
    ...payload,
    invoiceDate: formatDateOnly(payload.invoiceDate),
    paymentMethod: payload.paymentMethod || null,
    userId,
  });
};

export const editInvoice = async (id, payload, userId) => {
  const invoice = await findOwnedInvoiceById(id, userId);

  if (payload.customerId && payload.customerId !== invoice.customerId) {
    await ensureCustomerExists(payload.customerId);
  }

  const updateData = { ...payload };
  if (updateData.invoiceDate) {
    updateData.invoiceDate = formatDateOnly(updateData.invoiceDate);
  }
  if (updateData.paymentMethod === '') {
    updateData.paymentMethod = null;
  }

  await invoice.update(updateData);
  return invoice;
};

export const deleteInvoice = async (id, userId) => {
  const invoice = await findOwnedInvoiceById(id, userId);
  await invoice.destroy();
  return null;
};

export const getInvoiceDetails = async (id, userId) => findOwnedInvoiceById(id, userId);

export const getAllInvoices = async (
  { fromDate, toDate, fromdate, todate, paymentStatus } = {},
  userId
) => {
  const where = {
    userId,
    invoiceDate: buildInvoiceDateFilter(fromDate || fromdate, toDate || todate),
  };

  if (paymentStatus) {
    where.paymentStatus = paymentStatus;
  }

  return InvoiceModel.findAll({
    where,
    order: [
      ['invoiceDate', 'DESC'],
      ['createdAt', 'DESC'],
    ],
  });
};

export const searchInvoice = async ({ invoiceId, search } = {}, userId) => {
  const term = String(invoiceId ?? search ?? '').trim();
  const where = term
    ? {
        userId,
        [Op.and]: [
          Sequelize.where(Sequelize.cast(Sequelize.col('id'), 'CHAR'), {
            [Op.like]: `%${term}%`,
          }),
        ],
      }
    : { userId };

  return InvoiceModel.findAll({
    where,
    order: [
      ['invoiceDate', 'DESC'],
      ['createdAt', 'DESC'],
    ],
  });
};
