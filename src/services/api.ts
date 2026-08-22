// The source Android project has no backend — every screen renders from
// hardcoded sample state (see its README: "No API keys, no backend"). This
// client mirrors that: it resolves against local data today, but every call
// is async and shaped like a real request so wiring an actual API later is a
// one-file change.
//
// To connect a real backend, set VITE_API_BASE_URL (see .env.example) and
// replace each function body with a `request()` call — the signatures
// already match what a REST/GraphQL layer would return.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** Generic fetch helper, ready for use once a real API_BASE_URL is configured. */
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError('No API configured — running in local-only demo mode.');
  }
  if (!navigator.onLine) {
    throw new ApiError('No internet connection.');
  }

  const token = localStorage.getItem('moneyai:auth_token');

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {})
    }
  });

  if (!res.ok) {
    throw new ApiError(`Request failed: ${res.statusText}`, res.status);
  }
  return (await res.json()) as T;
}

export const isBackendConfigured = Boolean(API_BASE_URL);
