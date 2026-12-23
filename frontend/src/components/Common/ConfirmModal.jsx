import { AlertTriangle, Info, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

const VARIANT_CONFIG = {
  danger: {
    Icon: Trash2,
    iconBg: 'bg-red-100 text-red-600',
    btnVariant: 'destructive',
  },
  warning: {
    Icon: AlertTriangle,
    iconBg: 'bg-amber-100 text-amber-600',
    btnVariant: 'warning',
  },
  info: {
    Icon: Info,
    iconBg: 'bg-sky-100 text-sky-600',
    btnVariant: 'default',
  },
};

const ConfirmModal = ({
  isOpen,
  toggle,
  title,
  message,
  onConfirm,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  variant = 'danger',
}) => {
  const config = VARIANT_CONFIG[variant] || VARIANT_CONFIG.danger;
  const Icon = config.Icon;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) toggle(); }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${config.iconBg}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription className="pt-1 leading-relaxed">{message}</DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <DialogFooter className="mt-2">
          <Button type="button" variant="outline" onClick={toggle}>
            {cancelText}
          </Button>
          <Button type="button" variant={config.btnVariant} onClick={onConfirm}>
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmModal;
