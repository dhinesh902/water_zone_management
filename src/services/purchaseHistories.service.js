import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { PurchaseHistoryModel } = db.models;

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

const computeTotals = (products = []) => {
  const totalQuantity = Number(
    products.reduce((sum, item) => sum + Number(item.quantity || 0), 0).toFixed(2)
  );
  const subtotal = Number(
    products.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0).toFixed(2)
  );
  return { totalQuantity, subtotal };
};

const findOwnedPurchaseById = async (id, userId) => {
  const purchase = await PurchaseHistoryModel.findOne({
    where: { id, userId },
  });

  if (!purchase) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Purchase history not found');
  }

  return purchase;
};

export const addPurchase = async (payload, userId) => {
  const calculated = computeTotals(payload.products);

  return PurchaseHistoryModel.create({
    ...payload,
    purchaseDate: formatDateOnly(payload.purchaseDate),
    totalQuantity: payload.totalQuantity ?? calculated.totalQuantity,
    subtotal: payload.subtotal ?? calculated.subtotal,
    userId,
  });
};

export const editPurchase = async (id, payload, userId) => {
  const purchase = await findOwnedPurchaseById(id, userId);

  const updateData = { ...payload };
  if (updateData.purchaseDate) {
    updateData.purchaseDate = formatDateOnly(updateData.purchaseDate);
  }
  if (updateData.products) {
    const calculated = computeTotals(updateData.products);
    if (updateData.totalQuantity === undefined) {
      updateData.totalQuantity = calculated.totalQuantity;
    }
    if (updateData.subtotal === undefined) {
      updateData.subtotal = calculated.subtotal;
    }
  }

  await purchase.update(updateData);
  return purchase;
};

export const deletePurchase = async (id, userId) => {
  const purchase = await findOwnedPurchaseById(id, userId);
  await purchase.destroy();
  return null;
};

export const getPurchaseDetails = async (id, userId) => findOwnedPurchaseById(id, userId);

export const getAllPurchases = async ({ fromDate, toDate, fromdate, todate } = {}, userId) => {
  const where = {
    userId,
    purchaseDate: buildPurchaseDateFilter(fromDate || fromdate, toDate || todate),
  };

  return PurchaseHistoryModel.findAll({
    where,
    order: [
      ['purchaseDate', 'DESC'],
      ['createdAt', 'DESC'],
    ],
  });
};
