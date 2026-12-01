import { getApiBase } from './config.js';

const TOKEN_KEY = 'garagem.token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(message, status = 0, body = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

function describe(payload, fallback) {
  if (typeof payload === 'string' && payload.trim()) return payload.trim();
  if (payload && typeof payload === 'object') {
    return payload.erro || payload.mensagem || payload.message || fallback;
  }
  return fallback;
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(getApiBase() + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      `Não foi possível falar com a API em ${getApiBase()}. Confira se o backend está no ar e se a URL está correta.`,
      0
    );
  }

  const raw = await response.text();
  let payload = null;
  if (raw) {
    try {
      payload = JSON.parse(raw);
    } catch {
      payload = raw;
    }
  }

  if (!response.ok) {
    const message = describe(payload, `A API respondeu ${response.status}.`);
    const expirado = response.status === 401 || /token/i.test(message);

    if (expirado && auth) {
      window.dispatchEvent(
        new CustomEvent('api:unauthorized', { detail: { message } })
      );
    }

    throw new ApiError(message, response.status, payload);
  }

  return payload;
}

/* Listas vazias: a API devolve 404 com mensagem de "nenhum registro". */
async function requestList(path) {
  try {
    return await request(path);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return [];
    throw error;
  }
}

const enc = (value) => encodeURIComponent(String(value));

export const api = {
  login: (email, senha) =>
    request('/login', { method: 'POST', body: { email, senha }, auth: false }),

  garagem: {
    list: () => requestList('/garagem'),
    get: (id) => request(`/garagem/${enc(id)}`),
    create: (carro) => request('/garagem', { method: 'POST', body: { carro } }),
    update: (id, carro) =>
      request(`/garagem/${enc(id)}`, { method: 'PUT', body: { carro } }),
    remove: (id) => request(`/garagem/${enc(id)}`, { method: 'DELETE' }),
  },

  usuarios: {
    list: () => requestList('/usuarios'),
    get: (id) => request(`/usuarios/${enc(id)}`),
    create: (usuario) =>
      request('/usuarios', { method: 'POST', body: { usuario } }),
    update: (id, usuario) =>
      request(`/usuarios/${enc(id)}`, { method: 'PUT', body: { usuario } }),
    remove: (id) => request(`/usuarios/${enc(id)}`, { method: 'DELETE' }),
    desativar: (id) =>
      request(`/usuarios/desativar/${enc(id)}`, { method: 'PATCH' }),
    ativar: (id) => request(`/usuarios/ativar/${enc(id)}`, { method: 'PATCH' }),
  },
};
