import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import { formatCurrency } from '../../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/ui/page-header';

const AllocateTransfer = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuthStore();

  const [units, setUnits] = useState([]);
  const [periodLabel, setPeriodLabel] = useState(`HK1/${new Date().getFullYear()}`);
  const [totalAmount, setTotalAmount] = useState('');
  const [ratioChiDoan, setRatioChiDoan] = useState(60);
  const [ratioKhoa, setRatioKhoa] = useState(30);
  const [ratioTruong, setRatioTruong] = useState(10);
  const [transferUnitId, setTransferUnitId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [resUnits, resCashbooks] = await Promise.all([
          api.get('/units/brands'),
          api.get('/fee-cashbooks'),
        ]);
        if (resUnits.success) {
          setUnits(resUnits.data);
          const myUnit = resUnits.data.find((u) => u.id === user?.unitId);
          if (myUnit?.parentUnitId) {
            setTransferUnitId(String(myUnit.parentUnitId));
          }
        }
        if (resCashbooks.success) {
          const totalIncome = (resCashbooks.data || [])
            .filter((t) => t.transactionType === 'income')
            .reduce((acc, t) => acc + Number(t.amount || 0), 0);
          if (totalIncome > 0) setTotalAmount(String(totalIncome));
        }
      } catch {
        // Silent fallback
      }
    };
    loadInitial();
  }, [user]);

  const numericTotal = Number(totalAmount) || 0;
  const amountChiDoan = (numericTotal * Number(ratioChiDoan)) / 100;
  const amountKhoa = (numericTotal * Number(ratioKhoa)) / 100;
  const amountTruong = (numericTotal * Number(ratioTruong)) / 100;
  const transferAmount = numericTotal - amountChiDoan;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(ratioChiDoan) + Number(ratioKhoa) + Number(ratioTruong) !== 100) {
      toast.warning('Tổng 3 tỷ lệ phân bổ phải bằng 100%.');
      return;
    }
    if (numericTotal <= 0) {
      toast.warning('Tổng số tiền phân bổ phải lớn hơn 0.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/fee-distributions', {
        periodLabel: periodLabel.trim(),
        unitId: user?.unitId,
        totalAmount: numericTotal,
        ratioChiDoan: Number(ratioChiDoan),
        ratioKhoa: Number(ratioKhoa),
        ratioTruong: Number(ratioTruong),
        transferUnitId: transferUnitId ? parseInt(transferUnitId) : null,
        transferAmount,
      });
      if (res.success) {
        toast.success('Đã tạo báo cáo phân bổ & chuyển nộp thành công!');
        navigate('/feecashbooksummary');
      }
    } catch (err) {
      toast.error(err.message || 'Lỗi khi tạo báo cáo phân bổ.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Phân bổ & Chuyển nộp Đoàn phí"
        description="Tính toán tỷ lệ giữ lại của đơn vị và lập đề nghị chuyển nộp phần còn lại lên cấp trên"
        actions={
          <Button variant="outline" asChild>
            <Link to="/feecashbooksummary">
              <ArrowLeft className="h-4 w-4" />
              Quay lại sổ quỹ
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Lập bảng phân bổ kỳ phí</CardTitle>
          <CardDescription>Số tiền chuyển nộp cấp trên sẽ chờ đơn vị nhận xác nhận</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tổng thu thực tế:</span>
              <strong className="text-foreground">{formatCurrency(numericTotal)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Giữ lại Chi đoàn ({ratioChiDoan}%):</span>
              <strong className="text-emerald-600">{formatCurrency(amountChiDoan)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Phân bổ cấp Khoa ({ratioKhoa}%):</span>
              <strong className="text-sky-600">{formatCurrency(amountKhoa)}</strong>
            </div>
            <div className="flex justify-between pb-2 border-b border-dashed border-border">
              <span className="text-muted-foreground">Phân bổ cấp Trường ({ratioTruong}%):</span>
              <strong className="text-violet-600">{formatCurrency(amountTruong)}</strong>
            </div>
            <div className="flex justify-between pt-1 text-base">
              <span className="font-semibold">Số tiền trích nộp lên cấp trên:</span>
              <strong className="text-destructive">{formatCurrency(transferAmount)}</strong>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Nhãn kỳ phí <span className="text-destructive">*</span></Label>
                <Input value={periodLabel} onChange={(e) => setPeriodLabel(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Tổng số tiền thu (VNĐ) <span className="text-destructive">*</span></Label>
                <Input
                  type="number"
                  min="1000"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  placeholder="Nhập tổng tiền thu..."
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Tỷ lệ Chi đoàn (%)</Label>
                <Input type="number" min="0" max="100" value={ratioChiDoan} onChange={(e) => setRatioChiDoan(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Tỷ lệ Khoa (%)</Label>
                <Input type="number" min="0" max="100" value={ratioKhoa} onChange={(e) => setRatioKhoa(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Tỷ lệ Trường (%)</Label>
                <Input type="number" min="0" max="100" value={ratioTruong} onChange={(e) => setRatioTruong(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Đơn vị cấp trên tiếp nhận <span className="text-destructive">*</span></Label>
              <Select
                value={transferUnitId ? String(transferUnitId) : undefined}
                onValueChange={(val) => setTransferUnitId(val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="-- Chọn đơn vị nhận --" />
                </SelectTrigger>
                <SelectContent>
                  {units
                    .filter((u) => u.id !== user?.unitId)
                    .map((u) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        {u.unit?.title} ({u.brand?.title})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <Button type="button" variant="outline" className="w-full sm:w-auto" asChild>
                <Link to="/feecashbooksummary">Quay lại</Link>
              </Button>
              <Button type="submit" className="w-full sm:w-auto" disabled={submitting}>
                <Send className="h-4 w-4" />
                {submitting ? 'Đang gửi...' : 'Xác nhận chuyển nộp'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AllocateTransfer;
