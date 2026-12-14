import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { CustomerModel, FollowUpModel, ServiceModel, InvoiceModel } = db.models;

const buildOwnershipFilter = (authUser) => {
  if (authUser?.userType === 'dealer') {
    return { userId: authUser.userId };
  }
  return {};
};

const findCustomerById = async (id, authUser) => {
  const customer = await CustomerModel.findOne({
    where: {
      id,
      ...buildOwnershipFilter(authUser),
    },
  });

  if (!customer) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Customer not found');
  }

  return customer;
};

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

export const addCustomer = async (payload, userId) => {
  return CustomerModel.create({
    ...payload,
    userId,
  });
};

export const editCustomer = async (id, payload, authUser) => {
  const customer = await findCustomerById(id, authUser);
  await customer.update(payload);
  return customer;
};

export const deleteCustomer = async (id, authUser) => {
  const customer = await findCustomerById(id, authUser);
  await customer.destroy();
  return null;
};

export const getCustomerDetails = async (id, authUser) => {
  const ownershipFilter = buildOwnershipFilter(authUser);
  const childWhere = Object.keys(ownershipFilter).length > 0 ? ownershipFilter : undefined;

  const customer = await CustomerModel.findOne({
    where: {
      id,
      ...ownershipFilter,
    },
    include: [
      {
        model: FollowUpModel,
        as: 'followUps',
        required: false,
        ...(childWhere && { where: childWhere }),
      },
      {
        model: ServiceModel,
        as: 'services',
        required: false,
        ...(childWhere && { where: childWhere }),
      },
      {
        model: InvoiceModel,
        as: 'invoices',
        required: false,
        ...(childWhere && { where: childWhere }),
      },
    ],
  });

  if (!customer) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Customer not found');
  }

  return customer;
};

export const getAllCustomers = async (
  { fromDate, toDate, fromdate, todate, status } = {},
  authUser
) => {
  const where = {
    ...buildOwnershipFilter(authUser),
    createdAt: buildDateRangeFilter(fromDate || fromdate, toDate || todate),
  };

  if (status) {
    where.status = status;
  }

  return CustomerModel.findAll({
    where,
    order: [['createdAt', 'DESC']],
  });
};

export const searchCustomer = async ({ search, status } = {}, authUser) => {
  const where = {
    ...buildOwnershipFilter(authUser),
  };

  if (status) {
    where.status = status;
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    where[Op.or] = [
      { customerName: { [Op.like]: term } },
      { contactNumber: { [Op.like]: term } },
      { alternateContactNumber: { [Op.like]: term } },
      { email: { [Op.like]: term } },
    ];
  }

  return CustomerModel.findAll({
    where,
    order: [['createdAt', 'DESC']],
  });
};
