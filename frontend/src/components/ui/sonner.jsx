import { Toaster as Sonner } from 'sonner';

const Toaster = (props) => {
  return (
    <Sonner
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: 'font-sans rounded-xl border border-border shadow-lg',
          title: 'text-sm font-medium',
          description: 'text-xs text-muted-foreground',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
