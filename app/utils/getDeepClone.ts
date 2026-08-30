import { toRaw } from 'vue';

export function getDeepClone<T>(data: T): T {
  return structuredClone(toRaw(data));
}
