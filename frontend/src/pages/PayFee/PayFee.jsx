import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Banknote, CheckCircle2, Clock, BellRing, ClipboardCheck, Receipt } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import ConfirmModal from '../../components/Common/ConfirmModal';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';

const PayFee = () => {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [obligations, setObligations] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);
  const [confirmPay, setConfirmPay] = useState({ isOpen: false, obligation: null, method: '' });

  const isBCH = ['BCH Chi đoàn', 'BCH Khoa', 'BCH Trường'].includes(user?.roleName) || user?.isAdmin === 1;

  const fetchObligations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/fee-obligations/my', {
        params: showAll ? { status: 'all' } : {},
      });
      if (res.success) setObligations(res.data);
    } catch (err) {
      toast.error(err.message || 'Không thể tải danh sách nghĩa vụ phí.');
    } finally {
      setLoading(false);
    }
  }, [showAll, toast]);

  useEffect(() => {
    fetchObligations();
  }, [fetchObligations]);

  const handlePay = async () => {
    const { obligation, method } = confirmPay;
    if (!obligation || !method) return;
    setConfirmPay({ isOpen: false, obligation: null, method: '' });
    setPayingId(obligation.id);
    try {
      const res = await api.post('/fee-payments', {
        obligationId: obligation.id,
        method,
        amount: Number(obligation.amount),
      });
      if (res.success) {
        if (method === 'VNPAY' && res.data?.paymentUrl) {
          const url = String(res.data.paymentUrl);
          if (url.startsWith('https://') || url.startsWith('http://localhost')) {
            toast.info('Đang chuyển hướng đến cổng thanh toán VNPay...');
            window.location.href = url;
          } else {
            toast.error('URL thanh toán không hợp lệ.');
          }
        } else {
          toast.success(res.message || 'Đã ghi nhận thanh toán thành công!');
          fetchObligations();
        }
      }
    } catch (err) {
      toast.error(err.message || 'Thanh toán thất bại.');
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nghĩa vụ Đoàn phí của bạn"
        description="Tra cứu các khoản phí cần nộp và thực hiện thanh toán trực tuyến hoặc tiền mặt"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant={showAll ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll ? 'Chỉ xem chưa nộp' : 'Xem cả lịch sử đã nộp'}
            </Button>
            {isBCH && (
              <>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/payfee/confirm">
                    <ClipboardCheck className="h-4 w-4" />
                    Xác nhận tiền mặt
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/payfee/remind">
                    <BellRing className="h-4 w-4" />
                    Nhắc nợ đoàn viên
                  </Link>
                </Button>
              </>
            )}
          </div>
        }
      />

      {loading ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Đang tải danh sách nghĩa vụ phí...
          </CardContent>
        </Card>
      ) : obligations.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {obligations.map((o) => {
            const isPaid = o.status === 'Đã nộp';
            const isOverdue = !isPaid && o.dueDate && new Date(o.dueDate) < new Date();
            const latestPayment = o.payments?.[0];
            const isCashPending = !isPaid && latestPayment?.status === 'Pending';
            const isPaying = payingId === o.id;

            return (
              <Card key={o.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Receipt className="h-4 w-4" />
                      </div>
                      <div>
                        <CardTitle>{o.policy?.policyName || 'Đoàn phí'}</CardTitle>
                        <CardDescription>Kỳ thu: {o.periodLabel}</CardDescription>
                      </div>
                    </div>
                    {isPaid ? (
                      <Badge variant="success">Đã nộp</Badge>
                    ) : isCashPending ? (
                      <Badge variant="warning">
                        <Clock className="h-3 w-3" />
                        Chờ BCH xác nhận
                      </Badge>
                    ) : isOverdue ? (
                      <Badge variant="destructive">Quá hạn</Badge>
                    ) : (
                      <Badge variant="info">Chưa nộp</Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="rounded-lg bg-muted/40 border border-border p-3.5 space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mã tham chiếu</span>
                      <span className="font-mono text-xs font-medium">{o.referenceCode || '---'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Hạn nộp</span>
                      <span className={isOverdue ? 'font-semibold text-destructive' : 'font-medium'}>
                        {formatDate(o.dueDate)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1.5 border-t border-border">
                      <span className="font-medium text-foreground">Số tiền</span>
                      <span className="text-base font-bold text-emerald-600">
                        {formatCurrency(o.amount)}
                      </span>
                    </div>
                  </div>

                  {!isPaid && !isCashPending && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Button
                        disabled={isPaying}
                        onClick={() => setConfirmPay({ isOpen: true, obligation: o, method: 'VNPAY' })}
                      >
                        <CreditCard className="h-4 w-4" />
                        {isPaying ? 'Đang xử lý...' : 'Thanh toán VNPay'}
                      </Button>
                      <Button
                        variant="outline"
                        disabled={isPaying}
                        onClick={() => setConfirmPay({ isOpen: true, obligation: o, method: 'Cash' })}
                      >
                        <Banknote className="h-4 w-4" />
                        {isPaying ? 'Đang xử lý...' : 'Nộp tiền mặt'}
                      </Button>
                    </div>
                  )}

                  {isCashPending && (
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                      Bạn đã gửi yêu cầu nộp tiền mặt (Mã GD: <strong>{latestPayment.transactionCode}</strong>). Vui lòng nộp trực tiếp cho BCH để hoàn tất.
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 flex flex-col items-center text-center space-y-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold">Tuyệt vời!</h3>
            <p className="text-sm text-muted-foreground">
              Bạn đã hoàn thành tất cả nghĩa vụ đoàn phí hiện có.
            </p>
          </CardContent>
        </Card>
      )}
      <ConfirmModal
        isOpen={confirmPay.isOpen}
        toggle={() => setConfirmPay({ isOpen: false, obligation: null, method: '' })}
        title={confirmPay.method === 'VNPAY' ? 'Xác nhận thanh toán VNPay' : 'Xác nhận nộp tiền mặt'}
        message={
          confirmPay.obligation
            ? confirmPay.method === 'VNPAY'
              ? `Bạn sẽ được chuyển sang cổng thanh toán VNPay để nộp ${formatCurrency(confirmPay.obligation.amount)} cho kỳ ${confirmPay.obligation.periodLabel}. Tiếp tục?`
              : `Gửi yêu cầu nộp tiền mặt ${formatCurrency(confirmPay.obligation.amount)} cho kỳ ${confirmPay.obligation.periodLabel}? BCH Chi đoàn sẽ xác nhận sau khi nhận tiền.`
            : ''
        }
        onConfirm={handlePay}
        confirmText={confirmPay.method === 'VNPAY' ? 'Chuyển sang VNPay' : 'Gửi yêu cầu nộp'}
        cancelText="Hủy bỏ"
        variant="info"
      />
    </div>
  );
};

export default PayFee;
