export function useLocalStorage() {
  const getItem = <T>(key: string, defaultValue: T): T => {
    if (!import.meta.client) return defaultValue;

    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        return JSON.parse(raw) as T;
      }
    } catch (e) {
      console.error(`Ошибка чтения ключа "${key}":`, e);
    }

    return defaultValue;
  };

  const setItem = <T>(key: string, value: T): boolean => {
    if (!import.meta.client) return false;

    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error(`Ошибка записи ключа "${key}":`, e);
      return false;
    }
  };

  const removeItem = (key: string): void => {
    if (!import.meta.client) return;

    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error(`Ошибка удаления ключа "${key}":`, e);
    }
  };

  const clear = (): void => {
    if (!import.meta.client) return;

    try {
      localStorage.clear();
    } catch (e) {
      console.error(`Ошибка очистки localStorage:`, e);
    }
  };

  return {
    getItem,
    setItem,
    removeItem,
    clear,
  };
}
