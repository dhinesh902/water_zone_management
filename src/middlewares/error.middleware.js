import HTTP_STATUS from '../constants/httpStatus.js';
import env from '../config/env.js';
import logger from '../utils/logger.js';

// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = err.message || 'Internal Server Error';

  logger.error(`${req.method} ${req.originalUrl} - ${statusCode}: ${message}`);

  const response = {
    success: false,
    statusCode,
    message,
  };

  res.status(statusCode).json(response);
};

export default errorMiddleware;
