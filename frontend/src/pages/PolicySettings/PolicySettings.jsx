import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Power, PowerOff, Trash2 } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { policyService } from '../../services/policyService';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { useToast } from '../../components/Common/ToastNotification';
import ConfirmModal from '../../components/Common/ConfirmModal';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/ui/page-header';

const PolicySettings = () => {
  const { user } = useAuthStore();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null, action: '', policyName: '' });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchPolicies = async () => {
    try {
      setLoading(true);
      const res = await policyService.getAll();
      if (res.success) setPolicies(res.data);
    } catch {
      toast.error('Lỗi khi tải chính sách đoàn phí');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  if (user?.isAdmin !== 1) {
    return <p className="text-sm text-destructive">Bạn không có quyền truy cập trang này.</p>;
  }

  const handleConfirmAction = async () => {
    const { id, action } = confirmModal;
    setActionLoading(true);
    try {
      let res;
      if (action === 'activate') {
        res = await policyService.activate(id);
        if (res.success) toast.success('Đã kích hoạt chính sách thành công!');
      } else if (action === 'deactivate') {
        res = await policyService.deactivate(id);
        if (res.success) toast.success('Đã chuyển chính sách về bản nháp!');
      } else if (action === 'delete') {
        res = await policyService.delete(id);
        if (res.success) toast.success('Đã xóa chính sách thành công!');
      }
      fetchPolicies();
    } catch (err) {
      toast.error(err.message || 'Thao tác thất bại.');
    } finally {
      setActionLoading(false);
      setConfirmModal({ isOpen: false, id: null, action: '', policyName: '' });
    }
  };

  const getConfirmText = () => {
    const { action, policyName } = confirmModal;
    if (action === 'activate') return `Bạn có chắc muốn kích hoạt chính sách "${policyName}"?`;
    if (action === 'deactivate') return `Bạn có chắc muốn hủy kích hoạt chính sách "${policyName}"?`;
    if (action === 'delete') return `Bạn có chắc muốn xóa chính sách "${policyName}"? Hành động này không thể hoàn tác.`;
    return '';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chính sách Đoàn phí"
        description="Cấu hình các quy định, chu kỳ và mức thu chuẩn trên toàn hệ thống"
        actions={
          <Button asChild>
            <Link to="/policysettings/add">
              <Plus className="h-4 w-4" />
              Thiết lập chính sách mới
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="p-0">
          {/* Mobile Card List */}
          <div className="divide-y divide-border md:hidden">
            {loading ? (
              <div className="py-10 text-center text-sm text-muted-foreground">Đang tải dữ liệu...</div>
            ) : policies.length > 0 ? (
              policies.map((p) => {
                const isActive = p.status?.toLowerCase() === 'active';
                return (
                  <div key={p.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">#{p.id}</Badge>
                          <span className="font-semibold text-sm text-foreground truncate">{p.policyName}</span>
                        </div>
                      </div>
                      <Badge variant={isActive ? 'success' : 'secondary'} className="shrink-0">
                        {isActive ? 'Kích hoạt' : 'Bản nháp'}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs bg-muted/40 rounded-lg p-2.5">
                      <div>
                        <span className="block text-[11px] text-muted-foreground">Chu kỳ</span>
                        <span className="font-medium">{p.cycle}</span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-muted-foreground">Hạn nộp</span>
                        <span className="font-medium">{formatDate(p.dueDate)}</span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-muted-foreground">Mức thu</span>
                        <span className="font-semibold text-emerald-600">{formatCurrency(p.standardAmount)}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {isActive ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          disabled={actionLoading}
                          onClick={() =>
                            setConfirmModal({ isOpen: true, id: p.id, action: 'deactivate', policyName: p.policyName })
                          }
                        >
                          <PowerOff className="h-3.5 w-3.5" />
                          Hủy kích hoạt
                        </Button>
                      ) : (
                        <>
                          <Button
                            variant="success"
                            size="sm"
                            className="flex-1"
                            disabled={actionLoading}
                            onClick={() =>
                              setConfirmModal({ isOpen: true, id: p.id, action: 'activate', policyName: p.policyName })
                            }
                          >
                            <Power className="h-3.5 w-3.5" />
                            Kích hoạt
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 text-destructive hover:text-destructive hover:bg-red-50"
                            disabled={actionLoading}
                            onClick={() =>
                              setConfirmModal({ isOpen: true, id: p.id, action: 'delete', policyName: p.policyName })
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Xóa
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Chưa có chính sách đoàn phí nào.
              </div>
            )}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center">STT</TableHead>
                  <TableHead className="w-20">Mã CS</TableHead>
                  <TableHead>Tên chính sách</TableHead>
                  <TableHead>Chu kỳ</TableHead>
                  <TableHead>Hạn nộp</TableHead>
                  <TableHead>Mức thu chuẩn</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                      Đang tải dữ liệu...
                    </TableCell>
                  </TableRow>
                ) : policies.length > 0 ? (
                  policies.map((p, idx) => {
                    const isActive = p.status?.toLowerCase() === 'active';
                    return (
                      <TableRow key={p.id}>
                        <TableCell className="text-center text-muted-foreground font-medium">
                          {idx + 1}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">#{p.id}</Badge>
                        </TableCell>
                        <TableCell className="font-medium text-foreground">{p.policyName}</TableCell>
                        <TableCell className="whitespace-nowrap">{p.cycle}</TableCell>
                        <TableCell className="whitespace-nowrap">{formatDate(p.dueDate)}</TableCell>
                        <TableCell className="font-semibold text-emerald-600 whitespace-nowrap">
                          {formatCurrency(p.standardAmount)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <Badge variant={isActive ? 'success' : 'secondary'}>
                            {isActive ? 'Đang kích hoạt' : 'Bản nháp'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {isActive ? (
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={actionLoading}
                                onClick={() =>
                                  setConfirmModal({ isOpen: true, id: p.id, action: 'deactivate', policyName: p.policyName })
                                }
                              >
                                <PowerOff className="h-3.5 w-3.5" />
                                Hủy kích hoạt
                              </Button>
                            ) : (
                              <>
                                <Button
                                  variant="success"
                                  size="sm"
                                  disabled={actionLoading}
                                  onClick={() =>
                                    setConfirmModal({ isOpen: true, id: p.id, action: 'activate', policyName: p.policyName })
                                  }
                                >
                                  <Power className="h-3.5 w-3.5" />
                                  Kích hoạt
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-destructive hover:text-destructive hover:bg-red-50"
                                  disabled={actionLoading}
                                  onClick={() =>
                                    setConfirmModal({ isOpen: true, id: p.id, action: 'delete', policyName: p.policyName })
                                  }
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Xóa
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                      Chưa có chính sách đoàn phí nào.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        toggle={() => setConfirmModal({ isOpen: false, id: null, action: '', policyName: '' })}
        title={
          confirmModal.action === 'delete'
            ? 'Xóa chính sách'
            : confirmModal.action === 'activate'
            ? 'Kích hoạt chính sách'
            : 'Hủy kích hoạt chính sách'
        }
        message={getConfirmText()}
        onConfirm={handleConfirmAction}
        confirmText={
          confirmModal.action === 'delete'
            ? 'Xóa'
            : confirmModal.action === 'activate'
            ? 'Kích hoạt'
            : 'Hủy kích hoạt'
        }
        cancelText="Hủy bỏ"
        variant={confirmModal.action === 'delete' ? 'danger' : 'warning'}
      />
    </div>
  );
};

export default PolicySettings;
