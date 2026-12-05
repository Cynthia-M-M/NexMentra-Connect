const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
const accessTokenKey = 'nexmentra_access_token';

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = localStorage.getItem(accessTokenKey);
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(new URL(path, apiBaseUrl), {
    ...init,
    headers,
  });
  const body: unknown = response.status === 204 ? undefined : await response.json();

  if (!response.ok) {
    const message =
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof body.message === 'string'
        ? body.message
        : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return body as T;
}

export const accessTokenStorageKey = accessTokenKey;
