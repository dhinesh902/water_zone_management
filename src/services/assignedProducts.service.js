import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { AssignedProductsModel, UsersModel, ProductModel } = db.models;

const ensureAssigneeExists = async (userId) => {
  const user = await UsersModel.findOne({
    where: {
      id: userId,
      userType: { [Op.in]: ['dealer', 'franchise'] },
    },
  });

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Dealer or franchise user not found');
  }

  return user;
};

const ensureProductsExist = async (productIds) => {
  const uniqueIds = [...new Set(productIds.map(Number))];
  const found = await ProductModel.findAll({
    where: { id: { [Op.in]: uniqueIds } },
    attributes: ['id'],
  });

  if (found.length !== uniqueIds.length) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'One or more products not found');
  }

  return uniqueIds;
};

const findOwnedAssigningById = async (id, adminUserId) => {
  const record = await AssignedProductsModel.findOne({
    where: { id, createdBy: adminUserId },
  });

  if (!record) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Assigned products record not found');
  }

  return record;
};

export const addAssignedProducts = async ({ userId, productIds }, adminUserId) => {
  await ensureAssigneeExists(userId);
  const uniqueProductIds = await ensureProductsExist(productIds);

  const existing = await AssignedProductsModel.findOne({
    where: { userId, createdBy: adminUserId },
  });
  if (existing) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      'Products already assigned to this user; use EditAssignedProducts to update'
    );
  }

  return AssignedProductsModel.create({
    userId,
    productIds: uniqueProductIds,
    createdBy: adminUserId,
  });
};

export const editAssignedProducts = async (id, payload, adminUserId) => {
  const record = await findOwnedAssigningById(id, adminUserId);

  const updateData = {};
  if (payload.userId !== undefined) {
    await ensureAssigneeExists(payload.userId);
    updateData.userId = payload.userId;
  }
  if (payload.productIds !== undefined) {
    updateData.productIds = await ensureProductsExist(payload.productIds);
  }

  await record.update(updateData);
  return record;
};

export const deleteAssigning = async (id, adminUserId) => {
  const record = await findOwnedAssigningById(id, adminUserId);
  await record.destroy();
  return null;
};

export const getAllAssignings = async ({ userId, userType } = {}, adminUserId) => {
  const where = { createdBy: adminUserId };
  if (userId) {
    where.userId = Number(userId);
  }

  const userInclude = {
    model: UsersModel,
    as: 'assignedUser',
    attributes: ['id', 'name', 'email', 'mobile', 'userType', 'companyName', 'status'],
    required: Boolean(userType),
    ...(userType && { where: { userType } }),
  };

  const assignings = await AssignedProductsModel.findAll({
    where,
    include: [userInclude],
    order: [['createdAt', 'DESC']],
  });

  const allProductIds = [
    ...new Set(assignings.flatMap((a) => (Array.isArray(a.productIds) ? a.productIds : []))),
  ];

  const products =
    allProductIds.length > 0
      ? await ProductModel.findAll({ where: { id: { [Op.in]: allProductIds } } })
      : [];
  const productMap = new Map(products.map((p) => [p.id, p]));

  return assignings.map((a) => {
    const json = a.toJSON();
    const ids = Array.isArray(json.productIds) ? json.productIds : [];
    return {
      ...json,
      products: ids.map((pid) => productMap.get(pid)).filter(Boolean),
    };
  });
};

export const getAssignedProductsList = async (loggedInUserId) => {
  const assignings = await AssignedProductsModel.findAll({
    where: { userId: loggedInUserId },
    attributes: ['productIds'],
  });

  const productIds = [
    ...new Set(
      assignings.flatMap((a) => (Array.isArray(a.productIds) ? a.productIds.map(Number) : []))
    ),
  ];

  if (productIds.length === 0) {
    return [];
  }

  return ProductModel.findAll({
    where: { id: { [Op.in]: productIds } },
    order: [['createdAt', 'DESC']],
  });
};
