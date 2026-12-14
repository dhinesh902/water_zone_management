import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { VideoTestimonialModel } = db.models;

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

const findTestimonialById = async (id) => {
  const testimonial = await VideoTestimonialModel.findByPk(id);
  if (!testimonial) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Video testimonial not found');
  }
  return testimonial;
};

export const addTestimonial = async (payload) => VideoTestimonialModel.create(payload);

export const editTestimonial = async (id, payload) => {
  const testimonial = await findTestimonialById(id);
  await testimonial.update(payload);
  return testimonial;
};

export const deleteTestimonial = async (id) => {
  const testimonial = await findTestimonialById(id);
  await testimonial.destroy();
  return null;
};

export const getAllTestimonials = async ({ fromDate, toDate, fromdate, todate } = {}) => {
  return VideoTestimonialModel.findAll({
    where: {
      createdAt: buildDateRangeFilter(fromDate || fromdate, toDate || todate),
    },
    order: [['createdAt', 'DESC']],
  });
};

export const getAllWebsiteTestimonials = async () => {
  return VideoTestimonialModel.findAll({
    order: [['createdAt', 'DESC']],
  });
};
