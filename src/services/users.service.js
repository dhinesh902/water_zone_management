import crypto from 'node:crypto';
import { Op } from 'sequelize';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import { createAuthToken } from '../utils/token.js';

const { UsersModel } = db.models;

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const verifyPassword = (password, storedHash) => {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derivedKey = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, 'hex');
  if (derivedKey.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(derivedKey, keyBuffer);
};

const sanitizeUser = (user) => {
  const userObj = user.toJSON();
  delete userObj.password;
  return userObj;
};

const registerUserByType = async (payload, userType) => {
  const existing = await UsersModel.findOne({ where: { email: payload.email } });
  if (existing) {
    throw new ApiError(HTTP_STATUS.CONFLICT, 'Email is already registered');
  }

  const user = await UsersModel.create({
    ...payload,
    password: hashPassword(payload.password),
    userType,
  });

  return sanitizeUser(user);
};

const loginUserByType = async ({ email, password }, userType) => {
  const user = await UsersModel.findOne({ where: { email, userType } });
  if (!user || !verifyPassword(password, user.password)) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid email or password');
  }

  if (user.status !== 'active') {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Account is inactive');
  }

  return {
    userId: user.id,
    token: createAuthToken(user),
  };
};

const findUserByIdAndType = async (id, userType) => {
  const user = await UsersModel.findOne({ where: { id, userType } });
  if (!user) {
    const label = userType === 'admin' ? 'Admin' : 'Dealer';
    throw new ApiError(HTTP_STATUS.NOT_FOUND, `${label} not found`);
  }
  return user;
};

export const registerAdmin = (payload) => registerUserByType(payload, 'admin');

export const loginAdmin = (payload) => loginUserByType(payload, 'admin');

export const registerDealer = (payload) => registerUserByType(payload, 'dealer');

export const loginDealer = (payload) => loginUserByType(payload, 'dealer');

export const updateDealerStatus = async (id, status) => {
  const dealer = await findUserByIdAndType(id, 'dealer');
  await dealer.update({ status });
  return sanitizeUser(dealer);
};

const updateUserByIdAndType = async (id, userType, payload) => {
  const user = await findUserByIdAndType(id, userType);

  if (payload.email && payload.email !== user.email) {
    const existing = await UsersModel.findOne({ where: { email: payload.email } });
    if (existing) {
      throw new ApiError(HTTP_STATUS.CONFLICT, 'Email is already registered');
    }
  }

  await user.update(payload);
  return sanitizeUser(user);
};

export const updateAdminDetails = (id, payload) => updateUserByIdAndType(id, 'admin', payload);

export const updateDealerProfile = (id, payload) => updateUserByIdAndType(id, 'dealer', payload);

export const deleteDealer = async (id) => {
  const dealer = await findUserByIdAndType(id, 'dealer');
  await dealer.destroy();
  return null;
};

export const getAdminDetails = async (id) => {
  const admin = await findUserByIdAndType(id, 'admin');
  return sanitizeUser(admin);
};

export const getDealerDetails = async (id) => {
  const dealer = await findUserByIdAndType(id, 'dealer');
  return sanitizeUser(dealer);
};

export const getAllDealers = async ({ status, search } = {}) => {
  const where = { userType: 'dealer' };

  if (status) {
    where.status = status;
  }

  if (search && search.trim()) {
    where.name = { [Op.like]: `%${search.trim()}%` };
  }

  return UsersModel.findAll({
    where,
    attributes: { exclude: ['password'] },
    order: [['createdAt', 'DESC']],
  });
};

const findOwnedFranchiseById = async (id, adminUserId) => {
  const franchise = await UsersModel.findOne({
    where: { id, userType: 'franchise', createdBy: adminUserId },
  });

  if (!franchise) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Franchise not found');
  }

  return franchise;
};

export const createFranchise = async (payload, adminUserId) => {
  const existing = await UsersModel.findOne({ where: { email: payload.email } });
  if (existing) {
    throw new ApiError(HTTP_STATUS.CONFLICT, 'Email is already registered');
  }

  const franchise = await UsersModel.create({
    ...payload,
    password: hashPassword(payload.password),
    userType: 'franchise',
    createdBy: adminUserId,
  });

  return sanitizeUser(franchise);
};

export const updateFranchise = async (id, payload, adminUserId) => {
  const franchise = await findOwnedFranchiseById(id, adminUserId);

  if (payload.email && payload.email !== franchise.email) {
    const existing = await UsersModel.findOne({ where: { email: payload.email } });
    if (existing) {
      throw new ApiError(HTTP_STATUS.CONFLICT, 'Email is already registered');
    }
  }

  await franchise.update(payload);
  return sanitizeUser(franchise);
};

export const deleteFranchise = async (id, adminUserId) => {
  const franchise = await findOwnedFranchiseById(id, adminUserId);
  await franchise.destroy();
  return null;
};

export const getFranchiseDetails = async (id, adminUserId) => {
  const franchise = await findOwnedFranchiseById(id, adminUserId);
  return sanitizeUser(franchise);
};

export const getAllFranchises = async ({ status, search } = {}, adminUserId) => {
  const where = { userType: 'franchise', createdBy: adminUserId };

  if (status) {
    where.status = status;
  }

  if (search && search.trim()) {
    where.name = { [Op.like]: `%${search.trim()}%` };
  }

  return UsersModel.findAll({
    where,
    attributes: { exclude: ['password'] },
    order: [['createdAt', 'DESC']],
  });
};

export const loginFranchise = (payload) => loginUserByType(payload, 'franchise');

export const updateFranchiseStatus = async (id, status, adminUserId) => {
  const franchise = await findOwnedFranchiseById(id, adminUserId);
  await franchise.update({ status });
  return sanitizeUser(franchise);
};
