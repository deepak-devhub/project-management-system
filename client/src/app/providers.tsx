'use client';

import { ReactNode } from 'react';
import { NotificationProvider } from '@/components/providers/notification-provider';

export function Providers({ children }: { children: ReactNode }) {
  return <NotificationProvider>{children}</NotificationProvider>;
}
