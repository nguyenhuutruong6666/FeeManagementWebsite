import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/page-header';

const ActivityProposal = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuthStore();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    estimatedBudget: '',
    expectedDate: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/activities', {
        ...formData,
        unitId: user?.unitId,
      });
      if (res.success) {
        toast.success('Gửi đề xuất hoạt động thành công! Đang chờ duyệt.');
        navigate('/activitymanagement');
      }
    } catch (err) {
      toast.error(err.message || 'Lỗi khi gửi đề xuất.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Đề xuất Hoạt động mới"
        description="Khởi tạo hồ sơ sự kiện và dự trù kinh phí trình lên cấp trên xét duyệt"
        actions={
          <Button variant="outline" asChild>
            <Link to="/activitymanagement">
              <ArrowLeft className="h-4 w-4" />
              Quay lại
            </Link>
          </Button>
        }
      />

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Nội dung đề xuất</CardTitle>
          <CardDescription>Điền đầy đủ thông tin chương trình và kinh phí dự kiến</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Tên hoạt động <span className="text-destructive">*</span></Label>
              <Input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="VD: Chiến dịch Mùa hè xanh 2025..."
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Mô tả kế hoạch <span className="text-destructive">*</span></Label>
              <Textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                required
                rows={4}
                placeholder="Mục đích, quy mô, đối tượng tham gia, các hạng mục chi..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Ngày dự kiến tổ chức <span className="text-destructive">*</span></Label>
                <Input
                  type="date"
                  name="expectedDate"
                  value={formData.expectedDate}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Kinh phí dự kiến (VNĐ) <span className="text-destructive">*</span></Label>
                <Input
                  type="number"
                  min="0"
                  name="estimatedBudget"
                  value={formData.estimatedBudget}
                  onChange={handleChange}
                  placeholder="VD: 1500000"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <Button type="button" variant="outline" className="w-full sm:w-auto" asChild>
                <Link to="/activitymanagement">Hủy bỏ</Link>
              </Button>
              <Button type="submit" className="w-full sm:w-auto" disabled={submitting}>
                <Send className="h-4 w-4" />
                {submitting ? 'Đang gửi...' : 'Trình duyệt đề xuất'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityProposal;
