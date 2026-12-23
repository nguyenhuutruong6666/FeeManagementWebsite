import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import { useToast } from '../../components/Common/ToastNotification';
import ConfirmModal from '../../components/Common/ConfirmModal';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { PageHeader } from '@/components/ui/page-header';

const EditUser = () => {
  const { user, updateUser } = useAuthStore();
  const navigate = useNavigate();
  const { id } = useParams();
  const [units, setUnits] = useState([]);
  const [formData, setFormData] = useState(null);
  const { toast } = useToast();

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  useEffect(() => {
    const fetchInitialInfo = async () => {
      try {
        const [resUnits, resUser] = await Promise.all([
          api.get('/units/brands'),
          api.get(`/users/${id}`),
        ]);
        if (resUnits.success) setUnits(resUnits.data);

        if (resUser.success) {
          const u = resUser.data;
          setFormData({
            userName: u.userName,
            fullName: u.fullName,
            email: u.email,
            identifyCard: u.identifyCard || '',
            gender: u.gender ?? '',
            birthDate: u.birthDate ? u.birthDate.split('T')[0] : '',
            joinDate: u.joinDate ? u.joinDate.split('T')[0] : '',
            unitId: u.unitId || '',
            roleName: u.roleName || 'Đoàn viên',
            isAdmin: u.isAdmin,
            password: '',
          });
        }
      } catch {
        toast.error('Lỗi tải dữ liệu người dùng. Vui lòng thử lại sau.');
        navigate(user?.isAdmin === 1 ? '/users' : '/profile');
      }
    };
    if (id) fetchInitialInfo();
  }, [id, navigate, user, toast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setIsConfirmOpen(false);
    setLoadingSubmit(true);
    try {
      const payload = {
        ...formData,
        unitId: formData.unitId ? parseInt(formData.unitId) : null,
        isAdmin: formData.roleName === 'Quản trị viên' ? 1 : 0,
      };
      const res = await api.put(`/users/${id}`, payload);
      if (res.success) {
        if (user?.userId === Number(id)) {
          updateUser(res.data);
        }
        toast.success('Cập nhật thông tin thành công!');
        setTimeout(() => {
          if (user?.isAdmin === 1 && user?.userId !== Number(id)) navigate('/users');
          else navigate('/profile');
        }, 800);
      }
    } catch (error) {
      toast.error(error.message || 'Cập nhật thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoadingSubmit(false);
    }
  };

  if (!formData) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">
        Đang tải dữ liệu...
      </div>
    );
  }

  const isSelfEdit = user?.userId === Number(id);
  const backPath = user?.isAdmin === 1 && !isSelfEdit ? '/users' : '/profile';

  return (
    <div className="space-y-6">
      <PageHeader
        title={isSelfEdit ? 'Chỉnh sửa thông tin cá nhân' : 'Cập nhật thông tin người dùng'}
        description="Cập nhật chính xác dữ liệu tài khoản trong hệ thống"
        actions={
          <Button variant="outline" asChild>
            <Link to={backPath}>
              <ArrowLeft className="h-4 w-4" />
              Quay lại
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Hồ sơ chi tiết</CardTitle>
          <CardDescription>Tài khoản: {formData.userName}</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setIsConfirmOpen(true);
            }}
            className="space-y-6"
          >
            <div>
              <h4 className="text-sm font-semibold mb-3">Thông tin cơ bản</h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Họ và tên <span className="text-destructive">*</span></Label>
                  <Input name="fullName" value={formData.fullName} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label>Tên đăng nhập</Label>
                  <Input value={formData.userName} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Địa chỉ Email <span className="text-destructive">*</span></Label>
                  <Input type="email" name="email" value={formData.email} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label>MSSV / CCCD</Label>
                  <Input name="identifyCard" value={formData.identifyCard} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label>Giới tính</Label>
                  <Select
                    value={formData.gender === '' ? '__none__' : String(formData.gender)}
                    onValueChange={(val) => setFormData((prev) => ({ ...prev, gender: val === '__none__' ? '' : val }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="-- Chưa rõ --" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">-- Chưa rõ --</SelectItem>
                      <SelectItem value="1">Nam</SelectItem>
                      <SelectItem value="0">Nữ</SelectItem>
                    </SelectContent>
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
              <h4 className="text-sm font-semibold mb-3">Đơn vị & Phân quyền</h4>
              <div className="grid gap-4 sm:grid-cols-2">
                {user?.isAdmin === 1 ? (
                  <div className="space-y-2">
                    <Label>Đơn vị <span className="text-destructive">*</span></Label>
                    <Select
                      value={formData.unitId ? String(formData.unitId) : undefined}
                      onValueChange={(val) => setFormData((prev) => ({ ...prev, unitId: val }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="-- Chọn đơn vị --" />
                      </SelectTrigger>
                      <SelectContent>
                        {units.map((u) => (
                          <SelectItem key={u.id} value={String(u.id)}>
                            {u.unit?.title} ({u.brand?.title})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label>Đơn vị (Chỉ Admin có quyền thay đổi)</Label>
                    <Input
                      value={
                        units.find((u) => u.id === Number(formData.unitId))?.unit?.title ||
                        'Chưa cập nhật'
                      }
                      disabled
                    />
                  </div>
                )}

                {user?.isAdmin === 1 ? (
                  <div className="space-y-2">
                    <Label>Vai trò</Label>
                    <Select
                      value={formData.roleName}
                      onValueChange={(val) => setFormData((prev) => ({ ...prev, roleName: val }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn vai trò" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Quản trị viên">Quản trị viên (Admin)</SelectItem>
                        <SelectItem value="BCH Trường">BCH Trường</SelectItem>
                        <SelectItem value="BCH Khoa">BCH Khoa</SelectItem>
                        <SelectItem value="BCH Chi đoàn">BCH Chi đoàn</SelectItem>
                        <SelectItem value="Đoàn viên">Đoàn viên</SelectItem>
                      </SelectContent>
                    </Select>
                    {formData.roleName === 'Quản trị viên' && (
                      <p className="flex items-center gap-1 text-xs text-amber-600">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Cấp quyền Quản trị viên hệ thống
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label>Vai trò (Chỉ Admin có quyền thay đổi)</Label>
                    <Input value={formData.roleName} disabled />
                  </div>
                )}
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Mật khẩu mới (Tùy chọn)</Label>
              <Input
                type="password"
                name="password"
                placeholder="Bỏ trống nếu không muốn thay đổi mật khẩu"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <Button type="button" variant="outline" className="w-full sm:w-auto" asChild>
                <Link to={backPath}>Quay lại</Link>
              </Button>
              <Button type="submit" className="w-full sm:w-auto" disabled={loadingSubmit}>
                <Save className="h-4 w-4" />
                {loadingSubmit ? 'Đang lưu...' : 'Lưu thay đổi'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <ConfirmModal
        isOpen={isConfirmOpen}
        toggle={() => setIsConfirmOpen(false)}
        title={isSelfEdit ? 'Xác nhận cập nhật thông tin' : 'Xác nhận chỉnh sửa người dùng'}
        message="Bạn có chắc chắn muốn lưu lại các thay đổi này không?"
        onConfirm={handleSubmit}
        confirmText="Đồng ý lưu"
        cancelText="Hủy bỏ"
        variant="info"
      />
    </div>
  );
};

export default EditUser;
