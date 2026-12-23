import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import ConfirmModal from '../../components/Common/ConfirmModal';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/page-header';

const EditUnit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const fetchUnit = async () => {
      try {
        const res = await api.get(`/units/brands/${id}`);
        if (res.success && res.data) {
          setTitle(res.data.unit?.title || '');
        }
      } catch (err) {
        toast.error(err.message || 'Lỗi tải dữ liệu đơn vị');
      }
    };
    fetchUnit();
  }, [id, toast]);

  const handleConfirmSave = async () => {
    try {
      const res = await api.put(`/units/brands/${id}`, { title });
      if (res.success) {
        toast.success('Cập nhật đơn vị thành công!');
        navigate('/units');
      }
    } catch (err) {
      toast.error(err.message || 'Lỗi cập nhật đơn vị');
    } finally {
      setConfirmOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chỉnh sửa đơn vị"
        description="Cập nhật tên gọi cho đơn vị trực thuộc"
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
          <CardTitle>Thông tin đơn vị</CardTitle>
          <CardDescription>Thay đổi sẽ được áp dụng ngay cho toàn bộ thành viên thuộc đơn vị</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setConfirmOpen(true);
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label>Tên đơn vị <span className="text-destructive">*</span></Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" asChild>
                <Link to="/units">Quay lại</Link>
              </Button>
              <Button type="submit">
                <Save className="h-4 w-4" />
                Lưu thay đổi
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <ConfirmModal
        isOpen={confirmOpen}
        toggle={() => setConfirmOpen(false)}
        title="Xác nhận cập nhật"
        message="Bạn có chắc chắn muốn lưu các thay đổi cho đơn vị này?"
        onConfirm={handleConfirmSave}
        confirmText="Đồng ý lưu"
        cancelText="Hủy bỏ"
        variant="info"
      />
    </div>
  );
};

export default EditUnit;
