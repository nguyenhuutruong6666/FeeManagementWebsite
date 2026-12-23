import { AlertTriangle, Info, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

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
    <AlertDialog open={isOpen} onOpenChange={(open) => { if (!open) toggle(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${config.iconBg}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="space-y-1.5">
              <AlertDialogTitle>{title}</AlertDialogTitle>
              <AlertDialogDescription>{message}</AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={toggle}>{cancelText}</AlertDialogCancel>
          <AlertDialogAction variant={config.btnVariant} onClick={onConfirm}>
            {confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ConfirmModal;
