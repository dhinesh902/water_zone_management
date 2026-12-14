import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import { verifyAuthToken } from '../utils/token.js';

const { UsersModel } = db.models;

export const ValidateToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Access token is required'));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Access token is required'));
  }

  try {
    const decoded = verifyAuthToken(token);
    const user = await UsersModel.findByPk(decoded.userId, {
      attributes: ['id', 'status', 'userType'],
    });

    if (!user) {
      return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'User not found'));
    }

    if (user.status !== 'active') {
      return next(new ApiError(HTTP_STATUS.FORBIDDEN, 'user inactive'));
    }

    req.user = decoded;
    return next();
  } catch (error) {
    return next(error);
  }
};

export default ValidateToken;
