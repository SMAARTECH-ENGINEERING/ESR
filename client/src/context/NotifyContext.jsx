import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';
import { NOTIFY_AUTO_HIDE_MS } from '../config/appConfig';

// App-wide toast messages: const notify = useNotify(); notify.success('Saved');
const NotifyContext = createContext(null);

export const useNotify = () => useContext(NotifyContext);

export function NotifyProvider({ children }) {
  // `open` is separate from the content so the message stays rendered while closing
  const [toast, setToast] = useState({ severity: 'info', message: '', key: 0 });
  const [open, setOpen] = useState(false);

  const show = useCallback((severity, message) => {
    setToast({ severity, message, key: Date.now() });
    setOpen(true);
  }, []);

  const notify = useMemo(() => ({
    success: (m) => show('success', m),
    error: (m) => show('error', m),
    info: (m) => show('info', m),
    warning: (m) => show('warning', m),
  }), [show]);

  const handleClose = (_, reason) => {
    if (reason !== 'clickaway') setOpen(false);
  };

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <Snackbar
        key={toast.key}
        open={open}
        autoHideDuration={NOTIFY_AUTO_HIDE_MS}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} variant="filled" onClose={handleClose} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </NotifyContext.Provider>
  );
}
