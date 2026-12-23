import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileEdit, ClipboardCheck, Wallet, ArrowUpRight } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/ui/page-header';

const ActivityManagement = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.isAdmin === 1;
  const userRole = user?.roleName;
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const res = await api.get('/activities');
        if (res.success) setActivities(res.data || []);
      } catch {
        // Silent
      }
    };
    fetchActivities();
  }, []);

  const getStatusBadge = (status) => {
    const map = {
      draft: { label: 'Chờ duyệt', variant: 'warning' },
      approved: { label: 'Đã duyệt', variant: 'info' },
      disbursed: { label: 'Đã giải ngân', variant: 'success' },
      rejected: { label: 'Từ chối', variant: 'destructive' },
    };
    const cfg = map[status] || { label: status, variant: 'secondary' };
    return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý Hoạt động & Phong trào"
        description="Đề xuất kế hoạch, xét duyệt kinh phí và xuất phiếu chi giải ngân cho các chương trình"
      />

      <div className="grid gap-4 md:grid-cols-3">
        {(isAdmin || ['BCH Chi đoàn', 'BCH Khoa', 'BCH Trường'].includes(userRole)) && (
          <Card className="flex flex-col justify-between hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-600 mb-2">
                <FileEdit className="h-5 w-5" />
              </div>
              <CardTitle>Đề xuất hoạt động</CardTitle>
              <CardDescription>
                Trình kế hoạch và dự trù kinh phí cho các chương trình sắp tới của đơn vị.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full justify-between" asChild>
                <Link to="/activitymanagement/proposal">
                  Bắt đầu đề xuất
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {(isAdmin || ['BCH Khoa', 'BCH Trường'].includes(userRole)) && (
          <Card className="flex flex-col justify-between hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600 mb-2">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <CardTitle>Phê duyệt hoạt động</CardTitle>
              <CardDescription>
                Xem xét, cấp phép hoặc từ chối các đề xuất từ các đơn vị tuyến dưới.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full justify-between" asChild>
                <Link to="/activitymanagement/approval">
                  Vào trang duyệt
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {(isAdmin || userRole === 'BCH Trường') && (
          <Card className="flex flex-col justify-between hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 mb-2">
                <Wallet className="h-5 w-5" />
              </div>
              <CardTitle>Xuất phiếu chi (Giải ngân)</CardTitle>
              <CardDescription>
                Thực hiện rút quỹ và ghi nhận phiếu chi cho các hoạt động đã được phê duyệt.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="success" className="w-full justify-between" asChild>
                <Link to="/activitymanagement/disbursement">
                  Tạo phiếu chi
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent activities table */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách hoạt động gần đây</CardTitle>
          <CardDescription>Tổng hợp các đề xuất hoạt động trong phạm vi quản lý</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {/* Mobile Card List */}
          <div className="divide-y divide-border md:hidden">
            {activities.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Chưa có hoạt động nào được đề xuất.
              </div>
            ) : (
              activities.slice(0, 10).map((a) => (
                <div key={a.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-sm text-foreground">{a.title}</div>
                    {getStatusBadge(a.status)}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>{a.unitBrand?.unit?.title || '---'}</span>
                    <span>{formatDate(a.expectedDate)}</span>
                  </div>
                  <div className="text-sm font-semibold text-primary">{formatCurrency(a.estimatedBudget)}</div>
                </div>
              ))
            )}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center">STT</TableHead>
                  <TableHead>Tên chương trình</TableHead>
                  <TableHead>Đơn vị đề xuất</TableHead>
                  <TableHead>Ngày dự kiến</TableHead>
                  <TableHead>Kinh phí dự kiến</TableHead>
                  <TableHead>Trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activities.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      Chưa có hoạt động nào được đề xuất.
                    </TableCell>
                  </TableRow>
                ) : (
                  activities.slice(0, 10).map((a, idx) => (
                    <TableRow key={a.id}>
                      <TableCell className="text-center text-muted-foreground font-medium">
                        {idx + 1}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">{a.title}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {a.unitBrand?.unit?.title || '---'}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{formatDate(a.expectedDate)}</TableCell>
                      <TableCell className="font-semibold text-primary whitespace-nowrap">
                        {formatCurrency(a.estimatedBudget)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{getStatusBadge(a.status)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityManagement;
