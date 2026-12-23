import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Play, CheckCircle2, AlertTriangle } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { useToast } from '../../components/Common/ToastNotification';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { PageHeader } from '@/components/ui/page-header';

const GenerateFeeObligation = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.isAdmin === 1;
  const { toast } = useToast();

  const [policies, setPolicies] = useState([]);
  const [policyId, setPolicyId] = useState('');
  const [periodLabel, setPeriodLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingPolicies, setLoadingPolicies] = useState(true);
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    if (!isAdmin) return;
    const fetchPolicies = async () => {
      try {
        const res = await api.get('/fee-policies');
        if (res.success) setPolicies(res.data);
      } catch {
        toast.error('Không thể tải danh sách chính sách.');
      } finally {
        setLoadingPolicies(false);
      }
    };
    fetchPolicies();
  }, [isAdmin, toast]);

  if (!isAdmin) {
    return <p className="text-sm text-destructive">Bạn không có quyền truy cập chức năng này.</p>;
  }

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!policyId || !periodLabel.trim()) {
      toast.warning('Vui lòng chọn chính sách và nhập nhãn kỳ thu phí.');
      return;
    }
    setLoading(true);
    setLastResult(null);
    try {
      const res = await api.post('/fee-obligations/generate', {
        policyId: parseInt(policyId),
        periodLabel: periodLabel.trim(),
      });
      if (res.success) {
        const { success, failed } = res.data;
        setLastResult({ success, failed });
        if (failed === 0) {
          toast.success(`Sinh phí thành công! ${success} nghĩa vụ đã được tạo.`);
        } else {
          toast.warning(`Hoàn thành: ${success} thành công, ${failed} bỏ qua/thất bại.`);
        }
      }
    } catch (err) {
      toast.error(err.message || 'Sinh nghĩa vụ phí thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sinh nghĩa vụ Đoàn phí"
        description="Khởi tạo đợt thu phí đồng loạt cho toàn bộ đoàn viên theo chính sách đã thiết lập"
        actions={
          <Button variant="outline" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4" />
              Bảng điều khiển
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Tham số phát lệnh thu phí</CardTitle>
          <CardDescription>Hệ thống sẽ tự động bỏ qua các đoàn viên đã có nghĩa vụ trong cùng kỳ này</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="space-y-2">
              <Label>Chọn chính sách đoàn phí <span className="text-destructive">*</span></Label>
              <Select
                disabled={loadingPolicies}
                value={policyId ? String(policyId) : undefined}
                onValueChange={(val) => setPolicyId(val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={loadingPolicies ? 'Đang tải...' : '-- Chọn chính sách --'} />
                </SelectTrigger>
                <SelectContent>
                  {policies.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      [{p.status}] {p.policyName} — {p.cycle} — {formatCurrency(p.standardAmount)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Nhãn kỳ thu phí <span className="text-destructive">*</span></Label>
              <Input
                placeholder="VD: HK1/2025, Thang09/2025..."
                required
                value={periodLabel}
                onChange={(e) => setPeriodLabel(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Nhãn dùng để phân biệt các kỳ thu và tạo mã tham chiếu tự động cho từng đoàn viên.
              </p>
            </div>

            {lastResult && (
              <Alert variant={lastResult.failed === 0 ? 'success' : 'warning'}>
                {lastResult.failed === 0 ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                <div>
                  <AlertTitle>
                    Kết quả: {lastResult.success} thành công • {lastResult.failed} bỏ qua / thất bại
                  </AlertTitle>
                  {lastResult.failed > 0 && (
                    <AlertDescription>
                      Một số đoàn viên đã tồn tại nghĩa vụ cho chính sách và kỳ thu này nên đã được bỏ qua.
                    </AlertDescription>
                  )}
                </div>
              </Alert>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <Button type="button" variant="outline" className="w-full sm:w-auto" asChild>
                <Link to="/">Hủy</Link>
              </Button>
              <Button type="submit" className="w-full sm:w-auto" disabled={loading}>
                <Play className="h-4 w-4" />
                {loading ? 'Đang xử lý...' : 'Chạy tiến trình sinh phí'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default GenerateFeeObligation;
