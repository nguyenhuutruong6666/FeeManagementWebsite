import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Wallet, CheckCheck, ArrowLeftRight } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { formatDate, formatCurrency } from '../../utils/formatters';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/ui/page-header';

const FeeCashbookSummary = () => {
  const { user } = useAuthStore();
  const userRole = user?.roleName;
  const isAdmin = user?.isAdmin === 1;
  const unitName = user?.unitBrand?.unit?.title
    ? `${user.unitBrand.unit.title} (${user.unitBrand.brand?.title})`
    : 'Toàn hệ thống';

  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchCashbooks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/fee-cashbooks', { params: { year } });
      if (res.success) setTransactions(res.data || []);
    } catch {
      toast.error('Lỗi khi tải dữ liệu sổ quỹ.');
    } finally {
      setLoading(false);
    }
  }, [year, toast]);

  useEffect(() => {
    fetchCashbooks();
  }, [fetchCashbooks]);

  const totalIncome = transactions
    .filter((t) => t.transactionType === 'income')
    .reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

  const totalExpense = transactions
    .filter((t) => t.transactionType !== 'income')
    .reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

  const currentBalance = totalIncome - totalExpense;

  const years = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý Sổ quỹ Đoàn phí"
        description={`${unitName} • Cấp quản lý: ${userRole || 'Quản trị viên'}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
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
            <Button variant="outline" asChild>
              <Link to="/feecashbooksummary/approve">
                <CheckCheck className="h-4 w-4" />
                Phê duyệt khoản thu
              </Link>
            </Button>
            {(isAdmin || ['BCH Chi đoàn', 'BCH Khoa'].includes(userRole)) && (
              <Button asChild>
                <Link to="/feecashbooksummary/transfer">
                  <ArrowLeftRight className="h-4 w-4" />
                  Phân bổ & Chuyển nộp
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tổng thu năm {year}</CardTitle>
            <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">+{formatCurrency(totalIncome)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tổng chi năm {year}</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">-{formatCurrency(totalExpense)}</div>
          </CardContent>
        </Card>

        <Card className="border-primary/30 bg-primary/[0.03]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-primary">Số dư hiện tại</CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(currentBalance)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lịch sử Thu / Chi Sổ quỹ</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {/* Mobile Card List */}
          <div className="divide-y divide-border md:hidden">
            {loading ? (
              <div className="py-10 text-center text-sm text-muted-foreground">Đang tải dữ liệu sổ quỹ...</div>
            ) : transactions.length > 0 ? (
              transactions.map((t) => {
                const isIncome = t.transactionType === 'income';
                return (
                  <div key={t.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant={isIncome ? 'success' : 'destructive'}>
                            {isIncome ? 'Thu' : 'Chi'}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{formatDate(t.transactionDate)}</span>
                        </div>
                        <p className="font-medium text-sm text-foreground mt-1">{t.transactionCategory}</p>
                      </div>
                      <span
                        className={`font-bold text-sm shrink-0 ${
                          isIncome ? 'text-emerald-600' : 'text-destructive'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatCurrency(t.amount)}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground flex flex-col gap-0.5">
                      <span>Đơn vị: {t.unitBrand?.unit?.title || '---'}</span>
                      {t.description && <span>Ghi chú: {t.description}</span>}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Chưa có giao dịch nào trong sổ quỹ năm {year}.
              </div>
            )}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center">STT</TableHead>
                  <TableHead>Ngày giao dịch</TableHead>
                  <TableHead>Loại</TableHead>
                  <TableHead>Hạng mục</TableHead>
                  <TableHead>Đơn vị</TableHead>
                  <TableHead className="text-right">Số tiền</TableHead>
                  <TableHead>Ghi chú</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      Đang tải dữ liệu sổ quỹ...
                    </TableCell>
                  </TableRow>
                ) : transactions.length > 0 ? (
                  transactions.map((t, idx) => {
                    const isIncome = t.transactionType === 'income';
                    return (
                      <TableRow key={t.id}>
                        <TableCell className="text-center text-muted-foreground font-medium">
                          {idx + 1}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">{formatDate(t.transactionDate)}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          <Badge variant={isIncome ? 'success' : 'destructive'}>
                            {isIncome ? 'Thu' : 'Chi'}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium text-foreground">{t.transactionCategory}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {t.unitBrand?.unit?.title || '---'}
                        </TableCell>
                        <TableCell
                          className={`text-right font-semibold whitespace-nowrap ${
                            isIncome ? 'text-emerald-600' : 'text-destructive'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatCurrency(t.amount)}
                        </TableCell>
                        <TableCell className="text-muted-foreground max-w-xs truncate">
                          {t.description || '—'}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      Chưa có giao dịch nào trong sổ quỹ năm {year}.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FeeCashbookSummary;
