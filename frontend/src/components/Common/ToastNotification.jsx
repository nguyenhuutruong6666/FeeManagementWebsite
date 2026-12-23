import { toast as sonnerToast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';

export const ToastProvider = ({ children }) => {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
};

const toastApi = {
  success: (message, duration = 3500) => sonnerToast.success(message, { duration }),
  error: (message, duration = 4000) => sonnerToast.error(message, { duration }),
  info: (message, duration = 3500) => sonnerToast.info(message, { duration }),
  warning: (message, duration = 3500) => sonnerToast.warning(message, { duration }),
};

export const useToast = () => ({ toast: toastApi });

export default Toaster;
