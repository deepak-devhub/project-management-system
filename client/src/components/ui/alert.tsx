import React from 'react';
import { AlertCircle, CheckCircle, AlertTriangle, Info, X } from 'lucide-react';

interface AlertProps {
  children: React.ReactNode;
  variant?: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  className?: string;
  onClose?: () => void;
  dismissible?: boolean;
}

export const Alert: React.FC<AlertProps> = ({
  children,
  variant = 'info',
  title,
  className = '',
  onClose,
  dismissible = true
}) => {
  const handleClose = () => {
    onClose?.();
  };

  const icons = {
    success: <CheckCircle size={20} style={{ color: '#22c55e' }} />,
    error: <AlertCircle size={20} style={{ color: '#ef4444' }} />,
    warning: <AlertTriangle size={20} style={{ color: '#eab308' }} />,
    info: <Info size={20} style={{ color: '#3b82f6' }} />,
  };

  const bgColors = {
    success: '#dcfce7',
    error: '#fee2e2',
    warning: '#fef3c7',
    info: '#dbeafe',
  };

  const borderColors = {
    success: '#86efac',
    error: '#fca5a5',
    warning: '#fde047',
    info: '#93c5fd',
  };

  const textColors = {
    success: '#166534',
    error: '#991b1b',
    warning: '#854d0e',
    info: '#1e40af',
  };

  const titleColors = {
    success: '#15803d',
    error: '#b91c1c',
    warning: '#92400e',
    info: '#1e3a8a',
  };

  return (
    <div
      style={{
        display: 'flex',
        gap: '0.75rem',
        padding: '0.75rem',
        borderRadius: '0.375rem',
        border: `1px solid ${borderColors[variant]}`,
        backgroundColor: bgColors[variant],
        width: '100%',
      }}
    >
      {icons[variant]}
      <div style={{ flex: 1 }}>
        {title && (
          <h4 style={{ fontWeight: '600', color: titleColors[variant], margin: '0 0 0.125rem 0', fontSize: '0.75rem' }}>
            {title}
          </h4>
        )}
        <p style={{ color: textColors[variant], margin: 0, fontSize: '0.75rem' }}>
          {children}
        </p>
      </div>
      {dismissible && (
        <button
          onClick={handleClose}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
            color: '#9ca3af',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#6b7280';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#9ca3af';
          }}
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
};
