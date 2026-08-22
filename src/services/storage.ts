// Thin typed wrapper around localStorage. The Android build keeps everything
// in ephemeral Compose state (see the source README); on the web we persist
// the same shapes to localStorage so a refresh doesn't lose chat history or
// today's transactions. Swap this module for an IndexedDB-backed store if the
// dataset grows past what localStorage comfortably holds.

const PREFIX = 'moneyai:';

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage can fail in private-browsing/quota-exceeded situations —
    // the app still works, it just won't persist across reloads.
  }
}

export function clearStorage(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* no-op */
  }
}
