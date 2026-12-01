import { tokenStore } from './api.js';
import { getSession, logout } from './auth.js';
import { getApiBase } from './config.js';
import { icon, escapeHtml, initials, toast, closeAllModals } from './ui.js';
import * as loginView from './views/login.js';
import * as garageView from './views/garage.js';
import * as usersView from './views/users.js';
import * as profileView from './views/profile.js';

const app = document.getElementById('app');

const ROTAS = {
  '/garagem': { titulo: 'Garagem', view: garageView, apenasAdmin: false },
  '/usuarios': { titulo: 'Usuários', view: usersView, apenasAdmin: true },
  '/perfil': { titulo: 'Meu perfil', view: profileView, apenasAdmin: false },
};

const ITENS_NAV = [
  { path: '/garagem', label: 'Garagem', icon: 'car', apenasAdmin: false },
  { path: '/usuarios', label: 'Usuários', icon: 'users', apenasAdmin: true },
  { path: '/perfil', label: 'Meu perfil', icon: 'user', apenasAdmin: false },
];

let mainEl = null;
let cleanupView = null;
let statusTimer = null;

/* ---------------------------- navegação ---------------------------- */

function rotaAtual() {
  const path = (location.hash || '').replace(/^#/, '');
  return ROTAS[path] ? path : '/garagem';
}

function navegar(path) {
  if (location.hash === `#${path}`) return;
  location.hash = path;
}

function fecharMenuMobile() {
  app.querySelector('#sidebar')?.classList.remove('is-open');
  app.querySelector('#sidebar-overlay')?.classList.remove('is-open');
}

function marcarRota(path) {
  app.querySelectorAll('[data-path]').forEach((link) => {
    link.classList.toggle('is-active', link.dataset.path === path);
  });

  const crumb = app.querySelector('#crumb');
  if (crumb) crumb.textContent = ROTAS[path].titulo;

  document.title = `${ROTAS[path].titulo} · Garagem 4Info3`;
}

/* ------------------------------ login ------------------------------ */

function renderLogin() {
  if (cleanupView) {
    cleanupView();
    cleanupView = null;
  }
  closeAllModals();
  mainEl = null;
  document.title = 'Entrar · Garagem 4Info3';
  history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);

  loginView.mount(app, { onSuccess: () => bootstrap() });
}

/* ------------------------------ shell ------------------------------ */

function renderShell(session) {
  const nome = session.email.split('@')[0];
  const itens = ITENS_NAV.filter((item) => !item.apenasAdmin || session.admin);

  app.innerHTML = `
  <div class="app-shell">
    <aside class="sidebar" id="sidebar">
      <div class="brand">
        <span class="brand__mark">${icon('car', 21)}</span>
        <div>
          <div class="brand__name">Garagem 4Info3</div>
          <div class="brand__sub">painel administrativo</div>
        </div>
      </div>

      <nav class="nav" aria-label="Navegação principal">
        <span class="nav__label">Menu</span>
        ${itens
          .map(
            (item) => `<a class="nav__link" data-path="${item.path}" href="#${item.path}">
              ${icon(item.icon, 18)} <span>${item.label}</span>
            </a>`
          )
          .join('')}
      </nav>

      <div class="sidebar__foot">
        <strong>${escapeHtml(session.email)}</strong>
        ${session.admin ? 'Acesso administrativo' : 'Acesso padrão'}
      </div>
    </aside>

    <div class="sidebar-overlay" id="sidebar-overlay"></div>

    <div class="main">
      <header class="topbar">
        <button class="icon-btn topbar__menu" type="button" id="btn-menu" aria-label="Abrir menu">
          ${icon('menu', 20)}
        </button>

        <div class="breadcrumb">
          <span>Painel</span>
          ${icon('chevron', 14)}
          <strong id="crumb">Garagem</strong>
        </div>

        <div class="topbar__right">
          <span class="status-pill" id="api-status" title="Status da conexão com a API">
            <span class="status-pill__dot"></span>
            <span class="status-pill__label">API</span>
          </span>

          <div class="user-chip" title="${escapeHtml(session.email)}">
            <span class="avatar">${escapeHtml(initials(nome))}</span>
            <div class="user-chip__meta">
              <div class="user-chip__name">${escapeHtml(nome)}</div>
              <div class="user-chip__role">${session.admin ? 'Administrador' : 'Usuário'}</div>
            </div>
          </div>

          <button class="icon-btn" type="button" id="btn-sair" title="Sair" aria-label="Sair">
            ${icon('logout', 19)}
          </button>
        </div>
      </header>

      <main class="content" id="main"></main>
    </div>
  </div>`;

  mainEl = app.querySelector('#main');

  const sidebar = app.querySelector('#sidebar');
  const overlay = app.querySelector('#sidebar-overlay');

  app.querySelector('#btn-menu').addEventListener('click', () => {
    sidebar.classList.toggle('is-open');
    overlay.classList.toggle('is-open');
  });

  overlay.addEventListener('click', fecharMenuMobile);

  app.querySelectorAll('[data-path]').forEach((link) => {
    link.addEventListener('click', fecharMenuMobile);
  });

  app.querySelector('#btn-sair').addEventListener('click', () => {
    encerrarSessao('Você saiu da conta.');
  });

  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && sidebar.isConnected) fecharMenuMobile();
    },
    { passive: true }
  );

  atualizarStatusApi();
  if (!statusTimer) {
    statusTimer = setInterval(atualizarStatusApi, 60000);
  }
}

