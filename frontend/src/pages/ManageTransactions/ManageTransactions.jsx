import { useState, useEffect, useCallback } from 'react';
import { Search, RotateCcw, Check, X } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { useToast } from '../../components/Common/ToastNotification';
import Pagination from '../../components/Common/Pagination';
import api from '../../services/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/ui/page-header';

const ManageTransactions = () => {
  const { user } = useAuthStore();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const { toast } = useToast();
  const canConfirm =
    user?.isAdmin === 1 || ['BCH Trường', 'BCH Khoa', 'BCH Chi đoàn'].includes(user?.roleName);

  const fetchTransactions = useCallback(
    async (overrideParams) => {
      try {
        setLoading(true);
        const s = overrideParams?.search !== undefined ? overrideParams.search : search;
        const st = overrideParams?.status !== undefined ? overrideParams.status : filterStatus;
        const params = {};
        if (st) params.status = st;
        if (s.trim()) params.search = s.trim();

        const res = await api.get('/fee-payments', { params });
        if (res.success) {
          setTransactions(res.data);
          setCurrentPage(1);
        }
      } catch (err) {
        toast.error(err.message || 'Không thể tải danh sách giao dịch.');
      } finally {
        setLoading(false);
      }
    },
    [search, filterStatus, toast]
  );

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleConfirm = async (paymentId) => {
    try {
      const res = await api.post('/fee-payments/confirm-cash', { paymentId });
      if (res.success) {
        toast.success(`Đã xác nhận giao dịch #${paymentId} thành công!`);
        fetchTransactions();
      }
    } catch (err) {
      toast.error(err.message || 'Xác nhận thất bại.');
    }
  };

  const handleReject = async (paymentId) => {
    try {
      const res = await api.post('/fee-payments/reject-cash', { paymentId });
      if (res.success) {
        toast.success(`Đã từ chối giao dịch #${paymentId}.`);
        fetchTransactions();
      }
    } catch (err) {
      toast.error(err.message || 'Từ chối thất bại.');
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      Success: { label: 'Thành công', variant: 'success' },
      Pending: { label: 'Chờ xác nhận', variant: 'warning' },
      Failed: { label: 'Thất bại', variant: 'destructive' },
      VNPAY_Pending: { label: 'Chờ VNPay', variant: 'info' },
      Canceled: { label: 'Đã hủy', variant: 'secondary' },
    };
    const cfg = map[status] || { label: status, variant: 'outline' };
    return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
  };

  const currentTransactions = transactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý Giao dịch"
        description={`Theo dõi và đối soát toàn bộ giao dịch nộp đoàn phí (${transactions.length} giao dịch)`}
      />

      <Card>
        <div className="p-4 border-b border-border">
          <form
            className="flex flex-col sm:flex-row gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              fetchTransactions();
            }}
          >
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã giao dịch hoặc tên người nộp..."
              />
            </div>

            <div className="w-full sm:w-48">
              <Select
                value={filterStatus || '__all__'}
                onValueChange={(val) => setFilterStatus(val === '__all__' ? '' : val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Tất cả trạng thái</SelectItem>
                  <SelectItem value="Pending">Chờ xác nhận</SelectItem>
                  <SelectItem value="Success">Thành công</SelectItem>
                  <SelectItem value="VNPAY_Pending">Chờ VNPay</SelectItem>
                  <SelectItem value="Failed">Thất bại</SelectItem>
                  <SelectItem value="Canceled">Đã hủy</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button type="submit">Tìm kiếm</Button>
              {(search || filterStatus) && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSearch('');
                    setFilterStatus('');
                    fetchTransactions({ search: '', status: '' });
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  Đặt lại
                </Button>
              )}
            </div>
          </form>
        </div>

        <CardContent className="p-0">
          {/* Mobile Card List */}
          <div className="divide-y divide-border md:hidden">
            {loading ? (
              <div className="py-10 text-center text-sm text-muted-foreground">Đang tải dữ liệu...</div>
            ) : currentTransactions.length > 0 ? (
              currentTransactions.map((t) => (
                <div key={t.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {t.transactionCode || `#${t.id}`}
                      </span>
                      <div className="font-semibold text-sm text-foreground truncate">
                        {t.payer?.fullName || '---'}
                      </div>
                    </div>
                    {getStatusBadge(t.status)}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-muted/40 rounded-lg p-2.5">
                    <div>
                      <span className="block text-[11px] text-muted-foreground">Số tiền</span>
                      <span className="font-semibold text-emerald-600">{formatCurrency(t.amount)}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-muted-foreground">Hình thức</span>
                      <span className="font-medium">{t.paymentMethod || '---'}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-muted-foreground">Kỳ phí</span>
                      <span className="font-medium truncate block">
                        {t.obligation?.policy?.policyName || t.obligation?.periodLabel || '---'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-muted-foreground">Ngày nộp</span>
                      <span className="font-medium">{t.paymentDate ? formatDate(t.paymentDate) : '---'}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="block text-[11px] text-muted-foreground">Đơn vị</span>
                      <span className="font-medium">
                        {t.payer?.unitBrand
                          ? `${t.payer.unitBrand.unit?.title} (${t.payer.unitBrand.brand?.title})`
                          : '---'}
                      </span>
                    </div>
                  </div>

                  {canConfirm && t.status === 'Pending' && t.paymentMethod === 'Cash' && (
                    <div className="flex gap-2">
                      <Button variant="success" size="sm" className="flex-1" onClick={() => handleConfirm(t.id)}>
                        <Check className="h-3.5 w-3.5" />
                        Duyệt
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-destructive hover:text-destructive hover:bg-red-50"
                        onClick={() => handleReject(t.id)}
                      >
                        <X className="h-3.5 w-3.5" />
                        Từ chối
                      </Button>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-sm text-muted-foreground">Không có giao dịch nào.</div>
            )}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center">STT</TableHead>
                  <TableHead>Mã GD</TableHead>
                  <TableHead>Người nộp</TableHead>
                  <TableHead>Đơn vị</TableHead>
                  <TableHead>Kỳ phí</TableHead>
                  <TableHead>Số tiền</TableHead>
                  <TableHead>Hình thức</TableHead>
                  <TableHead>Ngày nộp</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  {canConfirm && <TableHead className="text-right">Thao tác</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={canConfirm ? 10 : 9} className="text-center py-10 text-muted-foreground">
                      Đang tải dữ liệu...
                    </TableCell>
                  </TableRow>
                ) : currentTransactions.length > 0 ? (
                  currentTransactions.map((t, idx) => (
                    <TableRow key={t.id}>
                      <TableCell className="text-center text-muted-foreground font-medium">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <span className="font-mono text-xs font-semibold text-primary">
                          {t.transactionCode || `#${t.id}`}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium whitespace-nowrap">{t.payer?.fullName || '---'}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {t.payer?.unitBrand
                          ? `${t.payer.unitBrand.unit?.title} (${t.payer.unitBrand.brand?.title})`
                          : '---'}
                      </TableCell>
                      <TableCell>{t.obligation?.policy?.policyName || t.obligation?.periodLabel || '---'}</TableCell>
                      <TableCell className="font-semibold text-emerald-600 whitespace-nowrap">
                        {formatCurrency(t.amount)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge variant="outline">{t.paymentMethod || '---'}</Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {t.paymentDate ? formatDate(t.paymentDate) : '---'}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{getStatusBadge(t.status)}</TableCell>
                      {canConfirm && (
                        <TableCell className="text-right whitespace-nowrap">
                          {t.status === 'Pending' && t.paymentMethod === 'Cash' ? (
                            <div className="inline-flex items-center gap-1">
                              <Button variant="success" size="sm" onClick={() => handleConfirm(t.id)}>
                                <Check className="h-3.5 w-3.5" />
                                Duyệt
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-destructive hover:text-destructive hover:bg-red-50"
                                onClick={() => handleReject(t.id)}
                              >
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={canConfirm ? 10 : 9} className="text-center py-10 text-muted-foreground">
                      Không có giao dịch nào.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {!loading && transactions.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={transactions.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ManageTransactions;
