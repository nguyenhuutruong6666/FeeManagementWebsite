import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import useAuthStore from './store/authStore';
import { useEffect, useState } from 'react';
import Layout from './components/Layout/Layout';
import { performTokenRefresh } from './services/api';

import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Members from './pages/Members/Members';
import Users from './pages/Users/Users';
import Profile from './pages/Profile/Profile';
import Units from './pages/Units/Units';
import PolicySettings from './pages/PolicySettings/PolicySettings';
import PayFee from './pages/PayFee/PayFee';
import ManageTransactions from './pages/ManageTransactions/ManageTransactions';
import FeeCashbookSummary from './pages/FeeCashbookSummary/FeeCashbookSummary';
import ActivityManagement from './pages/ActivityManagement/ActivityManagement';
import ReportSummary from './pages/ReportSummary/ReportSummary';
import GenerateFeeObligation from './pages/GenerateFeeObligation/GenerateFeeObligation';

import AddUser from './pages/Users/AddUser';
import EditUser from './pages/Users/EditUser';
import ImportUsers from './pages/Users/ImportUsers';
import AddUnit from './pages/Units/AddUnit';
import EditUnit from './pages/Units/EditUnit';
import ForgotPassword from './pages/Login/ForgotPassword';
import ChangePassword from './pages/Profile/ChangePassword';
import AddPolicy from './pages/PolicySettings/AddPolicy';
import AllocateTransfer from './pages/FeeCashbookSummary/AllocateTransfer';
import ApproveFeePeriod from './pages/FeeCashbookSummary/ApproveFeePeriod';
import ConfirmCashPayment from './pages/PayFee/ConfirmCashPayment';
import RemindDebtors from './pages/PayFee/RemindDebtors';
import VnpayReturn from './pages/PayFee/VnpayReturn';
import ActivityProposal from './pages/ActivityManagement/ActivityProposal';
import ActivityApproval from './pages/ActivityManagement/ActivityApproval';
import Disbursement from './pages/ActivityManagement/Disbursement';

const BCH_ROLES = ['BCH Trường', 'BCH Khoa', 'BCH Chi đoàn'];

const TitleUpdater = () => {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    let title = 'Hệ thống Quản lý Đoàn phí';

    if (path === '/') title = 'Bảng điều khiển';
    else if (path.includes('/login')) title = 'Đăng nhập';
    else if (path.includes('/forgot-password')) title = 'Quên mật khẩu';
    else if (path.includes('/profile')) title = 'Hồ sơ cá nhân';
    else if (path.includes('/users')) title = 'Quản lý người dùng';
    else if (path.includes('/members')) title = 'Quản lý đoàn viên';
    else if (path.includes('/units')) title = 'Cấu hình tổ chức';
    else if (path.includes('/policysettings')) title = 'Chính sách đoàn phí';
    else if (path.includes('/payfee')) title = 'Nộp đoàn phí';
    else if (path.includes('/managetransactions')) title = 'Quản lý giao dịch';
    else if (path.includes('/feecashbooksummary')) title = 'Quản lý sổ quỹ';
    else if (path.includes('/activitymanagement')) title = 'Quản lý hoạt động';
    else if (path.includes('/reportsummary')) title = 'Thống kê báo cáo';
    else if (path.includes('/generatefeeobligation')) title = 'Sinh nghĩa vụ phí';

    document.title = title === 'Hệ thống Quản lý Đoàn phí' ? title : `${title} | Quản lý Đoàn phí`;
  }, [location]);

  return null;
};

const ProtectedRoute = ({ children, requiredRoles }) => {
  const { isAuthenticated, user, token, logout } = useAuthStore();
  const [hydrating, setHydrating] = useState(isAuthenticated && !token);

  useEffect(() => {
    let active = true;
    if (isAuthenticated && !token) {
      performTokenRefresh()
        .catch(() => {
          if (active) logout();
        })
        .finally(() => {
          if (active) setHydrating(false);
        });
    } else {
      setHydrating(false);
    }
    return () => {
      active = false;
    };
  }, [isAuthenticated, token, logout]);

  if (hydrating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
        Đang khôi phục phiên đăng nhập...
      </div>
    );
  }

  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;

  if (requiredRoles && user.isAdmin !== 1 && !requiredRoles.includes(user.roleName)) {
    return <Navigate to="/" replace />;
  }

  return <Layout>{children}</Layout>;
};

