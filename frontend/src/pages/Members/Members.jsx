import { useState, useEffect, useCallback } from 'react';
import { Filter, RotateCcw, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { formatDate, getGenderLabel } from '../../utils/formatters';
import { useToast } from '../../components/Common/ToastNotification';
import ConfirmModal from '../../components/Common/ConfirmModal';
import Pagination from '../../components/Common/Pagination';
import useAuthStore from '../../store/authStore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/ui/page-header';

const Members = () => {
  const { user } = useAuthStore();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState('');
  const [filterUnit, setFilterUnit] = useState('');
  const [units, setUnits] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const { toast } = useToast();
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null, name: '' });

  useEffect(() => {
    const fetchUnits = async () => {
      try {
        const res = await api.get('/units/brands');
        if (res.success) setUnits(res.data);
      } catch (err) {
        console.error('Lỗi tải danh sách đơn vị:', err);
      }
    };
    fetchUnits();
  }, []);

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterRole) params.filter_role = filterRole;
      if (filterUnit) params.filter_unit = filterUnit;

      const res = await api.get('/members', { params });
      if (res.success) setMembers(res.data);
    } catch {
      toast.error('Không thể tải danh sách đoàn viên.');
    } finally {
      setLoading(false);
    }
  }, [filterRole, filterUnit, toast]);

  useEffect(() => {
    setCurrentPage(1);
    fetchMembers();
  }, [fetchMembers]);

  const handleDelete = async () => {
    if (!confirmModal.id) return;
    try {
      const res = await api.delete(`/users/${confirmModal.id}`);
      if (res.success) {
        toast.success('Đã xóa đoàn viên thành công.');
        fetchMembers();
      }
    } catch (error) {
      toast.error(error.message || 'Lỗi khi xóa.');
    } finally {
      setConfirmModal({ isOpen: false, id: null, name: '' });
    }
  };

  const getRoleVariant = (role) => {
    const r = (role || '').toLowerCase();
    if (r.includes('quản trị') || r.includes('admin')) return 'default';
    if (r.includes('trường')) return 'purple';
    if (r.includes('khoa')) return 'info';
    if (r.includes('chi đoàn')) return 'success';
    return 'secondary';
  };

  const availableRoles =
    user?.isAdmin === 1 || user?.roleName === 'BCH Trường'
      ? ['BCH Trường', 'BCH Khoa', 'BCH Chi đoàn', 'Đoàn viên']
      : user?.roleName === 'BCH Khoa'
      ? ['BCH Khoa', 'BCH Chi đoàn', 'Đoàn viên']
      : ['BCH Chi đoàn', 'Đoàn viên'];

  const availableUnits =
    user?.isAdmin === 1 || user?.roleName === 'BCH Trường'
      ? units
      : user?.roleName === 'BCH Khoa'
      ? units.filter((u) => u.id === user?.unitId || u.parentUnitId === user?.unitId)
      : units.filter((u) => u.id === user?.unitId);

  const currentMembers = members.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Danh sách Đoàn viên"
        description={`Tra cứu và quản lý thông tin đoàn viên trong đơn vị trực thuộc (${members.length} thành viên)`}
      />

      <Card>
        <div className="p-4 border-b border-border">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 items-end">
            <div className="space-y-1.5">
              <Label>Vai trò hệ thống</Label>
              <Select
                value={filterRole || '__all__'}
                onValueChange={(val) => setFilterRole(val === '__all__' ? '' : val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="-- Tất cả vai trò --" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">-- Tất cả vai trò --</SelectItem>
                  {availableRoles.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Đơn vị trực thuộc</Label>
              <Select
                value={filterUnit || '__all__'}
                onValueChange={(val) => setFilterUnit(val === '__all__' ? '' : val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="-- Tất cả đơn vị --" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">-- Tất cả đơn vị --</SelectItem>
                  {availableUnits.map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>
                      {u.unit?.title} ({u.brand?.title})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
              <Button className="flex-1 sm:flex-none" onClick={fetchMembers}>
                <Filter className="h-4 w-4" />
                Lọc
              </Button>
              <Button
                variant="outline"
                className="flex-1 sm:flex-none"
                onClick={() => {
                  setFilterRole('');
                  setFilterUnit('');
                }}
              >
                <RotateCcw className="h-4 w-4" />
                Làm mới
              </Button>
            </div>
          </div>
        </div>

        <CardContent className="p-0">
          {/* Mobile Card List */}
          <div className="divide-y divide-border md:hidden">
            {loading ? (
              <div className="py-10 text-center text-sm text-muted-foreground">Đang tải dữ liệu...</div>
            ) : currentMembers.length > 0 ? (
              currentMembers.map((row) => (
                <div key={row.userId} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-foreground truncate">{row.fullName}</div>
                      <div className="text-xs text-muted-foreground truncate">{row.email}</div>
                    </div>
                    <Badge variant={getRoleVariant(row.roleName)} className="shrink-0">
                      {row.roleName || 'Đoàn viên'}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground bg-muted/40 rounded-lg p-2.5">
                    <div>
                      <span className="block text-[11px]">CCCD / MSV</span>
                      <span className="font-medium text-foreground">{row.identifyCard || '---'}</span>
                    </div>
                    <div>
                      <span className="block text-[11px]">Giới tính</span>
                      <span className="font-medium text-foreground">{getGenderLabel(row.gender)}</span>
                    </div>
                    <div>
                      <span className="block text-[11px]">Ngày sinh</span>
                      <span className="font-medium text-foreground">{formatDate(row.birthDate)}</span>
                    </div>
                    <div>
                      <span className="block text-[11px]">Ngày vào Đoàn</span>
                      <span className="font-medium text-foreground">{formatDate(row.joinDate)}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="block text-[11px]">Đơn vị (Khối)</span>
                      <span className="font-medium text-foreground">
                        {row.unitBrand
                          ? `${row.unitBrand.unit?.title} (${row.unitBrand.brand?.title})`
                          : 'Chưa cập nhật'}
                      </span>
                    </div>
                  </div>

                  {row.isAdmin !== 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-destructive hover:text-destructive hover:bg-red-50"
                      onClick={() => setConfirmModal({ isOpen: true, id: row.userId, name: row.fullName })}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa đoàn viên
                    </Button>
                  )}
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Không tìm thấy đoàn viên nào phù hợp.
              </div>
            )}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center">STT</TableHead>
                  <TableHead>Họ tên & Email</TableHead>
                  <TableHead>CCCD / MSV</TableHead>
                  <TableHead>Giới tính</TableHead>
                  <TableHead>Ngày sinh</TableHead>
                  <TableHead>Ngày vào Đoàn</TableHead>
                  <TableHead>Đơn vị (Khối)</TableHead>
                  <TableHead>Vai trò</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-10 text-muted-foreground">
                      Đang tải dữ liệu...
                    </TableCell>
                  </TableRow>
                ) : currentMembers.length > 0 ? (
                  currentMembers.map((row, idx) => (
                    <TableRow key={row.userId}>
                      <TableCell className="text-center text-muted-foreground font-medium">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-foreground">{row.fullName}</div>
                        <div className="text-xs text-muted-foreground">{row.email}</div>
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {row.identifyCard || '---'}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{getGenderLabel(row.gender)}</TableCell>
                      <TableCell className="whitespace-nowrap">{formatDate(row.birthDate)}</TableCell>
                      <TableCell className="whitespace-nowrap">{formatDate(row.joinDate)}</TableCell>
                      <TableCell>
                        {row.unitBrand
                          ? `${row.unitBrand.unit?.title} (${row.unitBrand.brand?.title})`
                          : 'Chưa cập nhật'}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge variant={getRoleVariant(row.roleName)}>{row.roleName || 'Đoàn viên'}</Badge>
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {row.isAdmin !== 1 && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive hover:bg-red-50"
                            onClick={() => setConfirmModal({ isOpen: true, id: row.userId, name: row.fullName })}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Xóa
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-10 text-muted-foreground">
                      Không tìm thấy đoàn viên nào phù hợp.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {!loading && members.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={members.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
            />
          )}
        </CardContent>
      </Card>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        toggle={() => setConfirmModal({ isOpen: false, id: null, name: '' })}
        title="Xóa đoàn viên"
        message={`Bạn có chắc chắn muốn xóa đoàn viên "${confirmModal.name}" khỏi hệ thống?`}
        onConfirm={handleDelete}
        confirmText="Đồng ý xóa"
        cancelText="Hủy bỏ"
        variant="danger"
      />
    </div>
  );
};

export default Members;
