import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/page-header';

const AddUnit = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const searchParams = new URLSearchParams(location.search);
  const brandName = searchParams.get('brand') || 'Đơn vị';
  const parentId = searchParams.get('parent_ub_id') || null;
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const getBrandId = (name) => {
    if (name === 'Trường') return 1;
    if (name === 'Khoa') return 2;
    if (name === 'Chi đoàn') return 3;
    return 1;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/units/brands', {
        unitTitle: title,
        brandId: getBrandId(brandName),
        parentUnitId: parentId,
      });
      if (res.success) {
        toast.success('Thêm tổ chức thành công!');
        navigate('/units');
      }
    } catch (err) {
      toast.error(err.message || 'Lỗi thêm tổ chức');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Thêm ${brandName} mới`}
        description={`Khởi tạo ${brandName.toLowerCase()} trực thuộc hệ thống quản lý`}
        actions={
          <Button variant="outline" asChild>
            <Link to="/units">
              <ArrowLeft className="h-4 w-4" />
              Quay lại
            </Link>
          </Button>
        }
      />

      <Card className="max-w-lg mx-auto">
        <CardHeader>
          <CardTitle>Thông tin {brandName}</CardTitle>
          <CardDescription>Nhập tên hiển thị chính thức của đơn vị</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Tên {brandName} <span className="text-destructive">*</span></Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
                placeholder={`Nhập tên ${brandName.toLowerCase()}...`}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" asChild>
                <Link to="/units">Hủy bỏ</Link>
              </Button>
              <Button type="submit" disabled={loading}>
                <Plus className="h-4 w-4" />
                {loading ? 'Đang thêm...' : 'Xác nhận thêm'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddUnit;
