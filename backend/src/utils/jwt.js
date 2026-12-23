import crypto from 'crypto';
import jwt from 'jsonwebtoken';

const getAccessSecret = () => process.env.JWT_SECRET || 'feemanagement_secret';
const getRefreshSecret = () =>
  process.env.JWT_REFRESH_SECRET || `${getAccessSecret()}_refresh_key`;

const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
const REFRESH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

// In-memory store for refresh token rotation & revocation
// Maps jti -> { userId, expiresAt }
const activeRefreshTokens = new Map();

const cleanupExpiredTokens = () => {
  const now = Date.now();
  for (const [jti, meta] of activeRefreshTokens.entries()) {
    if (meta.expiresAt <= now) {
      activeRefreshTokens.delete(jti);
    }
  }
};

export const generateAccessToken = (payload) => {
  return jwt.sign({ ...payload, type: 'access' }, getAccessSecret(), {
    expiresIn: ACCESS_EXPIRES_IN,
  });
};

export const verifyAccessToken = (token) => {
  const decoded = jwt.verify(token, getAccessSecret());
  if (decoded.type && decoded.type !== 'access') {
    throw new Error('Invalid token type');
  }
  return decoded;
};

export const generateRefreshToken = (payload) => {
  cleanupExpiredTokens();
  const jti = crypto.randomUUID();
  const token = jwt.sign({ ...payload, jti, type: 'refresh' }, getRefreshSecret(), {
    expiresIn: REFRESH_EXPIRES_IN,
  });
  activeRefreshTokens.set(jti, {
    userId: payload.userId,
    expiresAt: Date.now() + REFRESH_COOKIE_MAX_AGE,
  });
  return { token, jti };
};

export const verifyRefreshToken = (token) => {
  const decoded = jwt.verify(token, getRefreshSecret());
  if (decoded.type !== 'refresh' || !decoded.jti) {
    throw new Error('Invalid refresh token');
  }
  if (!activeRefreshTokens.has(decoded.jti)) {
    throw new Error('Refresh token has been revoked or rotated');
  }
  return decoded;
};

export const revokeRefreshToken = (jti) => {
  if (jti) activeRefreshTokens.delete(jti);
};

export const revokeAllUserRefreshTokens = (userId) => {
  for (const [jti, meta] of activeRefreshTokens.entries()) {
    if (meta.userId === userId) {
      activeRefreshTokens.delete(jti);
    }
  }
};

export const setRefreshTokenCookie = (res, token) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/api/auth',
    maxAge: REFRESH_COOKIE_MAX_AGE,
  });
};

export const clearRefreshTokenCookie = (res) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/api/auth',
  });
};

// Backwards-compatible aliases
export const generateToken = generateAccessToken;
export const verifyToken = verifyAccessToken;
