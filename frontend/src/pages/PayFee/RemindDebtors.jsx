import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, Send } from 'lucide-react';
import api from '../../services/api';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { useToast } from '../../components/Common/ToastNotification';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/ui/page-header';

const RemindDebtors = () => {
  const { toast } = useToast();
  const [obligations, setObligations] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchUnpaid = useCallback(async () => {
    try {
      setLoadingList(true);
      const res = await api.get('/fee-obligations/unpaid');
      if (res.success) setObligations(res.data);
    } catch {
      toast.error('Lỗi khi tải danh sách nợ phí.');
    } finally {
      setLoadingList(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchUnpaid();
  }, [fetchUnpaid]);

  const handleRemind = async (ids) => {
    if (!ids || ids.length === 0) return;
    setSending(true);
    try {
      const res = await api.post('/fee-obligations/remind', { obligationIds: ids });
      if (res.success) {
        toast.success(res.message || 'Đã gửi email nhắc nhở thành công!');
      }
    } catch (err) {
      toast.error(err.message || 'Lỗi khi gửi email nhắc nợ.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nhắc nợ Đoàn viên chưa nộp"
        description={`Danh sách các cá nhân chưa hoàn thành nghĩa vụ đoàn phí (${obligations.length} khoản nợ)`}
        actions={
          <>
            <Button
              variant="warning"
              onClick={() => handleRemind(obligations.map((o) => o.id))}
              disabled={sending || obligations.length === 0}
            >
              <Mail className="h-4 w-4" />
              {sending ? 'Đang gửi email...' : 'Nhắc tất cả'}
            </Button>
            <Button variant="outline" asChild>
              <Link to="/payfee">
                <ArrowLeft className="h-4 w-4" />
                Quay về
              </Link>
            </Button>
          </>
        }
      />

      <Card>
        <CardContent className="p-0">
          {/* Mobile Card List */}
          <div className="divide-y divide-border md:hidden">
            {loadingList ? (
              <div className="py-10 text-center text-sm text-muted-foreground">Đang tải dữ liệu...</div>
            ) : obligations.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Không có đoàn viên nào đang nợ phí.
              </div>
            ) : (
              obligations.map((obl) => (
                <div key={obl.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-foreground truncate">{obl.user?.fullName}</div>
                      <div className="text-xs text-muted-foreground truncate">{obl.user?.email}</div>
                    </div>
                    <Badge variant="outline" className="shrink-0">
                      {obl.periodLabel}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs bg-muted/40 rounded-lg p-2.5">
                    <div>
                      <span className="block text-[11px] text-muted-foreground">Số tiền nợ</span>
                      <span className="font-semibold text-destructive">{formatCurrency(obl.amount)}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-muted-foreground">Hạn nộp</span>
                      <span className="font-medium text-amber-700">{formatDate(obl.dueDate)}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="block text-[11px] text-muted-foreground">Đơn vị</span>
                      <span className="font-medium">{obl.user?.unitBrand?.unit?.title || '---'}</span>
                    </div>
                  </div>
                  <Button size="sm" className="w-full" onClick={() => handleRemind([obl.id])} disabled={sending}>
                    <Send className="h-3.5 w-3.5" />
                    Gửi email nhắc nợ
                  </Button>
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
                  <TableHead>Kỳ phí nợ</TableHead>
                  <TableHead>Số tiền</TableHead>
                  <TableHead>Hạn nộp</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingList ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      Đang tải dữ liệu...
                    </TableCell>
                  </TableRow>
                ) : obligations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      Không có đoàn viên nào đang nợ phí.
                    </TableCell>
                  </TableRow>
                ) : (
                  obligations.map((obl, idx) => (
                    <TableRow key={obl.id}>
                      <TableCell className="text-center text-muted-foreground font-medium">
                        {idx + 1}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-foreground">{obl.user?.fullName}</div>
                        <div className="text-xs text-muted-foreground">{obl.user?.email}</div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {obl.user?.unitBrand?.unit?.title || '---'}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge variant="outline">{obl.periodLabel}</Badge>
                      </TableCell>
                      <TableCell className="font-semibold text-destructive whitespace-nowrap">
                        {formatCurrency(obl.amount)}
                      </TableCell>
                      <TableCell className="text-amber-700 font-medium whitespace-nowrap">
                        {formatDate(obl.dueDate)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <Button size="sm" onClick={() => handleRemind([obl.id])} disabled={sending}>
                          <Send className="h-3.5 w-3.5" />
                          Nhắc riêng
                        </Button>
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

export default RemindDebtors;
