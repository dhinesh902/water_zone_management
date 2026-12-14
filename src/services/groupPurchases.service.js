import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { GroupPurchaseModel, InvoiceModel, CustomerModel } = db.models;

const formatDateOnly = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const buildGroupDateFilter = (fromRaw, toRaw) => {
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

const computeMemberFinancials = (entry) => {
  const subtotal = Number(
    entry.items
      .reduce((sum, item) => {
        if (item.total !== undefined && item.total !== null) {
          return sum + Number(item.total);
        }
        if (item.amount !== undefined && item.amount !== null) {
          return sum + Number(item.amount);
        }
        const qty = Number(item.quantity ?? 1);
        const unit = Number(item.unitPrice ?? item.price ?? 0);
        return sum + qty * unit;
      }, 0)
      .toFixed(2)
  );

  const discountType = entry.discountType || 'fixed';
  const discountValue = Number(entry.discountValue || 0);
  const rawDiscount =
    discountType === 'percentage' ? (subtotal * discountValue) / 100 : discountValue;
  const discountAmount = Number(Math.min(subtotal, Math.max(0, rawDiscount)).toFixed(2));

  const taxPercentage = Number(entry.taxPercentage || 0);
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = Number(((taxableAmount * taxPercentage) / 100).toFixed(2));
  const finalAmount = Number((taxableAmount + taxAmount).toFixed(2));

  return {
    subtotal,
    discountType,
    discountValue,
    discountAmount,
    taxPercentage,
    taxAmount,
    finalAmount,
  };
};

const findOwnedGroupPurchaseById = async (id, userId, transaction) => {
  const groupPurchase = await GroupPurchaseModel.findOne({
    where: { id, userId },
    transaction,
  });

  if (!groupPurchase) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Group purchase not found');
  }

  return groupPurchase;
};

const getNextInvoiceId = async (transaction) => {
  const maxId = await InvoiceModel.max('id', { transaction });
  return maxId && maxId >= 100000 ? maxId + 1 : 100000;
};

