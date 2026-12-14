import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { FollowUpModel, CustomerModel } = db.models;

const formatDateOnly = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const buildFollowUpDateFilter = (fromDate, toDate) => {
  if (!fromDate && !toDate) {
    const now = new Date();
    const startOfMonth = formatDateOnly(new Date(now.getFullYear(), now.getMonth(), 1));
    const endOfMonth = formatDateOnly(new Date(now.getFullYear(), now.getMonth() + 1, 0));
    return { [Op.between]: [startOfMonth, endOfMonth] };
  }

  const start = fromDate ? formatDateOnly(fromDate) : null;
  const end = toDate ? formatDateOnly(toDate) : null;

  if (start && end) {
    return { [Op.between]: [start, end] };
  }
  if (start) {
    return { [Op.gte]: start };
  }
  return { [Op.lte]: end };
};

const findOwnedFollowUpById = async (id, userId) => {
  const followUp = await FollowUpModel.findOne({
    where: { id, userId },
  });

  if (!followUp) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Follow-up not found');
  }

  return followUp;
};

const ensureCustomerExists = async (customerId) => {
  const customer = await CustomerModel.findByPk(customerId);
  if (!customer) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Customer not found');
  }
};

export const addFollowUp = async (payload, userId) => {
  await ensureCustomerExists(payload.customerId);

  return FollowUpModel.create({
    ...payload,
    followUpDate: formatDateOnly(payload.followUpDate),
    userId,
  });
};

export const editFollowUp = async (id, payload, userId) => {
  const followUp = await findOwnedFollowUpById(id, userId);

  if (payload.customerId && payload.customerId !== followUp.customerId) {
    await ensureCustomerExists(payload.customerId);
  }

  const updateData = { ...payload };
  if (updateData.followUpDate) {
    updateData.followUpDate = formatDateOnly(updateData.followUpDate);
  }

  await followUp.update(updateData);
  return followUp;
};

export const deleteFollowUp = async (id, userId) => {
  const followUp = await findOwnedFollowUpById(id, userId);
  await followUp.destroy();
  return null;
};

export const getFollowUpDetails = async (id, userId) => findOwnedFollowUpById(id, userId);

export const getAllFollowUps = async ({ fromDate, toDate, status, priority } = {}, userId) => {
  const where = {
    userId,
    followUpDate: buildFollowUpDateFilter(fromDate, toDate),
  };

  if (status) {
    where.status = status;
  }

  if (priority) {
    where.priority = priority;
  }

  return FollowUpModel.findAll({
    where,
    order: [
      ['followUpDate', 'ASC'],
      ['createdAt', 'DESC'],
    ],
  });
};