/* ---------------------------- status da API ------------------------- */

async function atualizarStatusApi() {
  const pill = document.getElementById('api-status');
  if (!pill) return;

  const label = pill.querySelector('.status-pill__label');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    await fetch(`${getApiBase()}/garagem`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    pill.classList.add('is-online');
    pill.classList.remove('is-offline');
    label.textContent = 'API online';
    pill.title = `Conectado a ${getApiBase()}`;
  } catch {
    pill.classList.add('is-offline');
    pill.classList.remove('is-online');
    label.textContent = 'API offline';
    pill.title = `Sem resposta de ${getApiBase()}`;
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------ rotas ------------------------------ */

function renderRoute() {
  const session = getSession();

  if (!session) {
    renderLogin();
    return;
  }

  if (!mainEl) {
    renderShell(session);
  }

  const path = rotaAtual();
  const rota = ROTAS[path];

  if (rota.apenasAdmin && !session.admin) {
    toast('Essa área é restrita a administradores.', 'warn');
    navegar('/garagem');
    return;
  }

  if (cleanupView) {
    cleanupView();
    cleanupView = null;
  }
  closeAllModals();

  marcarRota(path);
  mainEl.innerHTML = '';
  mainEl.setAttribute('aria-busy', 'true');
  window.scrollTo(0, 0);

  cleanupView = rota.view.mount(mainEl, { session, navigate: navegar }) || null;
  mainEl.removeAttribute('aria-busy');
}

function bootstrap() {
  const tinhaToken = Boolean(tokenStore.get());
  const session = getSession();

  if (!session) {
    if (tinhaToken) {
      toast('Sua sessão não é mais válida. Entre novamente.', 'warn');
    }
    renderLogin();
    return;
  }

  if (!location.hash) {
    history.replaceState(null, '', `#${'/garagem'}`);
  }

  if (!mainEl) renderShell(session);
  renderRoute();
}

/* ---------------------------- sessão ------------------------------- */

function encerrarSessao(mensagem = 'Sessão encerrada.') {
  logout();
  if (cleanupView) {
    cleanupView();
    cleanupView = null;
  }
  closeAllModals();
  mainEl = null;
  if (mensagem) toast(mensagem, 'info', 3200);
  renderLogin();
}

window.addEventListener('api:unauthorized', (event) => {
  if (!tokenStore.get()) return;
  const mensagem = event.detail?.message;
  encerrarSessao(mensagem || 'Sua sessão expirou. Entre novamente.');
});

window.addEventListener('app:logout', (event) => {
  encerrarSessao(event.detail?.message || 'Você saiu da conta.');
});

window.addEventListener('hashchange', () => {
  if (!mainEl) bootstrap();
  else renderRoute();
});

bootstrap();
