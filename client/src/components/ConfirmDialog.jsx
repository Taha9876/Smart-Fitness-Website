import { useState, useCallback, createContext, useContext } from 'react';
import { AlertTriangle, X } from 'lucide-react';

const ConfirmContext = createContext(null);

export function useConfirm() {
  return useContext(ConfirmContext);
}

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);

  const confirm = useCallback((message, title) => {
    return new Promise((resolve) => {
      setState({ message, title: title || 'Confirm', resolve });
    });
  }, []);

  const handleConfirm = () => {
    state?.resolve(true);
    setState(null);
  };

  const handleCancel = () => {
    state?.resolve(false);
    setState(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {state && (
        <div className="modal-overlay" onClick={handleCancel} style={{ zIndex: 10001 }}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={20} color="var(--accent-warning)" />
                {state.title}
              </h2>
              <button className="modal-close" onClick={handleCancel}><X size={18} /></button>
            </div>
            <div style={{ padding: '16px 0', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              {state.message}
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={handleCancel} style={{ flex: 1 }}>Cancel</button>
              <button className="btn btn-danger" onClick={handleConfirm} style={{ flex: 1 }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}
