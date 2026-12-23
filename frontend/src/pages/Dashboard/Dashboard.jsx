import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Receipt,
  BarChart3,
  CreditCard,
  Settings,
  FilePlus2,
  Wallet,
  CalendarRange,
  Users,
  ArrowUpRight,
  TrendingUp,
  UserCheck,
  AlertCircle,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { formatCurrency } from '../../utils/formatters';

const Dashboard = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.isAdmin === 1;
  const userRole = user?.roleName ?? '';
  const isBCH = ['BCH Trường', 'BCH Khoa', 'BCH Chi đoàn'].includes(userRole);

  const [report, setReport] = useState(null);
  const [myUnpaidCount, setMyUnpaidCount] = useState(0);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        if (isAdmin || isBCH) {
          const res = await api.get('/reports/summary', { params: { year: new Date().getFullYear() } });
          if (res.success) setReport(res.data);
        }
        if (!isAdmin) {
          const resOb = await api.get('/fee-obligations/my');
          if (resOb.success) setMyUnpaidCount(resOb.data.length);
        }
      } catch {
        // Ignore silent dashboard fetch errors
      }
    };
    loadSummary();
  }, [isAdmin, isBCH]);

  const quickActions = [
    {
      show: !isAdmin,
      title: 'Nộp đoàn phí',
      desc: 'Tra cứu và thanh toán các nghĩa vụ đoàn phí cá nhân nhanh chóng.',
      to: '/payfee',
      cta: 'Đi tới nộp phí',
      icon: Receipt,
      color: 'bg-blue-50 text-blue-600',
      badge: myUnpaidCount > 0 ? `${myUnpaidCount} khoản chưa nộp` : null,
    },
    {
      show: isAdmin || isBCH,
      title: 'Thống kê báo cáo',
      desc: 'Xem tỷ lệ hoàn thành nộp phí, thu chi và hoạt động theo năm.',
      to: '/reportsummary',
      cta: 'Xem thống kê',
      icon: BarChart3,
      color: 'bg-violet-50 text-violet-600',
    },
    {
      show: isAdmin || isBCH,
      title: 'Quản lý giao dịch',
      desc: 'Đối soát giao dịch thanh toán tiền mặt và trực tuyến của đoàn viên.',
      to: '/managetransactions',
      cta: 'Xem giao dịch',
      icon: CreditCard,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      show: isAdmin || isBCH,
      title: 'Quản lý sổ quỹ',
      desc: 'Theo dõi số dư, lịch sử thu chi, phân bổ và phê duyệt cấp dưới.',
      to: '/feecashbooksummary',
      cta: 'Mở sổ quỹ',
      icon: Wallet,
      color: 'bg-sky-50 text-sky-600',
    },
    {
      show: isAdmin || isBCH,
      title: 'Quản lý hoạt động',
      desc: 'Đề xuất kế hoạch, xét duyệt chương trình và lập phiếu chi giải ngân.',
      to: '/activitymanagement',
      cta: 'Quản lý hoạt động',
      icon: CalendarRange,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      show: isAdmin,
      title: 'Chính sách đoàn phí',
      desc: 'Cấu hình chu kỳ thu, mức phí chuẩn và quy tắc giảm trừ theo chức vụ.',
      to: '/policysettings',
      cta: 'Thiết lập chính sách',
      icon: Settings,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      show: isAdmin,
      title: 'Sinh nghĩa vụ phí',
      desc: 'Phát lệnh nộp đoàn phí đồng loạt cho toàn bộ đoàn viên theo kỳ.',
      to: '/generatefeeobligation',
      cta: 'Sinh nghĩa vụ',
      icon: FilePlus2,
      color: 'bg-rose-50 text-rose-600',
    },
    {
      show: isAdmin,
      title: 'Quản lý người dùng',
      desc: 'Thêm, sửa, phân quyền và import danh sách tài khoản hệ thống.',
      to: '/users',
      cta: 'Quản lý tài khoản',
      icon: Users,
      color: 'bg-slate-100 text-slate-700',
    },
  ].filter((a) => a.show);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Xin chào, ${user?.fullName || 'bạn'}`}
        description={`Vai trò: ${userRole || 'Đoàn viên'} • ${user?.unitBrand?.unit?.title || 'Hệ thống Quản lý Đoàn phí'}`}
        actions={
          !isAdmin && myUnpaidCount > 0 ? (
            <Button asChild>
              <Link to="/payfee">
                <Receipt className="h-4 w-4" />
                Nộp {myUnpaidCount} khoản phí ngay
              </Link>
            </Button>
          ) : null
        }
      />

      {/* KPI Metrics for Admin / BCH */}
      {report && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Tổng đoàn viên</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{report.totalMembers}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Đã nộp: <span className="font-medium text-emerald-600">{report.paidMembers}</span> • Chưa nộp:{' '}
                <span className="font-medium text-red-600">{report.unpaidMembers}</span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Tổng thu ({report.year})</CardTitle>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">{formatCurrency(report.totalIncome)}</div>
              <p className="text-xs text-muted-foreground mt-1">Ghi nhận trên sổ quỹ</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Tổng chi ({report.year})</CardTitle>
              <Wallet className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{formatCurrency(report.totalExpense)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Số dư: <span className="font-medium text-foreground">{formatCurrency(report.totalIncome - report.totalExpense)}</span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Hoạt động phong trào</CardTitle>
              <AlertCircle className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{report.totalActivities}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Đã duyệt: <span className="font-medium text-primary">{report.approvedActivities}</span> • Chờ duyệt:{' '}
                <span className="font-medium text-amber-600">{report.activeActivities}</span>
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Action Cards */}
      <div>
        <h2 className="text-base font-semibold text-foreground mb-3">Truy cập nhanh chức năng</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Card key={action.to} className="flex flex-col justify-between transition-all hover:shadow-md hover:border-primary/30">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${action.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    {action.badge && <Badge variant="warning">{action.badge}</Badge>}
                  </div>
                  <CardTitle className="pt-3">{action.title}</CardTitle>
                  <CardDescription>{action.desc}</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <Button variant="outline" className="w-full justify-between" asChild>
                    <Link to={action.to}>
                      {action.cta}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
