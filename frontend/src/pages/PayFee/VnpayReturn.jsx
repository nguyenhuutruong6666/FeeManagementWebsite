import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, AlertTriangle, ArrowLeft, Receipt, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const VnpayReturn = () => {
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status') || 'failed';
  const txnRef = searchParams.get('txnRef') || '';
  const code = searchParams.get('code') || '';
  const amountParam = searchParams.get('amount') || '';
  const bankCode = searchParams.get('bankCode') || '';
  const transactionNo = searchParams.get('transactionNo') || '';
  const receiptCode = searchParams.get('receiptCode') || '';
  const message = searchParams.get('message') || '';

  const [paymentDetail, setPaymentDetail] = useState(null);

  useEffect(() => {
    if (!txnRef) return;
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/fee-payments/by-code/${txnRef}`);
        if (res.success) setPaymentDetail(res.data);
      } catch {
        // Fallback to URL query parameters
      }
    };
    fetchDetail();
  }, [txnRef]);

  const isSuccess = status === 'success';
  const isCanceled = status === 'canceled';

  const displayAmount = paymentDetail?.amount ?? amountParam;
  const displayReceipt = paymentDetail?.receipt?.receiptCode || receiptCode;

  return (
    <div className="max-w-xl mx-auto py-4 sm:py-8">
      <Card className="shadow-md">
        <CardHeader className="text-center items-center space-y-3 pb-4">
          {isSuccess ? (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
          ) : isCanceled ? (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <AlertTriangle className="h-9 w-9" />
            </div>
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
              <XCircle className="h-9 w-9" />
            </div>
          )}

          <div className="space-y-1">
            <CardTitle className="text-xl">
              {isSuccess
                ? 'Thanh toán VNPay thành công!'
                : isCanceled
                ? 'Giao dịch đã bị hủy'
                : 'Thanh toán VNPay thất bại'}
            </CardTitle>
            <CardDescription>{message || 'Kết quả giao dịch từ cổng thanh toán VNPay'}</CardDescription>
          </div>

          <Badge variant={isSuccess ? 'success' : isCanceled ? 'warning' : 'destructive'}>
            {isSuccess ? 'Hoàn tất' : isCanceled ? 'Đã hủy' : `Mã lỗi: ${code || '99'}`}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-4">
          <Separator />

          <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2.5 text-sm">
            {displayAmount && (
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-border">
                <span className="text-muted-foreground">Số tiền thanh toán</span>
                <span className="text-lg font-bold text-emerald-600">
                  {formatCurrency(Number(displayAmount))}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Mã giao dịch hệ thống</span>
              <span className="font-mono text-xs font-semibold text-foreground">{txnRef || '---'}</span>
            </div>

            {displayReceipt && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Mã biên lai điện tử</span>
                <span className="font-mono text-xs font-semibold text-primary flex items-center gap-1">
                  <Receipt className="h-3.5 w-3.5" />
                  {displayReceipt}
                </span>
              </div>
            )}

            {paymentDetail?.obligation && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Khoản phí</span>
                <span className="font-medium text-right">
                  {paymentDetail.obligation.policy?.policyName || 'Đoàn phí'} ({paymentDetail.obligation.periodLabel})
                </span>
              </div>
            )}

            {bankCode && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Ngân hàng</span>
                <Badge variant="outline">{bankCode}</Badge>
              </div>
            )}

            {transactionNo && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Mã giao dịch VNPay</span>
                <span className="font-mono text-xs">{transactionNo}</span>
              </div>
            )}

            {paymentDetail?.paymentDate && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Thời gian ghi nhận</span>
                <span className="font-medium">{formatDate(paymentDetail.paymentDate)}</span>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row gap-2 justify-end">
          {!isSuccess && (
            <Button variant="outline" className="w-full sm:w-auto" asChild>
              <Link to="/payfee">
                <RefreshCw className="h-4 w-4" />
                Thử thanh toán lại
              </Link>
            </Button>
          )}
          <Button className="w-full sm:w-auto" asChild>
            <Link to="/payfee">
              <ArrowLeft className="h-4 w-4" />
              Quay về trang Nộp đoàn phí
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default VnpayReturn;
