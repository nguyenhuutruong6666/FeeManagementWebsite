import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/ui/page-header';

const ConfirmCashPayment = () => {
  const { toast } = useToast();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingPayments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/fee-payments', {
        params: { status: 'Pending', method: 'Cash' },
      });
      if (res.success) setPayments(res.data);
    } catch {
      toast.error('Lỗi khi tải danh sách chờ xác nhận.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchPendingPayments();
  }, [fetchPendingPayments]);

  const handleConfirm = async (paymentId) => {
    try {
      const res = await api.post('/fee-payments/confirm-cash', { paymentId });
      if (res.success) {
        toast.success('Đã xác nhận thu tiền mặt thành công!');
        fetchPendingPayments();
      }
    } catch (err) {
      toast.error(err.message || 'Có lỗi xảy ra khi xác nhận.');
    }
  };

  const handleReject = async (paymentId) => {
    try {
      const res = await api.post('/fee-payments/reject-cash', { paymentId });
      if (res.success) {
        toast.success('Đã từ chối khoản thu tiền mặt này.');
        fetchPendingPayments();
      }
    } catch (err) {
      toast.error(err.message || 'Có lỗi xảy ra khi từ chối.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Xác nhận thu tiền mặt"
        description="Duyệt các khoản tiền mặt đoàn viên đã đăng ký nộp để cập nhật biên lai và sổ quỹ"
        actions={
          <Button variant="outline" asChild>
            <Link to="/payfee">
              <ArrowLeft className="h-4 w-4" />
              Quay về
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="p-0">
          {/* Mobile Card List */}
          <div className="divide-y divide-border md:hidden">
            {loading ? (
              <div className="py-10 text-center text-sm text-muted-foreground">Đang tải dữ liệu...</div>
            ) : payments.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Không có khoản thu tiền mặt nào đang chờ xác nhận.
              </div>
            ) : (
              payments.map((payment) => (
                <div key={payment.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-foreground truncate">
                        {payment.payer?.fullName || '---'}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {payment.payer?.unitBrand?.unit?.title || '---'}
                      </div>
                    </div>
                    <span className="font-bold text-sm text-emerald-600 shrink-0">
                      {formatCurrency(payment.amount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">
                    <Badge variant="outline" className="font-mono">
                      {payment.transactionCode}
                    </Badge>
                    <span>{formatDate(payment.createdAt)}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="success" size="sm" className="flex-1" onClick={() => handleConfirm(payment.id)}>
                      <Check className="h-3.5 w-3.5" />
                      Xác nhận
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-destructive hover:text-destructive hover:bg-red-50"
                      onClick={() => handleReject(payment.id)}
                    >
                      <X className="h-3.5 w-3.5" />
                      Từ chối
                    </Button>
                  </div>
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
                  <TableHead>Đoàn viên</TableHead>
                  <TableHead>Đơn vị</TableHead>
                  <TableHead>Mã giao dịch</TableHead>
                  <TableHead>Ngày tạo</TableHead>
                  <TableHead>Số tiền</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      Đang tải dữ liệu...
                    </TableCell>
                  </TableRow>
                ) : payments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      Không có khoản thu tiền mặt nào đang chờ xác nhận.
                    </TableCell>
                  </TableRow>
                ) : (
                  payments.map((payment, idx) => (
                    <TableRow key={payment.id}>
                      <TableCell className="text-center text-muted-foreground font-medium">
                        {idx + 1}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {payment.payer?.fullName || '---'}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {payment.payer?.unitBrand?.unit?.title || '---'}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge variant="outline" className="font-mono">
                          {payment.transactionCode}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{formatDate(payment.createdAt)}</TableCell>
                      <TableCell className="font-semibold text-emerald-600 whitespace-nowrap">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button variant="success" size="sm" onClick={() => handleConfirm(payment.id)}>
                            <Check className="h-3.5 w-3.5" />
                            Xác nhận
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive hover:bg-red-50"
                            onClick={() => handleReject(payment.id)}
                          >
                            <X className="h-3.5 w-3.5" />
                            Từ chối
                          </Button>
                        </div>
                      </TableCell>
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

export default ConfirmCashPayment;
