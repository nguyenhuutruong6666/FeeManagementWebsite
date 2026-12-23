import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Building2, Edit3, KeyRound, User, CreditCard, Calendar, Shield } from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import { formatDate, getGenderLabel } from '../../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { PageHeader } from '@/components/ui/page-header';

const Profile = () => {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/me');
        if (res.success) setProfile(res.data);
      } catch (error) {
        console.error('Failed to load profile', error);
      }
    };
    fetchProfile();
  }, []);

  if (!profile) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">
        Đang tải thông tin tài khoản...
      </div>
    );
  }

  const initials = (profile.fullName || 'U')
    .split(' ')
    .map((w) => w[0])
    .slice(-2)
    .join('')
    .toUpperCase();

  const detailItems = [
    { label: 'Tên đăng nhập', value: profile.userName, icon: User },
    { label: 'Địa chỉ Email', value: profile.email, icon: Mail },
    { label: 'CCCD / MSSV', value: profile.identifyCard || 'Chưa cập nhật', icon: CreditCard },
    { label: 'Giới tính', value: getGenderLabel(profile.gender), icon: User },
    { label: 'Ngày sinh', value: formatDate(profile.birthDate), icon: Calendar },
    { label: 'Ngày vào Đoàn', value: formatDate(profile.joinDate), icon: Calendar },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Thông tin tài khoản"
        description="Quản lý hồ sơ cá nhân và cài đặt bảo mật của bạn"
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/profile/changepassword">
                <KeyRound className="h-4 w-4" />
                Đổi mật khẩu
              </Link>
            </Button>
            <Button asChild>
              <Link to={`/users/edit/${user?.userId}`}>
                <Edit3 className="h-4 w-4" />
                Chỉnh sửa hồ sơ
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="pt-6 flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary text-2xl font-bold border-2 border-primary/20">
              {initials}
            </div>
            <h2 className="mt-4 text-lg font-bold text-foreground">{profile.fullName}</h2>
            <p className="text-sm text-muted-foreground">{profile.roleName || 'Đoàn viên'}</p>

            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {profile.isAdmin === 1 && (
                <Badge variant="default">
                  <Shield className="h-3 w-3" />
                  Quản trị viên
                </Badge>
              )}
              <Badge variant="secondary">{profile.unitBrand?.brand?.title || 'Khối'}</Badge>
            </div>

            <Separator className="my-5" />

            <div className="w-full space-y-3 text-left text-sm">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate text-foreground">{profile.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Building2 className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate text-foreground">
                  {profile.unitBrand?.unit?.title || 'Chưa cập nhật đơn vị'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Chi tiết hồ sơ</CardTitle>
            <CardDescription>Thông tin cá nhân được lưu trữ trên hệ thống quản lý đoàn phí</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {detailItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-1"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <Icon className="h-3.5 w-3.5" />
                      {item.label}
                    </div>
                    <div className="text-sm font-semibold text-foreground">{item.value}</div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
