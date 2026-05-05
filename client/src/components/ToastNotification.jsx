import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { X, Bell, MessageCircle, Calendar, CheckCircle, AlertCircle } from 'lucide-react';

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

const TOAST_DURATION = 5000;

const iconMap = {
  message: MessageCircle,
  appointment: Calendar,
  success: CheckCircle,
  error: AlertCircle,
  info: Bell,
};

const colorMap = {
  message: '#6366f1',
  appointment: '#10b981',
  success: '#10b981',
  error: '#ef4444',
  info: '#f59e0b',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toast) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, ...toast }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, toast.duration || TOAST_DURATION);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="toast-container">
        {toasts.map(toast => {
          const Icon = iconMap[toast.type] || Bell;
          const color = colorMap[toast.type] || '#6366f1';
          return (
            <div key={toast.id} className="toast-item" style={{ borderLeftColor: color }}>
              <div className="toast-icon" style={{ background: `${color}15`, color }}>
                <Icon size={18} />
              </div>
              <div className="toast-content">
                {toast.title && <div className="toast-title">{toast.title}</div>}
                <div className="toast-message">{toast.message}</div>
              </div>
              <button className="toast-close" onClick={() => removeToast(toast.id)}>
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
