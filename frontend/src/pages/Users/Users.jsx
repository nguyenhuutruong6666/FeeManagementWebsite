import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Upload, Pencil, Trash2 } from 'lucide-react';
import { userService } from '../../services/userService';
import { formatDate, getGenderLabel } from '../../utils/formatters';
import Pagination from '../../components/Common/Pagination';
import ConfirmModal from '../../components/Common/ConfirmModal';
import { useToast } from '../../components/Common/ToastNotification';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/ui/page-header';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const pageSize = 10;

  const { toast } = useToast();
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null, name: '' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await userService.getAll();
      if (res.success) {
        setUsers(res.data);
        setCurrentPage(1);
      }
    } catch (error) {
      toast.error(error.message || 'Không thể tải danh sách người dùng.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmModal.id) return;
    try {
      const res = await userService.delete(confirmModal.id);
      if (res.success) {
        toast.success('Đã xóa người dùng thành công.');
        fetchUsers();
      }
    } catch (error) {
      toast.error(error.message || 'Lỗi khi xóa người dùng.');
    } finally {
      setConfirmModal({ isOpen: false, id: null, name: '' });
    }
  };

  const filteredUsers = users.filter((user) => {
    const q = searchQuery.toLowerCase();
    return (
      user.fullName?.toLowerCase().includes(q) ||
      user.userName?.toLowerCase().includes(q) ||
      user.email?.toLowerCase().includes(q) ||
      user.identifyCard?.includes(searchQuery)
    );
  });

  const currentUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý người dùng"
        description={`Danh sách toàn bộ tài khoản trên hệ thống (${filteredUsers.length} tài khoản)`}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/users/import">
                <Upload className="h-4 w-4" />
                Import CSV
              </Link>
            </Button>
            <Button asChild>
              <Link to="/users/add">
                <Plus className="h-4 w-4" />
                Thêm người dùng
              </Link>
            </Button>
          </>
        }
      />

      <Card>
        <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm theo họ tên, username, email, CCCD..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        <CardContent className="p-0">
          {/* Mobile Card List */}
          <div className="divide-y divide-border md:hidden">
            {loading ? (
              <div className="py-10 text-center text-sm text-muted-foreground">Đang tải dữ liệu...</div>
            ) : currentUsers.length > 0 ? (
              currentUsers.map((row) => (
                <div key={row.userId} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">#{row.userId}</Badge>
                        <span className="font-semibold text-sm text-foreground truncate">{row.fullName}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        {row.userName} • {row.email}
                      </p>
                    </div>
                    <Badge variant={row.isAdmin === 1 ? 'default' : 'secondary'} className="shrink-0">
                      {row.roleName || 'Đoàn viên'}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground bg-muted/40 rounded-lg p-2.5">
                    <div>
                      <span className="block text-[11px]">CCCD/MSV</span>
                      <span className="font-medium text-foreground">{row.identifyCard || '---'}</span>
                    </div>
                    <div>
                      <span className="block text-[11px]">Giới tính / Ngày sinh</span>
                      <span className="font-medium text-foreground">
                        {getGenderLabel(row.gender)} • {formatDate(row.birthDate)}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="block text-[11px]">Đơn vị</span>
                      <span className="font-medium text-foreground">
                        {row.unitBrand?.unit?.title || 'Chưa gán đơn vị'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Button variant="outline" size="sm" className="flex-1" asChild>
                      <Link to={`/users/edit/${row.userId}`}>
                        <Pencil className="h-3.5 w-3.5" />
                        Sửa
                      </Link>
                    </Button>
                    {row.isAdmin !== 1 && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-destructive hover:text-destructive hover:bg-red-50"
                        onClick={() => setConfirmModal({ isOpen: true, id: row.userId, name: row.fullName })}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Xóa
                      </Button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Không tìm thấy người dùng nào phù hợp.
              </div>
            )}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center">STT</TableHead>
                  <TableHead className="w-16">ID</TableHead>
                  <TableHead>Thông tin tài khoản</TableHead>
                  <TableHead>Giới tính</TableHead>
                  <TableHead>Ngày sinh / Vào Đoàn</TableHead>
                  <TableHead>Đơn vị & Phân quyền</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      Đang tải dữ liệu...
                    </TableCell>
                  </TableRow>
                ) : currentUsers.length > 0 ? (
                  currentUsers.map((row, idx) => (
                    <TableRow key={row.userId}>
                      <TableCell className="text-center text-muted-foreground font-medium">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">#{row.userId}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-foreground">{row.fullName}</div>
                        <div className="text-xs text-muted-foreground">
                          {row.userName} • {row.email}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          CCCD/MSV: {row.identifyCard || '---'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={row.gender === 1 ? 'info' : row.gender === 0 ? 'purple' : 'secondary'}>
                          {getGenderLabel(row.gender)}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <div className="text-sm font-medium">{formatDate(row.birthDate)}</div>
                        <div className="text-xs text-muted-foreground">
                          Vào Đoàn: {formatDate(row.joinDate)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-medium text-foreground">
                          {row.unitBrand?.unit?.title || 'Chưa gán đơn vị'}
                        </div>
                        <div className="mt-1">
                          <Badge variant={row.isAdmin === 1 ? 'default' : 'secondary'}>
                            {row.roleName || 'Đoàn viên'}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button variant="outline" size="sm" asChild>
                            <Link to={`/users/edit/${row.userId}`}>
                              <Pencil className="h-3.5 w-3.5" />
                              Sửa
                            </Link>
                          </Button>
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
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      Không tìm thấy người dùng nào phù hợp.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredUsers.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        </CardContent>
      </Card>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        toggle={() => setConfirmModal({ isOpen: false, id: null, name: '' })}
        title="Xóa người dùng"
        message={`Bạn có chắc chắn muốn xóa người dùng "${confirmModal.name}"? Hành động này không thể hoàn tác.`}
        onConfirm={handleDelete}
        confirmText="Đồng ý xóa"
        cancelText="Hủy bỏ"
        variant="danger"
      />
    </div>
  );
};

export default Users;
