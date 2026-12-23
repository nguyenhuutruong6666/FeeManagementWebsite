import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import { useToast } from '../../components/Common/ToastNotification';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { PageHeader } from '@/components/ui/page-header';

const AddUser = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [units, setUnits] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    userName: '',
    fullName: '',
    email: '',
    identifyCard: '',
    gender: '',
    birthDate: '',
    joinDate: '',
    unitId: '',
    roleName: 'Đoàn viên',
    password: '123456',
  });

  useEffect(() => {
    if (user?.isAdmin !== 1) {
      toast.error('Bạn không có quyền truy cập chức năng này.');
      navigate('/users');
      return;
    }

    const fetchUnits = async () => {
      try {
        const res = await api.get('/units/brands');
        if (res.success) setUnits(res.data);
      } catch (e) {
        console.error(e);
      }
    };
    fetchUnits();
  }, [user, navigate, toast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        unitId: parseInt(formData.unitId),
        isAdmin: formData.roleName === 'Quản trị viên' ? 1 : 0,
      };
      const res = await api.post('/users', payload);
      if (res.success) {
        toast.success('Tạo người dùng thành công!');
        navigate('/users');
      }
    } catch (error) {
      toast.error(error.message || 'Lỗi khi tạo người dùng.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Thêm người dùng mới"
        description="Khởi tạo tài khoản mới và phân quyền truy cập trong hệ thống"
        actions={
          <Button variant="outline" asChild>
            <Link to="/users">
              <ArrowLeft className="h-4 w-4" />
              Quay lại danh sách
            </Link>
          </Button>
        }
      />

      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>Thông tin tài khoản</CardTitle>
          <CardDescription>Các trường có dấu (*) là bắt buộc</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3">Thông tin cơ bản</h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Họ và tên <span className="text-destructive">*</span></Label>
                  <Input name="fullName" required value={formData.fullName} onChange={handleChange} placeholder="Nguyễn Văn A" />
                </div>
                <div className="space-y-2">
                  <Label>Tên đăng nhập <span className="text-destructive">*</span></Label>
                  <Input name="userName" required value={formData.userName} onChange={handleChange} placeholder="nguyenvana" />
                </div>
                <div className="space-y-2">
                  <Label>Địa chỉ Email <span className="text-destructive">*</span></Label>
                  <Input type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="email@hnue.edu.vn" />
                </div>
                <div className="space-y-2">
                  <Label>MSSV / CCCD <span className="text-destructive">*</span></Label>
                  <Input name="identifyCard" required value={formData.identifyCard} onChange={handleChange} placeholder="Nhập MSSV hoặc số CCCD" />
                </div>
                <div className="space-y-2">
                  <Label>Giới tính</Label>
                  <Select name="gender" value={formData.gender} onChange={handleChange}>
                    <option value="">-- Chưa rõ --</option>
                    <option value="1">Nam</option>
                    <option value="0">Nữ</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Ngày sinh</Label>
                  <Input type="date" name="birthDate" value={formData.birthDate} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label>Ngày vào Đoàn</Label>
                  <Input type="date" name="joinDate" value={formData.joinDate} onChange={handleChange} />
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3">Đơn vị & Phân quyền</h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Đơn vị quản lý <span className="text-destructive">*</span></Label>
                  <Select name="unitId" required value={formData.unitId} onChange={handleChange}>
                    <option value="">-- Chọn đơn vị --</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.unit?.title} ({u.brand?.title})
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Vai trò hệ thống <span className="text-destructive">*</span></Label>
                  <Select name="roleName" required value={formData.roleName} onChange={handleChange}>
                    <option value="Đoàn viên">Đoàn viên</option>
                    <option value="BCH Chi đoàn">BCH Chi đoàn</option>
                    <option value="BCH Khoa">BCH Khoa</option>
                    <option value="BCH Trường">BCH Trường</option>
                    <option value="Quản trị viên">Quản trị viên</option>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Mật khẩu mặc định khởi tạo <span className="text-destructive">*</span></Label>
              <Input name="password" required value={formData.password} onChange={handleChange} />
              <p className="text-xs text-muted-foreground">
                Người dùng có thể tự đổi mật khẩu sau khi đăng nhập vào hệ thống.
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <Button type="button" variant="outline" className="w-full sm:w-auto" asChild>
                <Link to="/users">Hủy bỏ</Link>
              </Button>
              <Button type="submit" className="w-full sm:w-auto" disabled={submitting}>
                <UserPlus className="h-4 w-4" />
                {submitting ? 'Đang tạo...' : 'Tạo người dùng'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddUser;
