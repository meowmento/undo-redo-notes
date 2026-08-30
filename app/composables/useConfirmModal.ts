import { reactive } from 'vue';

export interface ConfirmOptions {
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  isConfirmDanger?: boolean;
}

interface ConfirmState {
  isOpen: boolean;
  options: ConfirmOptions;
  resolveFn: ((value: boolean) => void) | null;
}

const state = reactive<ConfirmState>({
  isOpen: false,
  options: {},
  resolveFn: null,
});

export function useConfirmModal() {
  const confirm = (options: ConfirmOptions): Promise<boolean> => {
    state.options = {
      confirmText: 'Подтвердить',
      cancelText: 'Отмена',
      isConfirmDanger: true,
      ...options,
    };
    state.isOpen = true;

    return new Promise<boolean>(resolve => {
      state.resolveFn = resolve;
    });
  };

  const resolve = (result: boolean) => {
    state.isOpen = false;
    if (state.resolveFn) {
      state.resolveFn(result);
      state.resolveFn = null;
    }
  };

  return {
    state,
    confirm,
    resolve,
  };
}
