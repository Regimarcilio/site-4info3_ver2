const STORAGE_KEY = 'garagem.apiBase';

export const DEFAULT_API_BASE = 'http://localhost:3000';

export function getApiBase() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return (stored || DEFAULT_API_BASE).replace(/\/+$/, '');
}

export function setApiBase(value) {
  const clean = String(value || '').trim().replace(/\/+$/, '');
  if (!clean) {
    localStorage.removeItem(STORAGE_KEY);
    return DEFAULT_API_BASE;
  }
  localStorage.setItem(STORAGE_KEY, clean);
  return clean;
}

export function isDefaultApiBase() {
  return getApiBase() === DEFAULT_API_BASE;
}
