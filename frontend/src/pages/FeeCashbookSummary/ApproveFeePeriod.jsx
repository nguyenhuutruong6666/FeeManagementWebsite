import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, X, Inbox } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import { formatCurrency } from '../../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';

const ApproveFeePeriod = () => {
  const { toast } = useToast();
  const { user } = useAuthStore();
  const [distributions, setDistributions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/fee-distributions');
      if (res.success) {
        const pending = res.data.filter((d) => {
          const isPendingStatus = d.status === 'pending' || d.status === 'transferred';
          if (user?.isAdmin === 1) return isPendingStatus;
          return d.transferUnitId === user?.unitId && isPendingStatus;
        });
        setDistributions(pending);
      }
    } catch {
      toast.error('Lỗi khi tải danh sách chờ duyệt.');
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  const handleAction = async (id, type) => {
    try {
      const res = await api.put(`/fee-distributions/${id}/${type}`);
      if (res.success) {
        toast.success(
          type === 'approve'
            ? 'Đã duyệt báo cáo nộp phí và cộng vào sổ quỹ!'
            : 'Đã từ chối báo cáo nộp phí.'
        );
        fetchPending();
      }
    } catch (err) {
      toast.error(err.message || 'Có lỗi xảy ra.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Phê duyệt Khoản thu cấp dưới"
        description="Xem xét và xác nhận các báo cáo phân bổ đoàn phí được gửi lên từ đơn vị trực thuộc"
        actions={
          <Button variant="outline" asChild>
            <Link to="/feecashbooksummary">
              <ArrowLeft className="h-4 w-4" />
              Quay về Sổ quỹ
            </Link>
          </Button>
        }
      />

      {loading ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Đang tải danh sách chờ duyệt...
          </CardContent>
        </Card>
      ) : distributions.length === 0 ? (
        <Card>
          <CardContent className="py-16 flex flex-col items-center text-center space-y-2">
            <Inbox className="h-10 w-10 text-muted-foreground/60" />
            <h3 className="text-base font-semibold">Không có khoản thu chờ duyệt</h3>
            <p className="text-sm text-muted-foreground">
              Tất cả các báo cáo chuyển nộp từ cấp dưới đã được xử lý.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {distributions.map((d) => (
            <Card key={d.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle>{d.unitBrand?.unit?.title || 'Đơn vị ẩn danh'}</CardTitle>
                    <CardDescription>Kỳ thu: {d.periodLabel}</CardDescription>
                  </div>
                  <Badge variant="warning">Chờ duyệt</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/40 border border-border p-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Tổng thu đơn vị</p>
                    <p className="font-semibold text-foreground">{formatCurrency(d.totalAmount)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Trích nộp cấp trên</p>
                    <p className="font-bold text-primary text-base">{formatCurrency(d.transferAmount)}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="success" className="flex-1" onClick={() => handleAction(d.id, 'approve')}>
                    <Check className="h-4 w-4" />
                    Duyệt & Ghi quỹ
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 text-destructive hover:text-destructive hover:bg-red-50"
                    onClick={() => handleAction(d.id, 'reject')}
                  >
                    <X className="h-4 w-4" />
                    Từ chối
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ApproveFeePeriod;
