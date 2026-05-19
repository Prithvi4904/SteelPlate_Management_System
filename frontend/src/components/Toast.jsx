import React, { createContext, useContext, useState, useCallback, useRef } from "react";

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    // Clear any existing timer to prevent premature hiding
    if (timerRef.current) clearTimeout(timerRef.current);
    
    setToast({ message, type });

    timerRef.current = setTimeout(() => {
      setToast(null);
      timerRef.current = null;
    }, 4000); // Increased to 4s for better readability
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && (
        <div 
          className="global-toast"
          style={{
            position: 'fixed',
            top: '30px',
            left: '50%',
            transform: 'translate3d(-50%, 0, 0)',
            background: toast.type === 'success' ? '#2ecc71' : '#e74c3c',
            color: 'white',
            padding: '16px 32px',
            borderRadius: '12px',
            boxShadow: '0 12px 32px rgba(0,0,0,0.3)',
            zIndex: 100000, // Absolute top
            fontWeight: '600',
            fontSize: '1rem',
            textAlign: 'center',
            minWidth: '320px',
            pointerEvents: 'none',
            animation: 'toast-in 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
          }}
        >
          <span style={{ marginRight: '10px' }}>{toast.type === 'success' ? '✅' : '⚠️'}</span>
          {toast.message}
        </div>
      )}
      <style>
        {`
          @keyframes toast-in {
            from { opacity: 0; transform: translate3d(-50%, -40px, 0); }
            to { opacity: 1; transform: translate3d(-50%, 0, 0); }
          }
        `}
      </style>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}
