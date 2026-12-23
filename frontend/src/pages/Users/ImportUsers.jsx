import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, Download, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import { userService } from '../../services/userService';
import { useToast } from '../../components/Common/ToastNotification';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/ui/page-header';

const SAMPLE_CSV = `userName,fullName,email,password,roleName,unitId,identifyCard,gender
sv_demo_01,Nguyễn Văn Demo,svdemo01@hnue.edu.vn,123456,Đoàn viên,5,725105901,1
sv_demo_02,Trần Thị Demo,svdemo02@hnue.edu.vn,123456,Đoàn viên,5,725105902,0`;

const ImportUsers = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [parsedUsers, setParsedUsers] = useState([]);
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleDownloadSample = () => {
    const blob = new Blob(['\uFEFF' + SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mau_import_nguoi_dung.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setResult(null);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = String(ev.target?.result || '').trim();
        if (file.name.endsWith('.json')) {
          const data = JSON.parse(text);
          if (Array.isArray(data)) {
            setParsedUsers(data);
            return;
          }
        }
        const lines = text.split(/\r?\n/).filter(Boolean);
        if (lines.length < 2) {
          toast.warning('File CSV không có dữ liệu.');
          setParsedUsers([]);
          return;
        }
        const headers = lines[0].replace(/^\uFEFF/, '').split(',').map((h) => h.trim());
        const rows = lines.slice(1).map((line) => {
          const cols = line.split(',').map((c) => c.trim());
          const obj = {};
          headers.forEach((h, idx) => {
            if (cols[idx] !== undefined && cols[idx] !== '') obj[h] = cols[idx];
          });
          return obj;
        });
        setParsedUsers(rows.filter((r) => r.userName && r.email));
      } catch {
        toast.error('Không thể đọc file. Vui lòng kiểm tra định dạng CSV hoặc JSON.');
        setParsedUsers([]);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (parsedUsers.length === 0) {
      toast.warning('Vui lòng chọn file có dữ liệu hợp lệ trước khi import.');
      return;
    }
    setLoading(true);
    try {
      const res = await userService.import(parsedUsers);
      if (res.success) {
        setResult(res.data);
        toast.success(res.message || 'Import người dùng hoàn tất!');
      }
    } catch (err) {
      toast.error(err.message || 'Lỗi khi import người dùng.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nhập danh sách người dùng"
        description="Thêm nhanh nhiều tài khoản cùng lúc từ tệp CSV hoặc JSON"
        actions={
          <>
            <Button variant="outline" onClick={handleDownloadSample}>
              <Download className="h-4 w-4" />
              Tải file mẫu CSV
            </Button>
            <Button variant="outline" asChild>
              <Link to="/users">
                <ArrowLeft className="h-4 w-4" />
                Quay lại
              </Link>
            </Button>
          </>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Tải tệp dữ liệu</CardTitle>
          <CardDescription>
            Hỗ trợ định dạng <code>.csv</code> (UTF-8) hoặc <code>.json</code> với các cột:
            userName, fullName, email, password, roleName, unitId, identifyCard, gender.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 p-8 text-center cursor-pointer hover:bg-muted/50 transition-colors">
              <FileSpreadsheet className="h-10 w-10 text-primary mb-2" />
              <span className="text-sm font-medium text-foreground">
                {fileName || 'Nhấn để chọn tệp CSV hoặc JSON'}
              </span>
              <span className="text-xs text-muted-foreground mt-1">
                {parsedUsers.length > 0 ? `Đã đọc ${parsedUsers.length} dòng hợp lệ` : 'Tối đa 500 tài khoản mỗi lần'}
              </span>
              <input type="file" accept=".csv,.json" className="hidden" onChange={handleFileChange} />
            </label>

            {parsedUsers.length > 0 && (
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12 text-center">STT</TableHead>
                      <TableHead>Username</TableHead>
                      <TableHead>Họ tên</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Vai trò</TableHead>
                      <TableHead>Unit ID</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedUsers.slice(0, 5).map((u, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="text-center text-muted-foreground font-medium">{idx + 1}</TableCell>
                        <TableCell className="font-medium">{u.userName}</TableCell>
                        <TableCell>{u.fullName}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>{u.roleName || 'Đoàn viên'}</TableCell>
                        <TableCell>{u.unitId || '---'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {parsedUsers.length > 5 && (
                  <p className="px-4 py-2 text-xs text-muted-foreground border-t">
                    ... và {parsedUsers.length - 5} dòng khác.
                  </p>
                )}
              </div>
            )}

            {result && (
              <Alert variant={result.failed === 0 ? 'success' : 'warning'}>
                {result.failed === 0 ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                <div>
                  <AlertTitle>
                    Kết quả Import: {result.success} thành công / {result.failed} thất bại
                  </AlertTitle>
                  {result.errors?.length > 0 && (
                    <AlertDescription className="mt-1 space-y-1">
                      {result.errors.slice(0, 5).map((e, idx) => (
                        <div key={idx} className="text-xs">
                          • <strong>{e.row}</strong>: {e.error}
                        </div>
                      ))}
                    </AlertDescription>
                  )}
                </div>
              </Alert>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => navigate('/users')}>
                Hủy bỏ
              </Button>
              <Button type="submit" disabled={loading || parsedUsers.length === 0}>
                <Upload className="h-4 w-4" />
                {loading ? 'Đang xử lý...' : `Import ${parsedUsers.length} người dùng`}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ImportUsers;
