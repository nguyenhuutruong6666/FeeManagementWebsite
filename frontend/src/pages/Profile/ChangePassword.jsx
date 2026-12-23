import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, ArrowLeft, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import ConfirmModal from '../../components/Common/ConfirmModal';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/page-header';

const ChangePassword = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePreSubmit = (e) => {
    e.preventDefault();
    if (!formData.currentPassword) {
      toast.warning('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    if (formData.newPassword.length < 6) {
      toast.warning('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    if (formData.newPassword !== formData.confirmPassword) {
      toast.warning('Mật khẩu xác nhận không khớp.');
      return;
    }
    setIsConfirmOpen(true);
  };

  const handleSubmit = async () => {
    setIsConfirmOpen(false);
    setLoading(true);
    try {
      const res = await api.post('/auth/change-password', formData);
      if (res.success) {
        toast.success(res.message || 'Đổi mật khẩu thành công!');
        setTimeout(() => navigate('/profile'), 1200);
      }
    } catch (error) {
      toast.error(error.message || 'Đổi mật khẩu thất bại. Kiểm tra lại mật khẩu hiện tại.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      name: 'currentPassword',
      label: 'Mật khẩu hiện tại',
      placeholder: 'Nhập mật khẩu hiện tại',
      show: showCurrent,
      toggle: () => setShowCurrent((p) => !p),
    },
    {
      name: 'newPassword',
      label: 'Mật khẩu mới',
      placeholder: 'Ít nhất 6 ký tự',
      show: showNew,
      toggle: () => setShowNew((p) => !p),
    },
    {
      name: 'confirmPassword',
      label: 'Xác nhận mật khẩu mới',
      placeholder: 'Nhập lại mật khẩu mới',
      show: showConfirm,
      toggle: () => setShowConfirm((p) => !p),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Đổi mật khẩu"
        description="Cập nhật mật khẩu định kỳ để bảo vệ tài khoản của bạn"
        actions={
          <Button variant="outline" asChild>
            <Link to="/profile">
              <ArrowLeft className="h-4 w-4" />
              Quay lại hồ sơ
            </Link>
          </Button>
        }
      />

      <Card className="max-w-lg mx-auto">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Bảo mật tài khoản</CardTitle>
              <CardDescription>Mật khẩu mới phải có tối thiểu 6 ký tự</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePreSubmit} className="space-y-4">
            {fields.map((field) => (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={field.name}>{field.label}</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id={field.name}
                    type={field.show ? 'text' : 'password'}
                    name={field.name}
                    placeholder={field.placeholder}
                    className="pl-9 pr-10"
                    value={formData[field.name]}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    onClick={field.toggle}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {field.show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            ))}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <Button type="button" variant="outline" className="w-full sm:w-auto" asChild>
                <Link to="/profile">Hủy bỏ</Link>
              </Button>
              <Button type="submit" className="w-full sm:w-auto" disabled={loading}>
                {loading ? 'Đang xử lý...' : 'Lưu thay đổi'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <ConfirmModal
        isOpen={isConfirmOpen}
        toggle={() => setIsConfirmOpen(false)}
        title="Xác nhận đổi mật khẩu"
        message="Bạn có chắc chắn muốn thay đổi mật khẩu không? Mật khẩu mới sẽ được áp dụng cho các lần đăng nhập tiếp theo."
        onConfirm={handleSubmit}
        confirmText="Đồng ý thay đổi"
        cancelText="Hủy"
        variant="info"
      />
    </div>
  );
};

export default ChangePassword;
