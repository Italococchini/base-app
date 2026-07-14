import fpPromise from '@fingerprintjs/fingerprintjs';

let fpCache: string | null = null;

export const getFingerprint = async (): Promise<string> => {
  if (fpCache) return fpCache;
  const fp = await fpPromise.load();
  const result = await fp.get();
  fpCache = result.visitorId;
  return fpCache;
};
