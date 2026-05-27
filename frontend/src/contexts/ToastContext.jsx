import React, { createContext, useContext, useState, useCallback } from 'react';
import { Snackbar, Alert, Slide } from '@mui/material';

const ToastContext = createContext(null);

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within ToastProvider');
    return ctx;
};

function SlideUp(props) {
    return <Slide {...props} direction="up" />;
}

export const ToastProvider = ({ children }) => {
    const [queue, setQueue] = useState([]);
    const [current, setCurrent] = useState(null);
    const [open, setOpen] = useState(false);

    const showNext = useCallback(() => {
        setQueue((prev) => {
            if (prev.length > 0) {
                const [next, ...rest] = prev;
                setCurrent(next);
                setOpen(true);
                return rest;
            }
            return prev;
        });
    }, []);

    const toast = useCallback((message, severity = 'success', duration = 3000) => {
        const item = { message, severity, duration, key: Date.now() };
        setQueue((prev) => {
            if (!open) {
                setCurrent(item);
                setOpen(true);
                return prev;
            }
            return [...prev, item];
        });
    }, [open]);

    const handleClose = (_, reason) => {
        if (reason === 'clickaway') return;
        setOpen(false);
    };

    const handleExited = () => {
        setCurrent(null);
        showNext();
    };

    const api = {
        success: (msg) => toast(msg, 'success'),
        error: (msg) => toast(msg, 'error'),
        info: (msg) => toast(msg, 'info'),
        warning: (msg) => toast(msg, 'warning'),
        toast,
    };

    return (
        <ToastContext.Provider value={api}>
            {children}
            {current && (
                <Snackbar
                    key={current.key}
                    open={open}
                    autoHideDuration={current.duration}
                    onClose={handleClose}
                    TransitionProps={{ onExited: handleExited }}
                    TransitionComponent={SlideUp}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                >
                    <Alert
                        onClose={handleClose}
                        severity={current.severity}
                        variant="filled"
                        elevation={6}
                        sx={{ width: '100%', borderRadius: 2 }}
                    >
                        {current.message}
                    </Alert>
                </Snackbar>
            )}
        </ToastContext.Provider>
    );
};
