import { tokenStore } from './api.js';

const EMAIL_KEY = 'garagem.email';

function base64UrlToJson(part) {
  const normalized = part.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function decodeToken(token) {
  try {
    const [, payload] = String(token).split('.');
    if (!payload) return null;
    return base64UrlToJson(payload);
  } catch {
    return null;
  }
}

export function getSession() {
  const token = tokenStore.get();
  if (!token) return null;

  const payload = decodeToken(token);
  if (!payload || !payload.email) {
    tokenStore.clear();
    return null;
  }

  const expiresAt = payload.exp ? payload.exp * 1000 : null;
  if (expiresAt && Date.now() >= expiresAt) {
    tokenStore.clear();
    return null;
  }

  return {
    token,
    id: payload.id || null,
    email: payload.email,
    admin: Boolean(payload.admin),
    expiresAt,
  };
}

export function logout() {
  tokenStore.clear();
}

export function rememberEmail(email) {
  if (email) localStorage.setItem(EMAIL_KEY, email);
}

export function getRememberedEmail() {
  return localStorage.getItem(EMAIL_KEY) || '';
}

export function displayName(session) {
  if (!session?.email) return 'Usuário';
  return session.email.split('@')[0];
}
