import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../components/Common/ToastNotification';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/ui/page-header';

const ActivityApproval = () => {
  const { toast } = useToast();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDrafts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/activities');
      if (res.success) {
        setActivities((res.data || []).filter((a) => a.status === 'draft'));
      }
    } catch {
      toast.error('Lỗi khi tải danh sách đề xuất.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchDrafts();
  }, [fetchDrafts]);

  const handleAction = async (id, type) => {
    try {
      const res = await api.put(`/activities/${id}/${type}`);
      if (res.success) {
        toast.success(type === 'approve' ? 'Đã duyệt đề xuất hoạt động!' : 'Đã từ chối đề xuất này.');
        fetchDrafts();
      }
    } catch (err) {
      toast.error(err.message || 'Có lỗi xảy ra.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Phê duyệt Đề xuất Hoạt động"
        description="Xem xét kế hoạch hoạt động và dự trù kinh phí được đệ trình từ các đơn vị cơ sở"
        actions={
          <Button variant="outline" asChild>
            <Link to="/activitymanagement">
              <ArrowLeft className="h-4 w-4" />
              Quay về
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
            ) : activities.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Không có đề xuất nào đang chờ duyệt.
              </div>
            ) : (
              activities.map((a) => (
                <div key={a.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-foreground">{a.title}</div>
                      <div className="text-xs text-muted-foreground">{a.unitBrand?.unit?.title || 'Đơn vị ẩn danh'}</div>
                    </div>
                    <Badge variant="warning" className="shrink-0">Chờ duyệt</Badge>
                  </div>
                  {a.content && <p className="text-xs text-muted-foreground line-clamp-2">{a.content}</p>}
                  <div className="flex items-center justify-between text-xs bg-muted/40 rounded-lg px-3 py-2">
                    <span className="text-muted-foreground">Ngày: {formatDate(a.expectedDate)}</span>
                    <span className="font-semibold text-primary">{formatCurrency(a.estimatedBudget)}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="success" size="sm" className="flex-1" onClick={() => handleAction(a.id, 'approve')}>
                      <Check className="h-3.5 w-3.5" />
                      Duyệt
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-destructive hover:text-destructive hover:bg-red-50"
                      onClick={() => handleAction(a.id, 'reject')}
                    >
                      <X className="h-3.5 w-3.5" />
                      Từ chối
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center">STT</TableHead>
                  <TableHead>Đơn vị trình</TableHead>
                  <TableHead>Tên chương trình</TableHead>
                  <TableHead>Ngày dự kiến</TableHead>
                  <TableHead>Kinh phí dự kiến</TableHead>
                  <TableHead>Trạng thái</TableHead>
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
                ) : activities.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      Không có đề xuất nào đang chờ duyệt.
                    </TableCell>
                  </TableRow>
                ) : (
                  activities.map((a, idx) => (
                    <TableRow key={a.id}>
                      <TableCell className="text-center text-muted-foreground font-medium">
                        {idx + 1}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {a.unitBrand?.unit?.title || 'Đơn vị ẩn danh'}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{a.title}</div>
                        {a.content && (
                          <div className="text-xs text-muted-foreground line-clamp-1 max-w-xs">{a.content}</div>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{formatDate(a.expectedDate)}</TableCell>
                      <TableCell className="font-semibold text-primary whitespace-nowrap">
                        {formatCurrency(a.estimatedBudget)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge variant="warning">Đang chờ duyệt</Badge>
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button variant="success" size="sm" onClick={() => handleAction(a.id, 'approve')}>
                            <Check className="h-3.5 w-3.5" />
                            Duyệt
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive hover:bg-red-50"
                            onClick={() => handleAction(a.id, 'reject')}
                          >
                            <X className="h-3.5 w-3.5" />
                            Từ chối
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityApproval;
