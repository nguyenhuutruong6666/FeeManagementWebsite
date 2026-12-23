import { validationResult } from 'express-validator';
import prisma from '../config/database.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { generateTransactionCode, generateReceiptCode } from '../utils/formatters.js';
import {
  buildVnpayPaymentUrl,
  normalizeClientIp,
  verifyVnpaySignature,
  getVnpayResponseMessage,
} from '../utils/vnpay.js';

const completePaymentSuccess = async (paymentId, collectorId, extraNote = null) => {
  const payment = await prisma.feePayment.findUnique({
    where: { id: parseInt(paymentId) },
    include: {
      payer: { select: { fullName: true, unitId: true } },
      obligation: { select: { periodLabel: true } },
      receipt: true,
    },
  });
  if (!payment) throw new Error('Không tìm thấy giao dịch thanh toán.');

  // Idempotent: if already succeeded, return existing receipt
  if (payment.status === 'Success') {
    return payment.receipt;
  }

  await prisma.feePayment.update({
    where: { id: payment.id },
    data: {
      status: 'Success',
      paymentDate: new Date(),
      collectorId: collectorId || payment.collectorId,
      ...(extraNote ? { note: extraNote } : {}),
    },
  });

  await prisma.feeObligation.update({
    where: { id: payment.obligationId },
    data: { status: 'Đã nộp' },
  });

  let receipt = payment.receipt;
  if (!receipt) {
    const receiptCode = generateReceiptCode(payment.id);
    receipt = await prisma.feeReceipt.create({
      data: {
        paymentId: payment.id,
        receiptCode,
        issuedBy: collectorId || payment.payerId,
        amount: payment.amount,
      },
    });

    await prisma.feePayment.update({
      where: { id: payment.id },
      data: { receiptId: receipt.id },
    });
  }

  if (payment.payer?.unitId) {
    await prisma.feeCashbook.create({
      data: {
        unitId: payment.payer.unitId,
        transactionType: 'income',
        transactionCategory: `Thu đoàn phí (${payment.obligation?.periodLabel || 'Kỳ phí'})`,
        amount: payment.amount,
        transactionDate: new Date(),
        description: `Thu phí từ ${payment.payer.fullName} (${payment.paymentMethod}) - Mã GD: ${payment.transactionCode}`,
        recordedBy: collectorId || payment.payerId,
      },
    });
  }

  return receipt;
};

export const createPayment = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return sendError(res, errors.array()[0].msg, 400);

  const { obligationId, method, amount, bankCode } = req.body;
  const payerId = req.user.userId;

  try {
    const obligation = await prisma.feeObligation.findUnique({
      where: { id: parseInt(obligationId) },
      include: { policy: true },
    });
    if (!obligation || obligation.status === 'Đã nộp') {
      return sendError(res, 'Nghĩa vụ không tồn tại hoặc đã được nộp.', 400);
    }

    if (method === 'Cash') {
      const existingPending = await prisma.feePayment.findFirst({
        where: { obligationId: obligation.id, status: 'Pending', paymentMethod: 'Cash' },
      });
      if (existingPending) {
        return sendError(res, 'Nghĩa vụ này đã có yêu cầu nộp tiền mặt đang chờ BCH xác nhận.', 400);
      }
    }

    const transactionCode = generateTransactionCode();
    const isBCHOrAdmin =
      req.user.isAdmin === 1 || ['BCH Trường', 'BCH Khoa', 'BCH Chi đoàn'].includes(req.user.roleName);

    const payment = await prisma.feePayment.create({
      data: {
        obligationId: obligation.id,
        payerId,
        paymentMethod: method,
        amount: parseFloat(amount),
        transactionCode,
        status: method === 'Cash' ? 'Pending' : 'VNPAY_Pending',
        collectorId: method === 'Cash' && isBCHOrAdmin ? req.user.userId : null,
      },
    });

    if (method === 'Cash') {
      if (payment.collectorId) {
        await completePaymentSuccess(payment.id, payment.collectorId);
        return sendSuccess(res, payment, 'Nộp tiền mặt thành công (Được BCH xác nhận tự động).');
      }
      return sendSuccess(res, payment, 'Đã ghi nhận nộp tiền mặt. Đang chờ BCH Chi đoàn xác nhận.');
    }

    if (method === 'VNPAY') {
      const orderInfo = `Nop doan phi ${obligation.periodLabel} - ${transactionCode}`;
      const ipAddr = normalizeClientIp(req);
      const paymentUrl = buildVnpayPaymentUrl({
        txnRef: transactionCode,
        amount: parseFloat(amount),
        orderInfo,
        ipAddr,
        bankCode,
      });

      if (!paymentUrl) {
        return sendError(
          res,
          'Chưa cấu hình đầy đủ VNPAY_TMN_CODE, VNPAY_HASH_SECRET, VNPAY_URL trong file .env.',
          500
        );
      }

      return sendSuccess(res, { paymentUrl, transactionCode, payment }, 'Đang chuyển hướng đến cổng thanh toán VNPay...');
    }

    return sendError(res, 'Phương thức thanh toán không được hỗ trợ.', 400);
  } catch (err) {
    return sendError(res, err.message);
  }
};

