"use client";

import { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

type ToastType = "success" | "error";
type Toast = { id: number; message: string; type: ToastType; leaving: boolean };
type ToastCtx = { addToast: (message: string, type?: ToastType) => void };

const ToastContext = createContext<ToastCtx>({ addToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [mounted, setMounted] = useState(false);
  const nextId = useRef(0);

  useEffect(() => { setMounted(true); }, []);

  const addToast = useCallback((message: string, type: ToastType = "success") => {
    const id = nextId.current++;
    setToasts((t) => [...t, { id, message, type, leaving: false }]);
    setTimeout(() => {
      setToasts((t) => t.map((x) => x.id === id ? { ...x, leaving: true } : x));
    }, 2700);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {mounted && createPortal(
        <div style={{
          position: "fixed",
          bottom: "1.5rem",
          right: "1.5rem",
          zIndex: 99999,
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem",
          pointerEvents: "none",
        }}>
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} />
          ))}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
}

function ToastItem({ toast }: { toast: { message: string; type: ToastType; leaving: boolean } }) {
  const [visible, setVisible] = useState(false);
  const isSuccess = toast.type === "success";

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const shown = visible && !toast.leaving;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.625rem",
        padding: "0.75rem 1rem",
        borderRadius: "0.875rem",
        background: "#ffffff",
        border: `1px solid ${isSuccess ? "#a7f3d0" : "#fecaca"}`,
        boxShadow: "0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)",
        minWidth: "220px",
        maxWidth: "320px",
        pointerEvents: "auto",
        opacity: shown ? 1 : 0,
        transform: shown ? "translateX(0)" : "translateX(1rem)",
        transition: "opacity 0.25s ease, transform 0.25s ease",
      }}
    >
      <div style={{
        width: "1.5rem",
        height: "1.5rem",
        borderRadius: "50%",
        background: isSuccess ? "#d1fae5" : "#fee2e2",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}>
        {isSuccess ? (
          <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="#059669" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="#ef4444" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        )}
      </div>
      <span style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-primary)", flex: 1 }}>
        {toast.message}
      </span>
    </div>
  );
}
