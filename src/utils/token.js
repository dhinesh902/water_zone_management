import crypto from 'node:crypto';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from './ApiError.js';

const getTokenSecret = () => process.env.JWT_SECRET || 'water-zone-default-secret';

export const createAuthToken = (user) => {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      userId: user.id,
      email: user.email,
      userType: user.userType,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
    })
  ).toString('base64url');

  const signature = crypto
    .createHmac('sha256', getTokenSecret())
    .update(`${header}.${payload}`)
    .digest('base64url');

  return `${header}.${payload}.${signature}`;
};

export const verifyAuthToken = (token) => {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid token');
  }

  const [header, payload, signature] = parts;
  const expectedSignature = crypto
    .createHmac('sha256', getTokenSecret())
    .update(`${header}.${payload}`)
    .digest('base64url');

  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);

  if (
    sigBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid token');
  }

  let decoded;
  try {
    decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid token payload');
  }

  if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Token has expired');
  }

  return decoded;
};
