import { Link } from 'react-router-dom';
import { Menu, Building2 } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const Header = ({ onOpenSidebar }) => {
  const { user } = useAuthStore();

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((w) => w[0])
    .slice(-2)
    .join('')
    .toUpperCase();

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 z-30 h-16 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex h-full w-full max-w-7xl mx-auto items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onOpenSidebar}
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-2 text-sm text-muted-foreground min-w-0">
            <Building2 className="h-4 w-4 shrink-0 text-primary hidden sm:block" />
            <span className="truncate font-semibold sm:font-medium text-foreground text-sm">
              {user?.unitBrand?.unit?.title || 'Đoàn phí HNUE'}
            </span>
            {user?.unitBrand?.brand?.title && (
              <Badge variant="secondary" className="hidden md:inline-flex shrink-0">
                {user.unitBrand.brand.title}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {user && (
            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-full border border-border bg-card py-1 pl-1.5 pr-3 hover:bg-accent transition-colors"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {initials}
              </div>
              <div className="hidden sm:flex flex-col text-left leading-tight">
                <span className="text-xs font-semibold text-foreground">{user.fullName}</span>
                <span className="text-[11px] text-muted-foreground">{user.roleName || 'Đoàn viên'}</span>
              </div>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
