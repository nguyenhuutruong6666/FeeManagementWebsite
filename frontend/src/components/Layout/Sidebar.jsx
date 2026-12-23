import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  UserCheck,
  CreditCard,
  Wallet,
  CalendarRange,
  BarChart3,
  Settings,
  FilePlus2,
  UserCircle,
  LogOut,
  X,
  Receipt,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { authService } from '../../services/authService';
import { useToast } from '../Common/ToastNotification';
import ConfirmModal from '../Common/ConfirmModal';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const isAdmin = user?.isAdmin === 1;
  const isBCH = ['BCH Trường', 'BCH Khoa', 'BCH Chi đoàn'].includes(user?.roleName);

  const handleConfirmLogout = async () => {
    setConfirmLogout(false);
    try {
      await authService.logout();
    } catch {
      // Even if network fails, clear local session
    } finally {
      logout();
      toast.success('Đã đăng xuất khỏi hệ thống.');
      navigate('/login');
    }
  };

  const navGroups = [
    {
      label: 'Tổng quan',
      items: [
        { to: '/', label: 'Bảng điều khiển', icon: LayoutDashboard, show: true },
        { to: '/payfee', label: 'Nộp đoàn phí', icon: Receipt, show: !isAdmin },
        { to: '/reportsummary', label: 'Thống kê báo cáo', icon: BarChart3, show: isAdmin || isBCH },
      ],
    },
    {
      label: 'Quản lý nghiệp vụ',
      items: [
        { to: '/members', label: 'Quản lý đoàn viên', icon: UserCheck, show: isAdmin || isBCH },
        { to: '/managetransactions', label: 'Quản lý giao dịch', icon: CreditCard, show: isAdmin || isBCH },
        { to: '/feecashbooksummary', label: 'Quản lý sổ quỹ', icon: Wallet, show: isAdmin || isBCH },
        { to: '/activitymanagement', label: 'Quản lý hoạt động', icon: CalendarRange, show: isAdmin || isBCH },
      ],
    },
    {
      label: 'Quản trị hệ thống',
      items: [
        { to: '/users', label: 'Quản lý người dùng', icon: Users, show: isAdmin },
        { to: '/units', label: 'Cấu hình tổ chức', icon: Building2, show: isAdmin },
        { to: '/policysettings', label: 'Chính sách đoàn phí', icon: Settings, show: isAdmin },
        { to: '/generatefeeobligation', label: 'Sinh nghĩa vụ phí', icon: FilePlus2, show: isAdmin },
      ],
    },
    {
      label: 'Cá nhân',
      items: [
        { to: '/profile', label: 'Thông tin tài khoản', icon: UserCircle, show: true },
      ],
    },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card transition-transform duration-200 ease-in-out lg:translate-x-0',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        <Link to="/" className="flex items-center gap-2.5 min-w-0" onClick={onClose}>
          <img
            src="/hnue.png"
            alt="Logo"
            className="h-9 w-9 rounded-lg object-contain border border-border bg-white p-0.5 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight text-foreground truncate">ĐOÀN PHÍ HNUE</p>
            <p className="text-[11px] text-muted-foreground truncate">Quản lý thu chi nội bộ</p>
          </div>
        </Link>
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter((i) => i.show);
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.label} className="space-y-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={onClose}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        active
                          ? 'bg-primary text-primary-foreground shadow-xs'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="border-t border-border p-3">
        <Button
          variant="ghost"
          className="w-full justify-start gap-2.5 text-muted-foreground hover:text-destructive hover:bg-red-50"
          onClick={() => setConfirmLogout(true)}
        >
          <LogOut className="h-4 w-4" />
          Đăng xuất
        </Button>
      </div>

      <ConfirmModal
        isOpen={confirmLogout}
        toggle={() => setConfirmLogout(false)}
        title="Xác nhận đăng xuất"
        message="Bạn có chắc chắn muốn đăng xuất khỏi hệ thống quản lý đoàn phí không?"
        onConfirm={handleConfirmLogout}
        confirmText="Đăng xuất"
        cancelText="Ở lại"
        variant="warning"
      />
    </aside>
  );
};

export default Sidebar;
