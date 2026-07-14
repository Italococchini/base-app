import { getFingerprint } from './fingerprint';

export async function fetchApi(url: string, options: RequestInit = {}) {
  const fp = await getFingerprint();
  const headers = {
    ...options.headers,
    'x-device-fingerprint': fp,
  };
  return fetch(url, { ...options, headers });
}
