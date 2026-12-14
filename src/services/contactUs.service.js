import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { ContactUsModel } = db.models;

const buildDateRangeFilter = (fromRaw, toRaw) => {
  if (!fromRaw && !toRaw) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return { [Op.between]: [startOfMonth, endOfMonth] };
  }

  const startDate = fromRaw ? new Date(fromRaw) : null;
  if (startDate) {
    startDate.setHours(0, 0, 0, 0);
  }

  const endDate = toRaw ? new Date(toRaw) : null;
  if (endDate) {
    endDate.setHours(23, 59, 59, 999);
  }

  if (startDate && endDate) {
    return { [Op.between]: [startDate, endDate] };
  }
  if (startDate) {
    return { [Op.gte]: startDate };
  }
  return { [Op.lte]: endDate };
};

export const addContactUs = async (payload) => ContactUsModel.create(payload);

export const deleteContactUs = async (id) => {
  const contact = await ContactUsModel.findByPk(id);
  if (!contact) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Contact us entry not found');
  }

  await contact.destroy();
  return null;
};

export const getAllContactUs = async ({ fromDate, toDate, fromdate, todate } = {}) => {
  return ContactUsModel.findAll({
    where: {
      createdAt: buildDateRangeFilter(fromDate || fromdate, toDate || todate),
    },
    order: [['createdAt', 'DESC']],
  });
};
