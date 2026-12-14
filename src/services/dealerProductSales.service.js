import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { DealerProductsSaleHistoryModel, UsersModel } = db.models;

const formatDateOnly = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const buildPurchaseDateFilter = (fromRaw, toRaw) => {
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

const ensureDealerExists = async (dealerId) => {
  const dealer = await UsersModel.findOne({
    where: { id: dealerId, userType: 'dealer' },
  });

  if (!dealer) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Dealer not found');
  }

  return dealer;
};

const findOwnedSaleById = async (id, adminUserId, includeDealer = false) => {
  const sale = await DealerProductsSaleHistoryModel.findOne({
    where: { id, userId: adminUserId },
    ...(includeDealer && {
      include: [
        {
          model: UsersModel,
          as: 'dealer',
          attributes: ['id', 'name', 'email', 'mobile', 'companyName', 'status'],
          required: false,
        },
      ],
    }),
  });

  if (!sale) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Dealer purchase record not found');
  }

  return sale;
};

export const createDealerPurchase = async (payload, adminUserId) => {
  await ensureDealerExists(payload.dealerId);

  const paidAmount = Number(payload.paidAmount ?? 0);
  const totalAmount = Number(payload.totalAmount);
  const pendingAmount =
    payload.pendingAmount !== undefined
      ? Number(payload.pendingAmount)
      : Number(Math.max(0, totalAmount - paidAmount).toFixed(2));

  return DealerProductsSaleHistoryModel.create({
    ...payload,
    purchaseDate: formatDateOnly(payload.purchaseDate),
    paymentDate: payload.paymentDate ? formatDateOnly(payload.paymentDate) : null,
    paymentMethod: payload.paymentMethod || null,
    paidAmount,
    pendingAmount,
    userId: adminUserId,
  });
};

export const updateDealerPurchase = async (id, payload, adminUserId) => {
  const sale = await findOwnedSaleById(id, adminUserId);

  if (payload.dealerId && payload.dealerId !== sale.dealerId) {
    await ensureDealerExists(payload.dealerId);
  }

  const updateData = { ...payload };
  if (updateData.purchaseDate) {
    updateData.purchaseDate = formatDateOnly(updateData.purchaseDate);
  }
  if (updateData.paymentDate === '') {
    updateData.paymentDate = null;
  } else if (updateData.paymentDate) {
    updateData.paymentDate = formatDateOnly(updateData.paymentDate);
  }
  if (updateData.paymentMethod === '') {
    updateData.paymentMethod = null;
  }

  if (
    updateData.pendingAmount === undefined &&
    (updateData.totalAmount !== undefined || updateData.paidAmount !== undefined)
  ) {
    const nextTotal =
      updateData.totalAmount !== undefined ? Number(updateData.totalAmount) : Number(sale.totalAmount);
    const nextPaid =
      updateData.paidAmount !== undefined ? Number(updateData.paidAmount) : Number(sale.paidAmount);
    updateData.pendingAmount = Number(Math.max(0, nextTotal - nextPaid).toFixed(2));
  }

  await sale.update(updateData);
  return sale;
};

export const deleteDealerPurchase = async (id, adminUserId) => {
  const sale = await findOwnedSaleById(id, adminUserId);
  await sale.destroy();
  return null;
};

export const getDealerPurchaseDetails = async (id, adminUserId) =>
  findOwnedSaleById(id, adminUserId, true);

export const getAllDealerPurchases = async (
  { fromDate, toDate, fromdate, todate, dealerId, dealerid } = {},
  adminUserId
) => {
  const where = {
    userId: adminUserId,
    purchaseDate: buildPurchaseDateFilter(fromDate || fromdate, toDate || todate),
  };

  const targetDealerId = dealerId || dealerid;
  if (targetDealerId) {
    where.dealerId = Number(targetDealerId);
  }

  return DealerProductsSaleHistoryModel.findAll({
    where,
    include: [
      {
        model: UsersModel,
        as: 'dealer',
        attributes: ['id', 'name', 'email', 'mobile', 'companyName', 'status'],
        required: false,
      },
    ],
    order: [
      ['purchaseDate', 'DESC'],
      ['createdAt', 'DESC'],
    ],
  });
};
