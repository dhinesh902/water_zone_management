import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { AMCContractModel, ExpiryAMCModel, CustomerModel } = db.models;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const formatDateOnly = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const toUtcMidnight = (dateStr) => {
  const [y, m, d] = formatDateOnly(dateStr).split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

const buildCreatedAtDateFilter = (fromRaw, toRaw) => {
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

const computeOverdueDetails = (expiryDate, overduePerDay = 100, renewalStatus = 'active') => {
  if (renewalStatus === 'renewed' || renewalStatus === 'cancelled') {
    return { overdueDays: 0, overdueAmount: 0 };
  }

  const todayMs = toUtcMidnight(new Date());
  const expiryMs = toUtcMidnight(expiryDate);
  const diffDays = Math.floor((todayMs - expiryMs) / MS_PER_DAY);

  if (diffDays <= 0) {
    return { overdueDays: 0, overdueAmount: 0 };
  }

  const perDay = Number(overduePerDay ?? 100);
  return {
    overdueDays: diffDays,
    overdueAmount: Number((diffDays * perDay).toFixed(2)),
  };
};

const ensureCustomerExists = async (customerId) => {
  const customer = await CustomerModel.findByPk(customerId);
  if (!customer) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Customer not found');
  }
};

const findOwnedAMCById = async (id, userId) => {
  const amc = await AMCContractModel.findOne({
    where: { id, createdBy: userId },
  });

  if (!amc) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'AMC contract not found');
  }

  return amc;
};

export const addAMC = async (payload, userId) => {
  await ensureCustomerExists(payload.customerId);

  const overduePerDay = Number(payload.overduePerDay ?? 100);
  const renewalStatus = payload.renewalStatus || 'active';
  const calculated = computeOverdueDetails(payload.expiryDate, overduePerDay, renewalStatus);

  return AMCContractModel.create({
    ...payload,
    startDate: formatDateOnly(payload.startDate),
    expiryDate: formatDateOnly(payload.expiryDate),
    renewedAt: payload.renewedAt ? formatDateOnly(payload.renewedAt) : null,
    overduePerDay,
    overdueDays: payload.overdueDays ?? calculated.overdueDays,
    overdueAmount: payload.overdueAmount ?? calculated.overdueAmount,
    renewalStatus,
    createdBy: userId,
  });
};

export const updateAMC = async (id, payload, userId) => {
  const amc = await findOwnedAMCById(id, userId);

  if (payload.customerId && payload.customerId !== amc.customerId) {
    await ensureCustomerExists(payload.customerId);
  }

  const updateData = { ...payload };
  if (updateData.startDate) {
    updateData.startDate = formatDateOnly(updateData.startDate);
  }
  if (updateData.expiryDate) {
    updateData.expiryDate = formatDateOnly(updateData.expiryDate);
  }
  if (updateData.renewedAt === '') {
    updateData.renewedAt = null;
  } else if (updateData.renewedAt) {
    updateData.renewedAt = formatDateOnly(updateData.renewedAt);
  }

  const nextExpiry = updateData.expiryDate || amc.expiryDate;
  const nextPerDay =
    updateData.overduePerDay !== undefined ? Number(updateData.overduePerDay) : Number(amc.overduePerDay);
  const nextStatus = updateData.renewalStatus || amc.renewalStatus;

  if (nextStatus === 'renewed' || nextStatus === 'cancelled') {
    if (updateData.overdueDays === undefined) updateData.overdueDays = 0;
    if (updateData.overdueAmount === undefined) updateData.overdueAmount = 0;
  } else if (
    updateData.expiryDate !== undefined ||
    updateData.overduePerDay !== undefined ||
    updateData.renewalStatus !== undefined
  ) {
    const calculated = computeOverdueDetails(nextExpiry, nextPerDay, nextStatus);
    if (updateData.overdueDays === undefined) updateData.overdueDays = calculated.overdueDays;
    if (updateData.overdueAmount === undefined) updateData.overdueAmount = calculated.overdueAmount;
  }

  await amc.update(updateData);
  return amc;
};

export const updateAMCRenewalStatus = async (id, { renewalStatus, renewalDate }, userId) => {
  const amc = await findOwnedAMCById(id, userId);
  const formattedRenewalDate = formatDateOnly(renewalDate);

  const overdue =
    renewalStatus === 'renewed' || renewalStatus === 'cancelled'
      ? { overdueDays: 0, overdueAmount: 0 }
      : computeOverdueDetails(amc.expiryDate, Number(amc.overduePerDay ?? 100), renewalStatus);

  await amc.update({
    renewalStatus,
    renewalDate: formattedRenewalDate,
    ...(renewalStatus === 'renewed' && { renewedAt: formattedRenewalDate }),
    ...overdue,
  });

  return amc;
};

export const deleteAMC = async (id, userId) => {
  const amc = await findOwnedAMCById(id, userId);
  await ExpiryAMCModel.destroy({ where: { amcId: amc.id } });
  await amc.destroy();
  return null;
};

export const getAMCDetails = async (id, userId) => findOwnedAMCById(id, userId);

export const getAllAMC = async (
  { fromDate, toDate, fromdate, todate, paymentStatus, paymentstatus, renewalStatus, renewalstatus } = {},
  userId
) => {
  const where = {
    createdBy: userId,
    createdAt: buildCreatedAtDateFilter(fromDate || fromdate, toDate || todate),
  };

  const targetPaymentStatus = paymentStatus || paymentstatus;
  if (targetPaymentStatus) {
    where.paymentStatus = targetPaymentStatus;
  }

  const targetRenewalStatus = renewalStatus || renewalstatus;
  if (targetRenewalStatus) {
    where.renewalStatus = targetRenewalStatus;
  }

  return AMCContractModel.findAll({
    where,
    order: [['createdAt', 'DESC']],
  });
};

export const getExpiryAMCList = async (userId) => {
  const todayStr = formatDateOnly(new Date());

  const expiredContracts = await AMCContractModel.findAll({
    where: {
      createdBy: userId,
      expiryDate: { [Op.lte]: todayStr },
      renewalStatus: { [Op.notIn]: ['renewed', 'cancelled'] },
    },
    order: [['expiryDate', 'ASC']],
  });

  const results = [];
  for (const contract of expiredContracts) {
    const perDay = Number(contract.overduePerDay ?? 100);
    const { overdueDays, overdueAmount } = computeOverdueDetails(
      contract.expiryDate,
      perDay,
      contract.renewalStatus
    );

    const totalRenewalAmount = Number(
      (Number(contract.renewalAmount || 0) + overdueAmount).toFixed(2)
    );
    const nextStatus = overdueDays > 0 ? 'overdue' : contract.renewalStatus;

    const expiryPayload = {
      amcId: contract.id,
      customerId: contract.customerId,
      customerName: contract.customerName,
      productName: contract.productName,
      startDate: contract.startDate,
      expiryDate: contract.expiryDate,
      renewalAmount: totalRenewalAmount,
      overduePerDay: perDay,
      overdueDays,
      overdueAmount,
      renewalStatus: nextStatus,
      paymentStatus: contract.paymentStatus,
      remarks: contract.remarks,
      createdBy: contract.createdBy,
    };

    let expiryRecord = await ExpiryAMCModel.findOne({
      where: { amcId: contract.id },
    });

    if (expiryRecord) {
      await expiryRecord.update(expiryPayload);
    } else {
      expiryRecord = await ExpiryAMCModel.create(expiryPayload);
    }

    results.push(expiryRecord);
  }

  return results;
};