export const vnpayReturn = async (req, res) => {
  const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
  const query = req.query || {};
  const txnRef = query.vnp_TxnRef || '';
  const responseCode = query.vnp_ResponseCode || '99';
  const transactionStatus = query.vnp_TransactionStatus || responseCode;
  const bankCode = query.vnp_BankCode || '';
  const transactionNo = query.vnp_TransactionNo || '';
  const rawAmount = query.vnp_Amount ? Number(query.vnp_Amount) / 100 : 0;

  try {
    const isValidSig = verifyVnpaySignature(query);
    if (!isValidSig) {
      const params = new URLSearchParams({
        status: 'failed',
        txnRef,
        code: '97',
        message: getVnpayResponseMessage('97'),
      });
      return res.redirect(`${frontendUrl}/payfee/vnpay-return?${params.toString()}`);
    }

    const payment = await prisma.feePayment.findUnique({
      where: { transactionCode: txnRef },
    });

    if (!payment) {
      const params = new URLSearchParams({
        status: 'failed',
        txnRef,
        code: '01',
        message: 'Không tìm thấy giao dịch trong hệ thống.',
      });
      return res.redirect(`${frontendUrl}/payfee/vnpay-return?${params.toString()}`);
    }

    if (responseCode === '00' && transactionStatus === '00') {
      const note = `VNPay thành công - Ngân hàng: ${bankCode || 'N/A'} - Mã GD VNPay: ${transactionNo || 'N/A'}`;
      const receipt = await completePaymentSuccess(payment.id, payment.payerId, note);

      const params = new URLSearchParams({
        status: 'success',
        txnRef,
        code: '00',
        amount: String(rawAmount || payment.amount),
        bankCode,
        transactionNo,
        receiptCode: receipt?.receiptCode || '',
        message: getVnpayResponseMessage('00'),
      });
      return res.redirect(`${frontendUrl}/payfee/vnpay-return?${params.toString()}`);
    }

    // Payment canceled or failed
    if (payment.status === 'VNPAY_Pending') {
      await prisma.feePayment.update({
        where: { id: payment.id },
        data: {
          status: responseCode === '24' ? 'Canceled' : 'Failed',
          note: getVnpayResponseMessage(responseCode),
        },
      });
    }

    const params = new URLSearchParams({
      status: responseCode === '24' ? 'canceled' : 'failed',
      txnRef,
      code: responseCode,
      amount: String(rawAmount || payment.amount),
      bankCode,
      message: getVnpayResponseMessage(responseCode),
    });
    return res.redirect(`${frontendUrl}/payfee/vnpay-return?${params.toString()}`);
  } catch (err) {
    const params = new URLSearchParams({
      status: 'failed',
      txnRef,
      code: '99',
      message: err.message || 'Lỗi xử lý kết quả thanh toán VNPay.',
    });
    return res.redirect(`${frontendUrl}/payfee/vnpay-return?${params.toString()}`);
  }
};

