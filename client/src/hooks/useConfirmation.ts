import { create } from 'zustand';

export interface ConfirmationDialog {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

interface ConfirmationStore {
  dialog: ConfirmationDialog | null;
  isLoading: boolean;
  openConfirmation: (dialog: ConfirmationDialog) => void;
  closeConfirmation: () => void;
  setLoading: (loading: boolean) => void;
}

export const useConfirmationStore = create<ConfirmationStore>((set) => ({
  dialog: null,
  isLoading: false,

  openConfirmation: (dialog) => {
    set({ dialog, isLoading: false });
  },

  closeConfirmation: () => {
    set({ dialog: null, isLoading: false });
  },

  setLoading: (loading) => {
    set({ isLoading: loading });
  },
}));

// Helper hook for using confirmation modal
export const useConfirmation = () => {
  const { openConfirmation, closeConfirmation, setLoading } =
    useConfirmationStore();

  return {
    confirm: async (options: Omit<ConfirmationDialog, 'onCancel'>) => {
      console.log('🔔 Confirmation dialog opened:', options.title);
      return new Promise<boolean>((resolve) => {
        openConfirmation({
          ...options,
          onConfirm: async () => {
            try {
              setLoading(true);
              await options.onConfirm();
              resolve(true);
            } catch (error) {
              console.error('Confirmation action failed:', error);
              resolve(false);
            } finally {
              setLoading(false);
              closeConfirmation();
            }
          },
          onCancel: () => {
            resolve(false);
            closeConfirmation();
          },
        });
      });
    },
  };
};
