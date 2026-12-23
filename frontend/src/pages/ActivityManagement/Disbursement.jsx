import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Receipt } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import { formatCurrency } from '../../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/ui/page-header';

const Disbursement = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activities, setActivities] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [voucherCode] = useState(() => `PC-${Date.now()}`);
  const [formData, setFormData] = useState({
    activityId: '',
    amount: '',
    description: '',
  });

  useEffect(() => {
    const fetchApproved = async () => {
      try {
        const res = await api.get('/activities');
        if (res.success) {
          setActivities((res.data || []).filter((a) => a.status === 'approved'));
        }
      } catch {
        toast.error('Lỗi khi tải danh sách hoạt động.');
      }
    };
    fetchApproved();
  }, [toast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'activityId') {
      const selected = activities.find((a) => String(a.id) === value);
      setFormData((prev) => ({
        ...prev,
        activityId: value,
        amount: selected ? String(selected.approvedBudget || selected.estimatedBudget) : '',
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.activityId || !formData.amount) {
      toast.warning('Vui lòng điền đủ thông tin giải ngân.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/fee-cashbooks/expense', {
        activityId: formData.activityId,
        amount: formData.amount,
        description: formData.description || `Phiếu chi ${voucherCode}`,
      });
      if (res.success) {
        toast.success('Đã lập phiếu chi xuất quỹ thành công!');
        navigate('/activitymanagement');
      }
    } catch (err) {
      toast.error(err.message || 'Lỗi lập phiếu chi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lập Phiếu chi (Giải ngân)"
        description="Khấu trừ sổ quỹ và xuất phiếu chi cho các hoạt động đã được phê duyệt"
        actions={
          <Button variant="outline" asChild>
            <Link to="/activitymanagement">
              <ArrowLeft className="h-4 w-4" />
              Quay về
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Thông tin phiếu chi</CardTitle>
          <CardDescription>Hoạt động sau khi giải ngân sẽ chuyển sang trạng thái Đã giải ngân</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Chọn hoạt động đã duyệt <span className="text-destructive">*</span></Label>
              <Select
                value={formData.activityId ? String(formData.activityId) : undefined}
                onValueChange={(val) => {
                  const selected = activities.find((a) => String(a.id) === val);
                  setFormData((prev) => ({
                    ...prev,
                    activityId: val,
                    amount: selected ? String(selected.approvedBudget || selected.estimatedBudget) : '',
                  }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="-- Chọn danh mục hoạt động --" />
                </SelectTrigger>
                <SelectContent>
                  {activities.map((a) => (
                    <SelectItem key={a.id} value={String(a.id)}>
                      {a.title} ({formatCurrency(a.approvedBudget || a.estimatedBudget)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Số tiền thực chi (VNĐ) <span className="text-destructive">*</span></Label>
              <Input type="number" min="1000" name="amount" value={formData.amount} onChange={handleChange} required />
            </div>

            <div className="space-y-2">
              <Label>Ghi chú chi</Label>
              <Textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                placeholder="Nhập nội dung chi tiết..."
              />
            </div>

            <div className="space-y-2">
              <Label>Mã tra cứu phiếu chi</Label>
              <Input value={voucherCode} disabled className="font-mono" />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <Button type="button" variant="outline" className="w-full sm:w-auto" asChild>
                <Link to="/activitymanagement">Quay về</Link>
              </Button>
              <Button type="submit" variant="success" className="w-full sm:w-auto" disabled={submitting}>
                <Receipt className="h-4 w-4" />
                {submitting ? 'Đang xuất...' : 'Xuất phiếu chi'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Disbursement;