export const vnpayIpn = async (req, res) => {
  const query = Object.keys(req.query || {}).length > 0 ? req.query : req.body || {};
  const txnRef = query.vnp_TxnRef;
  const responseCode = query.vnp_ResponseCode;
  const transactionStatus = query.vnp_TransactionStatus || responseCode;
  const vnpAmount = query.vnp_Amount ? Number(query.vnp_Amount) / 100 : 0;

  try {
    if (!verifyVnpaySignature(query)) {
      return res.status(200).json({ RspCode: '97', Message: 'Checksum failed' });
    }

    const payment = await prisma.feePayment.findUnique({ where: { transactionCode: txnRef } });
    if (!payment) {
      return res.status(200).json({ RspCode: '01', Message: 'Order not found' });
    }

    if (Math.round(Number(payment.amount)) !== Math.round(vnpAmount)) {
      return res.status(200).json({ RspCode: '04', Message: 'Invalid amount' });
    }

    if (payment.status === 'Success') {
      return res.status(200).json({ RspCode: '02', Message: 'Order already confirmed' });
    }

    if (responseCode === '00' && transactionStatus === '00') {
      const note = `VNPay IPN - Ngân hàng: ${query.vnp_BankCode || 'N/A'} - Mã GD VNPay: ${query.vnp_TransactionNo || 'N/A'}`;
      await completePaymentSuccess(payment.id, payment.payerId, note);
    } else {
      await prisma.feePayment.update({
        where: { id: payment.id },
        data: {
          status: responseCode === '24' ? 'Canceled' : 'Failed',
          note: getVnpayResponseMessage(responseCode),
        },
      });
    }

    return res.status(200).json({ RspCode: '00', Message: 'Confirm Success' });
  } catch (err) {
    return res.status(200).json({ RspCode: '99', Message: err.message || 'Unknown error' });
  }
};

export const getPaymentByCode = async (req, res) => {
  try {
    const { txnRef } = req.params;
    const payment = await prisma.feePayment.findUnique({
      where: { transactionCode: txnRef },
      include: {
        payer: { select: { userId: true, fullName: true, email: true } },
        obligation: { include: { policy: true } },
        receipt: true,
      },
    });
    if (!payment) return sendError(res, 'Không tìm thấy giao dịch.', 404);

    if (
      req.user.isAdmin !== 1 &&
      !['BCH Trường', 'BCH Khoa', 'BCH Chi đoàn'].includes(req.user.roleName) &&
      payment.payerId !== req.user.userId
    ) {
      return sendError(res, 'Bạn không có quyền xem giao dịch này.', 403);
    }

    return sendSuccess(res, payment);
  } catch (err) {
    return sendError(res, err.message);
  }
};

export const confirmCashPayment = async (req, res) => {
  try {
    const { paymentId } = req.body;
    await completePaymentSuccess(paymentId, req.user.userId);
    return sendSuccess(res, null, 'Đã xác nhận thanh toán tiền mặt.');
  } catch (err) {
    return sendError(res, err.message);
  }
};

export const getAllPayments = async (req, res) => {
  try {
    const { roleName, unitId, isAdmin } = req.user;
    const { status, method, search } = req.query;

    let whereClause = {};

    if (status) whereClause.status = status;
    if (method) whereClause.paymentMethod = method;
    if (search) {
      whereClause.OR = [
        { transactionCode: { contains: search, mode: 'insensitive' } },
        { payer: { fullName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    if (isAdmin !== 1 && roleName !== 'BCH Trường') {
      if (roleName === 'BCH Khoa') {
        const units = await prisma.unitBrand.findMany({
          where: { OR: [{ id: unitId }, { parentUnitId: unitId }] },
          select: { id: true },
        });
        const unitIds = units.map((u) => u.id);
        whereClause.payer = { unitId: { in: unitIds } };
      } else if (roleName === 'BCH Chi đoàn') {
        whereClause.payer = { unitId };
      }
    }

    const payments = await prisma.feePayment.findMany({
      where: whereClause,
      include: {
        payer: { select: { fullName: true, unitBrand: { include: { unit: true, brand: true } } } },
        collector: { select: { fullName: true } },
        obligation: { include: { policy: { select: { policyName: true, cycle: true } } } },
        receipt: { select: { receiptCode: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sendSuccess(res, payments);
  } catch (err) {
    return sendError(res, err.message);
  }
};

export const rejectCashPayment = async (req, res) => {
  try {
    const { paymentId } = req.body;
    const payment = await prisma.feePayment.findUnique({ where: { id: parseInt(paymentId) } });

    if (!payment || payment.status !== 'Pending' || payment.paymentMethod !== 'Cash') {
      return sendError(res, 'Giao dịch không hợp lệ hoặc đã được xử lý.', 400);
    }

    await prisma.feePayment.update({
      where: { id: payment.id },
      data: { status: 'Failed' },
    });

    return sendSuccess(res, null, 'Đã từ chối khoản nộp tiền mặt. Đoàn viên có thể nộp lại.');
  } catch (err) {
    return sendError(res, err.message);
  }
};