function App() {
  return (
    <BrowserRouter>
      <TitleUpdater />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

        {/* Admin Only */}
        <Route path="/users" element={<ProtectedRoute requiredRoles={[]}><Users /></ProtectedRoute>} />
        <Route path="/users/add" element={<ProtectedRoute requiredRoles={[]}><AddUser /></ProtectedRoute>} />
        <Route path="/users/edit/:id" element={<ProtectedRoute><EditUser /></ProtectedRoute>} />
        <Route path="/users/import" element={<ProtectedRoute requiredRoles={[]}><ImportUsers /></ProtectedRoute>} />

        <Route path="/units" element={<ProtectedRoute requiredRoles={[]}><Units /></ProtectedRoute>} />
        <Route path="/units/add" element={<ProtectedRoute requiredRoles={[]}><AddUnit /></ProtectedRoute>} />
        <Route path="/units/edit/:id" element={<ProtectedRoute requiredRoles={[]}><EditUnit /></ProtectedRoute>} />

        <Route path="/policysettings" element={<ProtectedRoute requiredRoles={[]}><PolicySettings /></ProtectedRoute>} />
        <Route path="/policysettings/add" element={<ProtectedRoute requiredRoles={[]}><AddPolicy /></ProtectedRoute>} />
        <Route path="/generatefeeobligation" element={<ProtectedRoute requiredRoles={[]}><GenerateFeeObligation /></ProtectedRoute>} />

        {/* BCH & Admin */}
        <Route path="/members" element={<ProtectedRoute requiredRoles={BCH_ROLES}><Members /></ProtectedRoute>} />
        <Route path="/managetransactions" element={<ProtectedRoute requiredRoles={BCH_ROLES}><ManageTransactions /></ProtectedRoute>} />
        <Route path="/payfee/confirm" element={<ProtectedRoute requiredRoles={BCH_ROLES}><ConfirmCashPayment /></ProtectedRoute>} />
        <Route path="/payfee/remind" element={<ProtectedRoute requiredRoles={BCH_ROLES}><RemindDebtors /></ProtectedRoute>} />

        <Route path="/feecashbooksummary" element={<ProtectedRoute requiredRoles={BCH_ROLES}><FeeCashbookSummary /></ProtectedRoute>} />
        <Route path="/feecashbooksummary/transfer" element={<ProtectedRoute requiredRoles={BCH_ROLES}><AllocateTransfer /></ProtectedRoute>} />
        <Route path="/feecashbooksummary/approve" element={<ProtectedRoute requiredRoles={BCH_ROLES}><ApproveFeePeriod /></ProtectedRoute>} />

        <Route path="/activitymanagement" element={<ProtectedRoute requiredRoles={BCH_ROLES}><ActivityManagement /></ProtectedRoute>} />
        <Route path="/activitymanagement/proposal" element={<ProtectedRoute requiredRoles={BCH_ROLES}><ActivityProposal /></ProtectedRoute>} />
        <Route path="/activitymanagement/approval" element={<ProtectedRoute requiredRoles={['BCH Khoa', 'BCH Trường']}><ActivityApproval /></ProtectedRoute>} />
        <Route path="/activitymanagement/disbursement" element={<ProtectedRoute requiredRoles={['BCH Trường']}><Disbursement /></ProtectedRoute>} />

        <Route path="/reportsummary" element={<ProtectedRoute requiredRoles={BCH_ROLES}><ReportSummary /></ProtectedRoute>} />

        {/* All authenticated */}
        <Route path="/payfee" element={<ProtectedRoute><PayFee /></ProtectedRoute>} />
        <Route path="/payfee/vnpay-return" element={<ProtectedRoute><VnpayReturn /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/profile/changepassword" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
