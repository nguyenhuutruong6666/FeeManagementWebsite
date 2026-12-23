import crypto from 'crypto';

const formatVnDate = (date = new Date()) => {
  // VNPay requires GMT+7 (Asia/Ho_Chi_Minh) YYYYMMDDHHmmss
  const vnTime = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    vnTime.getUTCFullYear() +
    pad(vnTime.getUTCMonth() + 1) +
    pad(vnTime.getUTCDate()) +
    pad(vnTime.getUTCHours()) +
    pad(vnTime.getUTCMinutes()) +
    pad(vnTime.getUTCSeconds())
  );
};

export const sortAndEncodeParams = (obj) => {
  const sorted = {};
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined && obj[k] !== null && obj[k] !== '')
    .sort();

  for (const key of keys) {
    const encodedKey = encodeURIComponent(key);
    const encodedVal = encodeURIComponent(String(obj[key])).replace(/%20/g, '+');
    sorted[encodedKey] = encodedVal;
  }
  return sorted;
};

export const buildQueryString = (sortedObj) => {
  return Object.keys(sortedObj)
    .map((key) => `${key}=${sortedObj[key]}`)
    .join('&');
};

export const normalizeClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  let ip =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : null) ||
    req.socket?.remoteAddress ||
    req.ip ||
    '127.0.0.1';

  if (ip === '::1' || ip === '::ffff:127.0.0.1') return '127.0.0.1';
  if (ip.startsWith('::ffff:')) return ip.replace('::ffff:', '');
  return ip;
};

export const buildVnpayPaymentUrl = ({ txnRef, amount, orderInfo, ipAddr, bankCode }) => {
  const tmnCode = process.env.VNPAY_TMN_CODE?.trim();
  const secretKey = process.env.VNPAY_HASH_SECRET?.trim();
  const vnpUrl = process.env.VNPAY_URL?.trim();
  const returnUrl =
    process.env.VNPAY_RETURN_URL?.trim() || 'http://localhost:5000/api/fee-payments/vnpay-return';

  if (!tmnCode || !secretKey || !vnpUrl) {
    return null;
  }

  const now = new Date();
  const expire = new Date(now.getTime() + 15 * 60 * 1000);

  const vnpParams = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: tmnCode,
    vnp_Locale: 'vn',
    vnp_CurrCode: 'VND',
    vnp_TxnRef: txnRef,
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: 'other',
    vnp_Amount: Math.round(Number(amount) * 100),
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: ipAddr || '127.0.0.1',
    vnp_CreateDate: formatVnDate(now),
    vnp_ExpireDate: formatVnDate(expire),
  };

  if (bankCode) {
    vnpParams.vnp_BankCode = bankCode;
  }

  const sorted = sortAndEncodeParams(vnpParams);
  const signData = buildQueryString(sorted);

  const hmac = crypto.createHmac('sha512', secretKey);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

  return `${vnpUrl}?${signData}&vnp_SecureHash=${signed}`;
};

export const verifyVnpaySignature = (queryParams) => {
  const secretKey = process.env.VNPAY_HASH_SECRET?.trim();
  if (!secretKey) return false;

  const cloned = { ...queryParams };
  const secureHash = cloned.vnp_SecureHash;
  delete cloned.vnp_SecureHash;
  delete cloned.vnp_SecureHashType;

  if (!secureHash) return false;

  const sorted = sortAndEncodeParams(cloned);
  const signData = buildQueryString(sorted);

  const hmac = crypto.createHmac('sha512', secretKey);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

  return secureHash.toLowerCase() === signed.toLowerCase();
};

export const getVnpayResponseMessage = (code) => {
  const map = {
    '00': 'Giao dịch thành công',
    '07': 'Trừ tiền thành công. Giao dịch bị nghi ngờ (liên quan tới lừa đảo, giao dịch bất thường).',
    '09': 'Thẻ/Tài khoản chưa đăng ký dịch vụ InternetBanking tại ngân hàng.',
    '10': 'Xác thực thông tin thẻ/tài khoản không đúng quá 3 lần.',
    '11': 'Đã hết hạn chờ thanh toán. Vui lòng thực hiện lại giao dịch.',
    '12': 'Thẻ/Tài khoản bị khóa.',
    '13': 'Nhập sai mật khẩu xác thực giao dịch (OTP).',
    '24': 'Giao dịch đã bị hủy bởi người dùng.',
    '51': 'Tài khoản không đủ số dư để thực hiện giao dịch.',
    '65': 'Tài khoản đã vượt quá hạn mức giao dịch trong ngày.',
    '75': 'Ngân hàng thanh toán đang bảo trì.',
    '79': 'Nhập sai mật khẩu thanh toán quá số lần quy định.',
    '97': 'Chữ ký xác thực (SecureHash) không hợp lệ.',
    '99': 'Lỗi không xác định từ cổng thanh toán VNPay.',
  };
  return map[code] || `Giao dịch thất bại (Mã lỗi: ${code || 'N/A'})`;
};
