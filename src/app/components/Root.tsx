import { Outlet } from "react-router";
import { Toaster } from 'sonner';

export const Root = () => {
  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors-theme" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Outlet />
      <Toaster 
        position="top-center"
        duration={2000}
        toastOptions={{
          style: { 
            background: 'var(--surface-panel)', 
            color: 'var(--text-primary)', 
            fontSize: '12px', 
            padding: '8px 12px', 
            borderRadius: '4px',
            border: 'none',
            fontFamily: "'DM Sans', sans-serif",
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }
        }} 
      />
    </div>
  );
};