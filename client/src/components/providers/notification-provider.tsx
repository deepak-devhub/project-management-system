'use client';

import React from 'react';
import { Alert } from '../ui/alert';
import { ConfirmationModal } from '../ui/confirmation-modal';
import { useNotificationStore } from '@/hooks/useNotification';
import { useConfirmationStore } from '@/hooks/useConfirmation';

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const notifications = useNotificationStore((state) => state.notifications);
  const removeNotification = useNotificationStore(
    (state) => state.removeNotification
  );
  const dialog = useConfirmationStore((state) => state.dialog);
  const isLoading = useConfirmationStore((state) => state.isLoading);

  React.useEffect(() => {
    if (dialog) {
      console.log('📍 Modal should be visible:', dialog.title);
    }
  }, [dialog]);

  React.useEffect(() => {
    console.log('🔔 Notifications changed:', notifications.length, notifications);
  }, [notifications]);

  return (
    <>
      {children}

      {/* Notifications Container */}
      <div style={{
        position: 'fixed',
        top: '16px',
        right: '16px',
        zIndex: 9999,
        maxWidth: '420px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        pointerEvents: 'none',
      }}>
        {notifications.map((notification) => (
          <div
            key={notification.id}
            style={{ pointerEvents: 'auto' }}
          >
            <Alert
              variant={notification.variant}
              title={notification.title}
              onClose={() => removeNotification(notification.id)}
              dismissible={notification.dismissible !== false}
            >
              {notification.message}
            </Alert>
          </div>
        ))}
      </div>

      {/* Confirmation Modal */}
      {dialog && (
        <ConfirmationModal
          isOpen={true}
          title={dialog.title}
          message={dialog.message}
          confirmText={dialog.confirmText}
          cancelText={dialog.cancelText}
          isDestructive={dialog.isDestructive}
          isLoading={isLoading}
          onConfirm={dialog.onConfirm}
          onCancel={dialog.onCancel}
        />
      )}
    </>
  );
};