const syncMemberInvoices = async ({
  groupPurchaseId,
  groupDate,
  remarks,
  productList,
  existingMembers = [],
  userId,
  transaction,
}) => {
  const existingByCustomer = new Map(
    existingMembers.map((m) => [Number(m.customerId), m.invoiceId])
  );
  const seenCustomerIds = new Set();
  const members = [];

  let nextInvoiceId = await getNextInvoiceId(transaction);
  let totalAmount = 0;
  let totalDiscount = 0;
  let finalAmount = 0;

  for (const entry of productList) {
    const customerId = Number(entry.customerId);
    if (seenCustomerIds.has(customerId)) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Duplicate customerId ${customerId} in productList`
      );
    }
    seenCustomerIds.add(customerId);

    const customer = await CustomerModel.findByPk(customerId, { transaction });
    if (!customer) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, `Customer not found: ${customerId}`);
    }

    const calc = computeMemberFinancials(entry);
    const invoicePayload = {
      userId,
      customerId: customer.id,
      customerName: customer.customerName,
      invoiceDate: formatDateOnly(groupDate),
      invoiceType: entry.invoiceType || 'product',
      items: entry.items,
      subTotal: calc.subtotal,
      taxPercentage: calc.taxPercentage,
      taxAmount: calc.taxAmount,
      discountType: calc.discountType,
      discountValue: calc.discountValue,
      discountAmount: calc.discountAmount,
      totalAmount: calc.finalAmount,
      paymentStatus: entry.paymentStatus || 'unpaid',
      paymentMethod: entry.paymentMethod || null,
      notes: entry.notes || remarks || null,
      groupPurchaseId,
    };

    const existingInvoiceId = existingByCustomer.get(customerId);
    let invoice;

    if (existingInvoiceId) {
      invoice = await InvoiceModel.findOne({
        where: { id: existingInvoiceId, groupPurchaseId, userId },
        transaction,
      });
    }

    if (invoice) {
      await invoice.update(invoicePayload, { transaction });
    } else {
      invoice = await InvoiceModel.create(
        {
          id: nextInvoiceId++,
          ...invoicePayload,
        },
        { transaction }
      );
    }

    members.push({
      customerId: customer.id,
      invoiceId: invoice.id,
      subtotal: calc.subtotal,
      discountAmount: calc.discountAmount,
      finalAmount: calc.finalAmount,
    });

    totalAmount = Number((totalAmount + calc.subtotal).toFixed(2));
    totalDiscount = Number((totalDiscount + calc.discountAmount).toFixed(2));
    finalAmount = Number((finalAmount + calc.finalAmount).toFixed(2));
  }

  // Delete invoices for customers removed from productList during edit
  const removedInvoiceIds = existingMembers
    .filter((m) => !seenCustomerIds.has(Number(m.customerId)))
    .map((m) => m.invoiceId)
    .filter(Boolean);

  if (removedInvoiceIds.length > 0) {
    await InvoiceModel.destroy({
      where: {
        id: { [Op.in]: removedInvoiceIds },
        groupPurchaseId,
        userId,
      },
      transaction,
    });
  }

  return {
    members,
    totalCustomers: members.length,
    totalAmount,
    totalDiscount,
    finalAmount,
  };
};

export const addGroupPurchase = async (payload, userId) => {
  return db.sequelize.transaction(async (transaction) => {
    const groupDate = formatDateOnly(payload.groupDate);
    const groupPurchase = await GroupPurchaseModel.create(
      {
        userId,
        groupName: payload.groupName,
        groupDate,
        members: [],
        productList: payload.productList,
        totalCustomers: payload.productList.length,
        totalAmount: 0,
        totalDiscount: 0,
        finalAmount: 0,
        remarks: payload.remarks || null,
        status: payload.status || 'draft',
      },
      { transaction }
    );

    const summary = await syncMemberInvoices({
      groupPurchaseId: groupPurchase.id,
      groupDate,
      remarks: payload.remarks,
      productList: payload.productList,
      existingMembers: [],
      userId,
      transaction,
    });

    await groupPurchase.update(summary, { transaction });
    return groupPurchase.reload({
      include: [{ model: InvoiceModel, as: 'invoices', required: false }],
      transaction,
    });
  });
};

export const editGroupPurchase = async (id, payload, userId) => {
  return db.sequelize.transaction(async (transaction) => {
    const groupPurchase = await findOwnedGroupPurchaseById(id, userId, transaction);

    const groupDate = payload.groupDate
      ? formatDateOnly(payload.groupDate)
      : groupPurchase.groupDate;
    const remarks = payload.remarks !== undefined ? payload.remarks : groupPurchase.remarks;

    const updateData = {
      ...(payload.groupName !== undefined && { groupName: payload.groupName }),
      ...(payload.groupDate !== undefined && { groupDate }),
      ...(payload.remarks !== undefined && { remarks }),
      ...(payload.status !== undefined && { status: payload.status }),
    };

    if (payload.productList) {
      const summary = await syncMemberInvoices({
        groupPurchaseId: groupPurchase.id,
        groupDate,
        remarks,
        productList: payload.productList,
        existingMembers: groupPurchase.members || [],
        userId,
        transaction,
      });
      Object.assign(updateData, { productList: payload.productList }, summary);
    } else if (payload.groupDate) {
      await InvoiceModel.update(
        { invoiceDate: groupDate },
        { where: { groupPurchaseId: groupPurchase.id, userId }, transaction }
      );
    }

    await groupPurchase.update(updateData, { transaction });
    return groupPurchase.reload({
      include: [{ model: InvoiceModel, as: 'invoices', required: false }],
      transaction,
    });
  });
};

export const deleteGroupPurchase = async (id, userId) => {
  return db.sequelize.transaction(async (transaction) => {
    const groupPurchase = await findOwnedGroupPurchaseById(id, userId, transaction);
    await InvoiceModel.destroy({
      where: { groupPurchaseId: groupPurchase.id, userId },
      transaction,
    });
    await groupPurchase.destroy({ transaction });
    return null;
  });
};

export const getGroupPurchaseDetails = async (id, userId) => {
  const groupPurchase = await GroupPurchaseModel.findOne({
    where: { id, userId },
    include: [{ model: InvoiceModel, as: 'invoices', required: false }],
  });

  if (!groupPurchase) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Group purchase not found');
  }

  return groupPurchase;
};

export const getAllGroupPurchases = async (
  { fromDate, toDate, fromdate, todate, status } = {},
  userId
) => {
  const where = {
    userId,
    groupDate: buildGroupDateFilter(fromDate || fromdate, toDate || todate),
  };

  if (status) {
    where.status = status;
  }

  return GroupPurchaseModel.findAll({
    where,
    order: [
      ['groupDate', 'DESC'],
      ['createdAt', 'DESC'],
    ],
  });
};
