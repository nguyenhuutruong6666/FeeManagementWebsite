import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { policyService } from '../../services/policyService';
import { useToast } from '../../components/Common/ToastNotification';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/ui/page-header';

const AddPolicy = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    policyName: '',
    cycle: 'Tháng',
    dueDate: '',
    standardAmount: '24000',
    rulesJson: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    let parsedRules = null;
    if (formData.rulesJson.trim()) {
      try {
        parsedRules = JSON.parse(formData.rulesJson);
      } catch {
        toast.error('Cú pháp JSON quy tắc giảm trừ không hợp lệ.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await policyService.create({
        policyName: formData.policyName,
        cycle: formData.cycle,
        dueDate: formData.dueDate,
        standardAmount: parseFloat(formData.standardAmount),
        rulesJson: parsedRules,
      });
      if (res.success) {
        toast.success('Tạo chính sách thành công!');
        navigate('/policysettings');
      }
    } catch (error) {
      toast.error(error.message || 'Lỗi khi tạo chính sách.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Thiết lập chính sách mới"
        description="Tạo quy định thu đoàn phí mới cho hệ thống"
        actions={
          <Button variant="outline" asChild>
            <Link to="/policysettings">
              <ArrowLeft className="h-4 w-4" />
              Quay lại
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Thông tin chính sách</CardTitle>
          <CardDescription>Chính sách mới sẽ được lưu ở trạng thái Bản nháp trước khi kích hoạt</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Tên chính sách <span className="text-destructive">*</span></Label>
              <Input
                required
                placeholder="VD: Đoàn phí năm học 2025-2026"
                value={formData.policyName}
                onChange={(e) => setFormData({ ...formData, policyName: e.target.value })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Chu kỳ nộp <span className="text-destructive">*</span></Label>
                <Select
                  value={formData.cycle}
                  onValueChange={(val) => setFormData({ ...formData, cycle: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn chu kỳ" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tháng">Hàng tháng</SelectItem>
                    <SelectItem value="Học kỳ">Theo học kỳ</SelectItem>
                    <SelectItem value="Năm">Hàng năm</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Mức thu chuẩn (VNĐ) <span className="text-destructive">*</span></Label>
                <Input
                  type="number"
                  min="1000"
                  required
                  value={formData.standardAmount}
                  onChange={(e) => setFormData({ ...formData, standardAmount: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Hạn nộp <span className="text-destructive">*</span></Label>
              <Input
                type="date"
                required
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Quy tắc giảm trừ theo chức vụ (JSON - Tùy chọn)</Label>
              <Textarea
                rows={4}
                placeholder={`{ "BCH Chi đoàn": 12000, "BCH Khoa": 0 }`}
                value={formData.rulesJson}
                onChange={(e) => setFormData({ ...formData, rulesJson: e.target.value })}
                className="font-mono text-xs"
              />
              <p className="text-xs text-muted-foreground">
                Khi sinh nghĩa vụ, hệ thống sẽ tự áp dụng mức phí riêng theo vai trò nếu được khai báo tại đây.
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <Button type="button" variant="outline" className="w-full sm:w-auto" asChild>
                <Link to="/policysettings">Hủy bỏ</Link>
              </Button>
              <Button type="submit" className="w-full sm:w-auto" disabled={submitting}>
                <Save className="h-4 w-4" />
                {submitting ? 'Đang lưu...' : 'Lưu chính sách'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddPolicy;
