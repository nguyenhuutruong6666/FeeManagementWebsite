import express from 'express';
import {
  createPayment,
  confirmCashPayment,
  rejectCashPayment,
  vnpayReturn,
  vnpayIpn,
  getAllPayments,
  getPaymentByCode,
} from '../controllers/feePayment.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireBCH } from '../middlewares/role.middleware.js';
import { paymentValidation } from '../validation/fee.validation.js';

const router = express.Router();

// Public VNPay callbacks (signed via vnp_SecureHash)
router.get('/vnpay-return', vnpayReturn);
router.get('/vnpay-ipn', vnpayIpn);
router.post('/vnpay-ipn', vnpayIpn);

router.use(authenticate);

router.get('/', getAllPayments);
router.get('/by-code/:txnRef', getPaymentByCode);
router.post('/', paymentValidation, createPayment);
router.post('/confirm-cash', requireBCH, confirmCashPayment);
router.post('/reject-cash', requireBCH, rejectCashPayment);

export default router;
