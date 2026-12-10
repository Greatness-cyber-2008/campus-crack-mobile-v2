import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { randomUuid } from '@/lib/uuid';

const DEVICE_ID_KEY = 'campuscrack.device_id';

let cachedDeviceId: string | null = null;

async function readDeviceId(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(DEVICE_ID_KEY) : null;
  }
  return SecureStore.getItemAsync(DEVICE_ID_KEY);
}

async function writeDeviceId(value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(DEVICE_ID_KEY, value);
    }
    return;
  }
  await SecureStore.setItemAsync(DEVICE_ID_KEY, value);
}

/**
 * Returns a persistent random device ID stored in expo-secure-store (or localStorage on web).
 */
export async function getOrCreateDeviceId(): Promise<string> {
  if (cachedDeviceId) {
    return cachedDeviceId;
  }

  const existing = await readDeviceId();
  if (existing) {
    cachedDeviceId = existing;
    return existing;
  }

  const created = randomUuid();
  await writeDeviceId(created);
  cachedDeviceId = created;
  return created;
}
