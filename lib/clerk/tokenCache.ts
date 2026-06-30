import * as SecureStore from 'expo-secure-store';

/**
 * Clerk token cache backed by expo-secure-store.
 * Keys are namespaced with the `clerk-token-` prefix so they never collide
 * with other secure values (Stripe secrets, etc.) stored on the device.
 */
const KEY_PREFIX = 'clerk-token-';

export const tokenCache = {
  async getToken(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(KEY_PREFIX + key);
    } catch (err) {
      console.warn('Clerk tokenCache.getToken error:', err);
      return null;
    }
  },

  async saveToken(key: string, token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(KEY_PREFIX + key, token);
    } catch (err) {
      console.warn('Clerk tokenCache.saveToken error:', err);
    }
  },

  async clearToken(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(KEY_PREFIX + key);
    } catch (err) {
      console.warn('Clerk tokenCache.clearToken error:', err);
    }
  },
};
