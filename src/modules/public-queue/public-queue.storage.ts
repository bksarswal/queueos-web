const STORAGE_PREFIX = 'queueos_token_proof:';

export interface StoredTokenProof {
  tokenId: string;
  phone?: string;
  join_code?: string;
}

export const saveTokenProof = (proof: StoredTokenProof): void => {
  if (typeof window === 'undefined') {
    return;
  }
  const keysToRemove: string[] = [];
  for (let i = 0; i < window.sessionStorage.length; i += 1) {
    const k = window.sessionStorage.key(i);
    if (k && k.startsWith(STORAGE_PREFIX)) {
      keysToRemove.push(k);
    }
  }
  for (const k of keysToRemove) {
    window.sessionStorage.removeItem(k);
  }
  window.sessionStorage.setItem(
    `${STORAGE_PREFIX}${proof.tokenId}`,
    JSON.stringify(proof),
  );
};

export const getTokenProof = (tokenId: string): StoredTokenProof | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${tokenId}`);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as StoredTokenProof;
  }
  catch
  {
    window.sessionStorage.removeItem(`${STORAGE_PREFIX}${tokenId}`);
    return null;
  }
};

export const clearTokenProof = (tokenId: string): void => {
  if (typeof window === 'undefined') {
    return;
  }
  window.sessionStorage.removeItem(`${STORAGE_PREFIX}${tokenId}`);
};
