type SubscriptionCallback<T> = (value: T) => void;

const subscriptions = new Map<string, Set<SubscriptionCallback<unknown>>>();
let isListenerAttached = false;

export function subscribe<T>(key: string, callback: SubscriptionCallback<T>): () => void {
  if (!import.meta.client) {
    return () => {};
  }

  let callbacks = subscriptions.get(key);

  if (!callbacks) {
    callbacks = new Set<SubscriptionCallback<unknown>>();
    subscriptions.set(key, callbacks);
  }

  callbacks.add(callback as SubscriptionCallback<unknown>);

  if (!isListenerAttached) {
    window.addEventListener('storage', storageEventHandler);
    isListenerAttached = true;
  }

  return () => {
    if (!import.meta.client) {
      return;
    }

    const callbacks = subscriptions.get(key);

    if (!callbacks) {
      return;
    }

    callbacks.delete(callback as SubscriptionCallback<unknown>);

    if (callbacks.size === 0) {
      subscriptions.delete(key);
    }

    if (subscriptions.size === 0 && isListenerAttached) {
      window.removeEventListener('storage', storageEventHandler);
      isListenerAttached = false;
    }
  };
}

function storageEventHandler(event: StorageEvent) {
  const { key, newValue } = event;

  if (!key) {
    return;
  }

  const callbacks = subscriptions.get(key);

  if (!callbacks) {
    return;
  }

  if (newValue === null) {
    callbacks.forEach(callback => {
      callback(null);
    });

    return;
  }

  try {
    const parsed = JSON.parse(newValue);
    callbacks.forEach(callback => {
      callback(parsed);
    });
  } catch (error) {
    console.error('Ошибка парсинга localStorage', error);
  }
}
