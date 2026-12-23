import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

import authRouter from './routes/auth.route.js';
import userRouter from './routes/user.route.js';
import memberRouter from './routes/member.route.js';
import unitRouter from './routes/unit.route.js';
import feePolicyRouter from './routes/feePolicy.route.js';
import feeObligationRouter from './routes/feeObligation.route.js';
import feePaymentRouter from './routes/feePayment.route.js';
import feeCashbookRouter from './routes/feeCashbook.route.js';
import feeDistributionRouter from './routes/feeDistribution.route.js';
import feeApprovalRouter from './routes/feeApproval.route.js';
import activityRouter from './routes/activity.route.js';
import reportRouter from './routes/report.route.js';
import profileRouter from './routes/profile.route.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { sanitizeMiddleware } from './middlewares/sanitize.middleware.js';

const app = express();

// Security headers (XSS, clickjacking, MIME sniffing protection)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(sanitizeMiddleware);

app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/members', memberRouter);
app.use('/api/units', unitRouter);
app.use('/api/fee-policies', feePolicyRouter);
app.use('/api/fee-obligations', feeObligationRouter);
app.use('/api/fee-payments', feePaymentRouter);
app.use('/api/fee-cashbooks', feeCashbookRouter);
app.use('/api/fee-distributions', feeDistributionRouter);
app.use('/api/fee-approvals', feeApprovalRouter);
app.use('/api/activities', activityRouter);
app.use('/api/reports', reportRouter);
app.use('/api/profile', profileRouter);

app.get('/', (req, res) => {
  res.json({ message: 'FeeManagement API is running!' });
});

app.use(errorMiddleware);

export default app;
