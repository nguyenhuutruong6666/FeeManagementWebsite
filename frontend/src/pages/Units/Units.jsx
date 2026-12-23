import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  School,
  Building2,
  Users as UsersIcon,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import ConfirmModal from '../../components/Common/ConfirmModal';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';

const Units = () => {
  const { user } = useAuthStore();
  const [units, setUnits] = useState([]);
  const [expandedNodes, setExpandedNodes] = useState({});
  const { toast } = useToast();
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null, name: '' });

  const fetchTree = useCallback(async () => {
    try {
      const res = await api.get('/units/brands');
      if (res.success) {
        const data = res.data.map((item) => ({
          ...item,
          ub_id: item.id,
          unit_title: item.unit?.title || '',
          brand: item.brand?.title || '',
          children: [],
        }));

        const map = {};
        data.forEach((node) => {
          map[node.id] = node;
        });

        const roots = [];
        const initialExpanded = {};
        data.forEach((node) => {
          initialExpanded[node.ub_id] = true;
          if (node.parentUnitId && map[node.parentUnitId]) {
            map[node.parentUnitId].children.push(node);
          } else {
            roots.push(node);
          }
        });

        setExpandedNodes(initialExpanded);
        setUnits(roots);
      }
    } catch {
      toast.error('Lỗi khi tải cấu trúc tổ chức.');
    }
  }, [toast]);

  useEffect(() => {
    fetchTree();
  }, [fetchTree]);

  const handleDelete = async () => {
    if (!confirmModal.id) return;
    try {
      const res = await api.delete(`/units/brands/${confirmModal.id}`);
      if (res.success) {
        toast.success('Đã xóa đơn vị thành công.');
        fetchTree();
      }
    } catch (error) {
      toast.error(error.message || 'Lỗi khi xóa.');
    } finally {
      setConfirmModal({ isOpen: false, id: null, name: '' });
    }
  };

  const toggleExpand = (id) => {
    setExpandedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getBrandVisual = (brand) => {
    const b = (brand || '').toLowerCase();
    if (b === 'trường') return { Icon: School, variant: 'default', iconColor: 'text-primary bg-primary/10' };
    if (b === 'khoa') return { Icon: Building2, variant: 'info', iconColor: 'text-sky-600 bg-sky-50' };
    return { Icon: UsersIcon, variant: 'secondary', iconColor: 'text-emerald-600 bg-emerald-50' };
  };

  const indentClass = (depth) => {
    if (depth === 0) return 'ml-0';
    if (depth === 1) return 'ml-3 sm:ml-6';
    return 'ml-6 sm:ml-12';
  };

  const renderNode = (node, depth = 0) => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes[node.ub_id];
    const { Icon, variant, iconColor } = getBrandVisual(node.brand);

    return (
      <div key={node.ub_id} className="select-none">
        <div
          className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 hover:bg-accent/40 transition-colors ${indentClass(depth)}`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {hasChildren ? (
              <button
                type="button"
                onClick={() => toggleExpand(node.ub_id)}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-muted text-muted-foreground cursor-pointer"
                aria-label={isExpanded ? 'Thu gọn' : 'Mở rộng'}
              >
                {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
            ) : (
              <span className="w-6 shrink-0" />
            )}

            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${iconColor}`}>
              <Icon className="h-4 w-4" />
            </div>

            <span className="font-medium text-sm text-foreground truncate">{node.unit_title}</span>
            <Badge variant={variant} className="shrink-0">{node.brand}</Badge>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pl-8 sm:pl-0 shrink-0">
            {node.brand === 'Trường' && (
              <Button variant="outline" size="sm" asChild>
                <Link to={`/units/add?brand=Khoa&parent_ub_id=${node.ub_id}`}>
                  <Plus className="h-3.5 w-3.5" />
                  Thêm Khoa
                </Link>
              </Button>
            )}
            {node.brand === 'Khoa' && (
              <Button variant="outline" size="sm" asChild>
                <Link to={`/units/add?brand=Chi%20đoàn&parent_ub_id=${node.ub_id}`}>
                  <Plus className="h-3.5 w-3.5" />
                  Thêm Chi đoàn
                </Link>
              </Button>
            )}
            <Button variant="outline" size="sm" asChild>
              <Link to={`/units/edit/${node.ub_id}`}>
                <Pencil className="h-3.5 w-3.5" />
                Sửa
              </Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-red-50"
              onClick={() => setConfirmModal({ isOpen: true, id: node.ub_id, name: node.unit_title })}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa
            </Button>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="mt-2 space-y-2">{node.children.map((child) => renderNode(child, depth + 1))}</div>
        )}
      </div>
    );
  };

  if (user?.isAdmin !== 1) {
    return <p className="text-sm text-destructive">Bạn không có quyền truy cập chức năng này.</p>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cấu hình tổ chức"
        description="Quản lý sơ đồ phân cấp tổ chức Đoàn (Trường → Khoa → Chi đoàn)"
        actions={
          <Button asChild>
            <Link to="/units/add?brand=Trường">
              <Plus className="h-4 w-4" />
              Thêm Trường
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Sơ đồ đơn vị trực thuộc</CardTitle>
          <CardDescription>Nhấn vào mũi tên để mở rộng hoặc thu gọn các cấp tổ chức</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {units.length > 0 ? (
            units.map((u) => renderNode(u, 0))
          ) : (
            <p className="text-center py-8 text-sm text-muted-foreground">Chưa có đơn vị tổ chức nào.</p>
          )}
        </CardContent>
      </Card>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        toggle={() => setConfirmModal({ isOpen: false, id: null, name: '' })}
        title="Xóa đơn vị tổ chức"
        message={`Bạn có chắc chắn muốn xóa đơn vị "${confirmModal.name}"? Các đơn vị cấp dưới không có dữ liệu liên kết cũng sẽ bị xóa.`}
        onConfirm={handleDelete}
        confirmText="Đồng ý xóa"
        cancelText="Hủy bỏ"
        variant="danger"
      />
    </div>
  );
};

export default Units;
