import { useState, useEffect, useCallback } from 'react';
import { PieChart, Wallet, CalendarCheck } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import { formatCurrency } from '../../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/ui/page-header';

const ReportSummary = () => {
  const { user } = useAuthStore();
  const userRole = user?.roleName;
  const isAdmin = user?.isAdmin === 1;
  const allowedRoles = ['BCH Trường', 'BCH Khoa', 'BCH Chi đoàn'];
  const hasAccess = isAdmin || allowedRoles.includes(userRole);

  const currentYear = new Date().getFullYear();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(currentYear);
  const { toast } = useToast();

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports/summary', { params: { year } });
      if (res.success) setSummary(res.data);
    } catch (err) {
      toast.error(err.message || 'Không thể tải báo cáo tổng hợp.');
    } finally {
      setLoading(false);
    }
  }, [year, toast]);

  useEffect(() => {
    if (hasAccess) fetchReport();
  }, [hasAccess, fetchReport]);

  if (!hasAccess) {
    return <p className="text-sm text-destructive">Bạn không có quyền truy cập chức năng này.</p>;
  }

  const years = [currentYear - 3, currentYear - 2, currentYear - 1, currentYear];

  const collectionRate = summary?.totalMembers
    ? Math.round((summary.paidMembers / summary.totalMembers) * 100)
    : 0;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference - (collectionRate / 100) * circumference;

  const netBalance = summary ? Number(summary.totalIncome) - Number(summary.totalExpense) : 0;
  const expenseRatio =
    summary && Number(summary.totalIncome) > 0
      ? Math.min(100, Math.round((Number(summary.totalExpense) / Number(summary.totalIncome)) * 100))
      : 0;
  const approvedRatio =
    summary && summary.totalActivities > 0
      ? Math.round((summary.approvedActivities / summary.totalActivities) * 100)
      : 0;
  const activeRatio =
    summary && summary.totalActivities > 0
      ? Math.round((summary.activeActivities / summary.totalActivities) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Báo cáo tổng hợp"
        description={`Thống kê trực quan tình hình thu chi đoàn phí và hoạt động năm ${year}`}
        actions={
          <div className="w-32">
            <Select value={String(year)} onValueChange={(val) => setYear(parseInt(val))}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn năm" />
              </SelectTrigger>
              <SelectContent>
                {years.map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    Năm {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      {loading ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Đang tải báo cáo...
          </CardContent>
        </Card>
      ) : !summary ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Không có dữ liệu báo cáo.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {/* Collection rate */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                  <PieChart className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle>Tỷ lệ thu đoàn phí</CardTitle>
                  <CardDescription>Tiến độ hoàn thành của đoàn viên</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="relative flex items-center justify-center py-2">
                <svg className="h-36 w-36 -rotate-90">
                  <circle cx="72" cy="72" r={radius} className="fill-none stroke-muted" strokeWidth="10" />
                  <circle
                    cx="72"
                    cy="72"
                    r={radius}
                    className="fill-none stroke-violet-600 transition-all duration-500"
                    strokeWidth="10"
                    strokeLinecap="round"
                    style={{ strokeDasharray: circumference, strokeDashoffset: dashoffset }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-bold text-foreground">{collectionRate}%</span>
                  <span className="text-xs text-muted-foreground">Đã nộp</span>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Đã nộp</span>
                    <span className="font-semibold">
                      {summary.paidMembers} / {summary.totalMembers} ĐV
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-violet-600 rounded-full" style={{ width: `${collectionRate}%` }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Chưa nộp</span>
                    <span className="font-semibold text-destructive">{summary.unpaidMembers} ĐV</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-destructive rounded-full"
                      style={{ width: `${100 - collectionRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Income / Expense */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <Wallet className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle>Thu - Chi tài chính</CardTitle>
                  <CardDescription>Tổng hợp sổ quỹ năm {year}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-xl bg-muted/40 border border-border p-4 text-center">
                <p className="text-xs text-muted-foreground">Chênh lệch thu chi</p>
                <p
                  className={`mt-1 text-2xl font-bold ${
                    netBalance >= 0 ? 'text-emerald-600' : 'text-destructive'
                  }`}
                >
                  {netBalance >= 0 ? '+' : ''}
                  {formatCurrency(netBalance)}
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tổng thu</span>
                    <span className="font-semibold text-emerald-600">{formatCurrency(summary.totalIncome)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: Number(summary.totalIncome) > 0 ? '100%' : '0%' }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tổng chi</span>
                    <span className="font-semibold text-amber-600">{formatCurrency(summary.totalExpense)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: `${expenseRatio}%` }} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Activities */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                  <CalendarCheck className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle>Tình hình hoạt động</CardTitle>
                  <CardDescription>Tiến độ xét duyệt phong trào</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-xl bg-muted/40 border border-border p-4 text-center">
                <p className="text-xs text-muted-foreground">Tổng đề xuất hoạt động</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {summary.totalActivities} <span className="text-sm font-normal text-muted-foreground">hoạt động</span>
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Đã phê duyệt</span>
                    <span className="font-semibold text-sky-600">{summary.approvedActivities}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-sky-600 rounded-full" style={{ width: `${approvedRatio}%` }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Đang chờ duyệt</span>
                    <span className="font-semibold text-slate-600">{summary.activeActivities}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-slate-400 rounded-full" style={{ width: `${activeRatio}%` }} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ReportSummary;
