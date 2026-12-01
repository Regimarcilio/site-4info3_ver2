import { api, tokenStore } from '../api.js';
import { getSession, rememberEmail, getRememberedEmail } from '../auth.js';
import { getApiBase, setApiBase, DEFAULT_API_BASE } from '../config.js';
import { escapeHtml, icon, showFormError, clearFormError, setBusy, toast } from '../ui.js';

export function mount(container, { onSuccess }) {
  container.innerHTML = `
  <div class="auth">
    <aside class="auth__aside">
      <div class="auth__glow"></div>

      <div>
        <div class="brand">
          <span class="brand__mark">${icon('car', 21)}</span>
          <div>
            <div class="brand__name">Garagem 4Info3</div>
            <div class="brand__sub">painel administrativo</div>
          </div>
        </div>

        <p class="auth__eyebrow" style="margin-top: 42px">API de veículos e usuários</p>
        <h1 class="auth__title">Sua garagem,<br><em>organizada.</em></h1>
        <p class="auth__text">
          Consulte, cadastre e atualize veículos em tempo real, com controle de
          acesso por perfil de usuário.
        </p>

        <ul class="auth__list">
          <li>${icon('check', 15)} Login com token JWT</li>
          <li>${icon('check', 15)} CRUD completo de veículos</li>
          <li>${icon('check', 15)} Gestão de usuários e permissões</li>
        </ul>
      </div>

      <div class="preview" aria-hidden="true">
        <div class="preview__head">
          <span>Visão geral da garagem</span>
          <span class="preview__dots"><span></span><span></span><span></span></span>
        </div>
        <div class="preview__grid">
          <div class="preview__stat"><b>128</b><small>veículos</small></div>
          <div class="preview__stat"><b>17</b><small>marcas</small></div>
          <div class="preview__stat"><b>6</b><small>usuários</small></div>
        </div>
        <div class="preview__bars">
          <div class="preview__bar"><i style="width: 82%"></i></div>
          <div class="preview__bar"><i style="width: 54%"></i></div>
          <div class="preview__bar"><i style="width: 68%"></i></div>
        </div>
      </div>

      <p class="auth__foot">Projeto acadêmico · turma 4Info3 · Node.js + MongoDB</p>
    </aside>

    <main class="auth__main">
      <div class="auth__form">
        <div class="auth__brand-mobile">
          <span class="brand__mark">${icon('car', 21)}</span>
          <div>
            <div class="brand__name" style="color: var(--text)">Garagem 4Info3</div>
            <div class="brand__sub">painel administrativo</div>
          </div>
        </div>

        <header class="auth__head">
          <h1>Entrar no painel</h1>
          <p>Use o e-mail e a senha cadastrados na API.</p>
        </header>

        <form class="auth__fields" id="login-form" novalidate>
          <div id="login-error" class="form-error" hidden></div>

          <div class="field">
            <label class="field__label" for="login-email">E-mail</label>
            <div class="input-wrap">
              <span class="input-wrap__icon">${icon('mail', 16)}</span>
              <input class="input" id="login-email" name="email" type="email"
                placeholder="voce@exemplo.com" autocomplete="username" required>
            </div>
          </div>

          <div class="field">
            <label class="field__label" for="login-senha">Senha</label>
            <div class="input-wrap">
              <span class="input-wrap__icon">${icon('lock', 16)}</span>
              <input class="input" id="login-senha" name="senha" type="password"
                placeholder="Sua senha" autocomplete="current-password" required
                style="padding-right: 42px">
              <button class="input-wrap__action" type="button" id="toggle-senha"
                aria-label="Mostrar senha">${icon('eye', 17)}</button>
            </div>
          </div>

          <div class="auth__options">
            <label>
              <input type="checkbox" id="lembrar" checked>
              Lembrar meu e-mail
            </label>
          </div>

          <button class="btn btn--primary btn--lg btn--block" type="submit" id="btn-entrar">
            Entrar ${icon('arrowRight', 17)}
          </button>
        </form>

        <div class="auth__split"></div>

        <details class="settings">
          <summary>${icon('settings', 15)} Configurações da API</summary>
          <div class="settings__row">
            <input class="input" id="api-base" type="url" spellcheck="false"
              placeholder="${escapeHtml(DEFAULT_API_BASE)}">
            <button class="btn btn--ghost btn--sm" type="button" id="api-testar">Testar</button>
            <button class="btn btn--soft btn--sm" type="button" id="api-salvar">Salvar</button>
          </div>
          <p class="settings__hint" id="api-hint">
            Endereço do backend. Padrão: <span class="mono">${escapeHtml(DEFAULT_API_BASE)}</span>
          </p>
        </details>
      </div>
    </main>
  </div>`;

  const form = container.querySelector('.auth__fields');
  const emailInput = container.querySelector('#login-email');
  const senhaInput = container.querySelector('#login-senha');
  const submitBtn = container.querySelector('#btn-entrar');
  const errorBox = container.querySelector('#login-error');
  const remember = container.querySelector('#lembrar');
  const apiInput = container.querySelector('#api-base');
  const apiHint = container.querySelector('#api-hint');

  emailInput.value = getRememberedEmail();
  apiInput.value = getApiBase();

  /* mostrar / esconder senha */
  const toggle = container.querySelector('#toggle-senha');
  toggle.addEventListener('click', () => {
    const visible = senhaInput.type === 'text';
    senhaInput.type = visible ? 'password' : 'text';
    toggle.innerHTML = icon(visible ? 'eye' : 'eyeOff', 17);
    toggle.setAttribute('aria-label', visible ? 'Mostrar senha' : 'Esconder senha');
    senhaInput.focus();
  });

  /* configuração da API */
  container.querySelector('#api-salvar').addEventListener('click', () => {
    const base = setApiBase(apiInput.value);
    apiInput.value = base;
    apiHint.innerHTML = `API configurada para <span class="mono">${escapeHtml(base)}</span>.`;
    toast('Endereço da API atualizado.', 'ok', 2600);
  });

  container.querySelector('#api-testar').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    const base = setApiBase(apiInput.value);
    apiInput.value = base;
    setBusy(button, true, 'Testando');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);

    try {
      const response = await fetch(`${base}/garagem`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      apiHint.innerHTML = `Backend respondeu <strong>HTTP ${response.status}</strong> — conexão ok.`;
      toast('Conexão com a API funcionando.', 'ok', 2800);
    } catch {
      apiHint.innerHTML = `Sem resposta de <span class="mono">${escapeHtml(base)}</span>. O backend está rodando?`;
      toast('Não foi possível conectar na API.', 'danger', 3800);
    } finally {
      clearTimeout(timer);
      setBusy(button, false);
    }
  });

  /* login */
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFormError(errorBox);

    const email = emailInput.value.trim();
    const senha = senhaInput.value;

    if (!email || !senha) {
      showFormError(errorBox, 'Informe e-mail e senha para continuar.');
      return;
    }

    setBusy(submitBtn, true, 'Entrando…');

    try {
      const resposta = await api.login(email, senha);
      tokenStore.set(resposta.token);

      const session = getSession();
      if (!session) throw new Error('A API retornou um token inválido.');

      if (remember.checked) rememberEmail(email);
      else localStorage.removeItem('garagem.email');

      toast(`Bem-vindo, ${session.email.split('@')[0]}!`, 'ok', 2600);
      onSuccess(session);
    } catch (error) {
      showFormError(
        errorBox,
        error?.message || 'Não foi possível entrar. Tente novamente.'
      );
      senhaInput.select();
    } finally {
      setBusy(submitBtn, false);
    }
  });

  if (emailInput.value) senhaInput.focus();
}
