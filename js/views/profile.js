import { api } from '../api.js';
import {
  icon,
  escapeHtml,
  initials,
  field,
  formValues,
  setBusy,
  showFormError,
  clearFormError,
  toast,
  emptyState,
} from '../ui.js';

function formatarData(timestamp) {
  if (!timestamp) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(timestamp));
}

export function mount(container, ctx = {}) {
  const sessao = ctx.session || {};

  if (!sessao.id) {
    container.innerHTML = `<div class="page">
      <div class="card">
        ${emptyState({
          iconName: 'alert',
          title: 'Sessão antiga detectada',
          text: 'Seu token não contém o identificador do usuário. Saia e entre novamente para carregar o perfil.',
          action: `<button class="btn btn--primary" type="button" id="btn-sair">Entrar novamente</button>`,
        })}
      </div>
    </div>`;

    container.querySelector('#btn-sair').addEventListener('click', () => {
      window.dispatchEvent(
        new CustomEvent('app:logout', { detail: { message: 'Entre novamente para atualizar sua sessão.' } })
      );
    });
    return;
  }

  let usuario = null;
  let carregando = true;
  let falha = null;

  container.innerHTML = `
  <div class="page">
    <header class="page__head">
      <div>
        <h1 class="page__title">Meu perfil</h1>
        <p class="page__sub" id="resumo">Carregando seus dados…</p>
      </div>
      <div class="page__actions">
        <button class="btn btn--ghost" type="button" id="btn-sair-cabecalho">
          ${icon('logout', 16)} Sair
        </button>
      </div>
    </header>

    <div class="profile-grid" id="conteudo">
      <div class="card card-pad">
        <div class="skeleton" style="width:60%;height:14px"></div>
        <div class="skeleton" style="width:90%"></div>
        <div class="skeleton" style="width:75%"></div>
      </div>
      <div class="card card-pad">
        <div class="skeleton" style="width:50%;height:14px"></div>
        <div class="skeleton" style="width:80%"></div>
      </div>
    </div>
  </div>`;

  const resumo = container.querySelector('#resumo');
  const conteudo = container.querySelector('#conteudo');

  const sair = () => window.dispatchEvent(new CustomEvent('app:logout'));

  container.querySelector('#btn-sair-cabecalho').addEventListener('click', sair);

  function renderErro(mensagem) {
    conteudo.style.display = 'block';
    conteudo.innerHTML = `<div class="card">${emptyState({
      iconName: 'alert',
      title: 'Não foi possível carregar o perfil',
      text: mensagem,
      action: `<button class="btn btn--ghost" type="button" id="btn-tentar">
          ${icon('refresh', 16)} Tentar novamente
        </button>`,
    })}</div>`;

    conteudo.querySelector('#btn-tentar')?.addEventListener('click', carregar);
  }

  function render() {
    resumo.textContent = 'Dados da sua conta e credenciais de acesso.';

    const nome = usuario.usuario || usuario.email?.split('@')[0] || 'Usuário';

    conteudo.style.display = 'grid';
    conteudo.innerHTML = `
      <div class="card">
        <div class="profile-hero">
          <span class="avatar avatar--lg">${escapeHtml(initials(nome))}</span>
          <div class="profile-hero__meta">
            <div class="profile-hero__name">${escapeHtml(nome)}</div>
            <div class="profile-hero__mail">${escapeHtml(usuario.email || '')}</div>
            <div class="profile-hero__tags">
              ${
                usuario.admin
                  ? `<span class="badge badge--brand">${icon('shield', 12)} Administrador</span>`
                  : '<span class="badge badge--muted">Usuário comum</span>'
              }
              ${
                usuario.ativo
                  ? '<span class="badge badge--ok"><span class="badge__dot"></span> Ativo</span>'
                  : '<span class="badge badge--danger"><span class="badge__dot"></span> Inativo</span>'
              }
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <div class="card-pad" style="padding-top:18px">
          <div class="card-head">
            <div>
              <h2>Dados cadastrais</h2>
              <p>Atualize seu nome e e-mail de acesso.</p>
            </div>
          </div>

          <form id="perfil-form" class="form-grid" novalidate>
            <div class="form-error" id="perfil-erro" hidden></div>
            ${field({
              label: 'Nome',
              name: 'usuario',
              value: usuario.usuario || '',
              placeholder: 'Seu nome',
              required: true,
              maxlength: 80,
            })}
            ${field({
              label: 'E-mail',
              name: 'email',
              type: 'email',
              value: usuario.email || '',
              placeholder: 'voce@exemplo.com',
              required: true,
              autocomplete: 'email',
              hint: 'Alterar o e-mail encerra a sessão atual.',
            })}
            <div class="field field--full" style="flex-direction:row;justify-content:flex-end;gap:8px">
              <button class="btn btn--primary" type="submit" id="btn-salvar-perfil">
                Salvar alterações
              </button>
            </div>
          </form>
        </div>

        <div class="divider"></div>

        <div class="card-pad" style="padding-top:18px">
          <div class="card-head">
            <div>
              <h2>Alterar senha</h2>
              <p>Defina uma nova senha com pelo menos 6 caracteres.</p>
            </div>
          </div>

          <form id="senha-form" class="form-grid" novalidate>
            <div class="form-error" id="senha-erro" hidden></div>
            ${field({
              label: 'Nova senha',
              name: 'senha',
              type: 'password',
              placeholder: '••••••••',
              required: true,
              autocomplete: 'new-password',
              full: true,
            })}
            ${field({
              label: 'Confirmar nova senha',
              name: 'confirmacao',
              type: 'password',
              placeholder: '••••••••',
              required: true,
              autocomplete: 'new-password',
              full: true,
            })}
            <div class="field field--full" style="flex-direction:row;justify-content:flex-end">
              <button class="btn btn--soft" type="submit" id="btn-salvar-senha">
                ${icon('key', 16)} Atualizar senha
              </button>
            </div>
          </form>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head">
          <div>
            <h2>Informações da conta</h2>
            <p>Dados controlados pela API.</p>
          </div>
        </div>

        <dl style="margin:0">
          <div class="kv"><dt>Identificador</dt><dd class="mono">${escapeHtml(usuario._id || sessao.id)}</dd></div>
          <div class="kv"><dt>Perfil</dt><dd>${usuario.admin ? 'Administrador' : 'Comum'}</dd></div>
          <div class="kv"><dt>Status</dt><dd>${usuario.ativo ? 'Ativo' : 'Inativo'}</dd></div>
          <div class="kv"><dt>Sessão expira</dt><dd>${escapeHtml(formatarData(sessao.expiresAt))}</dd></div>
        </dl>

        <div class="divider"></div>

        <div class="alert alert--info">
          ${icon('info', 16)}
          <span>O token JWT é válido por 1 hora. Depois disso a API pede um novo login.</span>
        </div>

        <button class="btn btn--ghost btn--block" type="button" id="btn-sair">
          ${icon('logout', 16)} Sair da conta
        </button>
      </div>`;

    conteudo.querySelector('#btn-sair').addEventListener('click', sair);

    const perfilForm = conteudo.querySelector('#perfil-form');
    const erroPerfil = conteudo.querySelector('#perfil-erro');
    const salvarPerfil = conteudo.querySelector('#btn-salvar-perfil');

    perfilForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearFormError(erroPerfil);

      const dados = formValues(perfilForm);

      if (!dados.usuario) {
        showFormError(erroPerfil, 'Informe seu nome.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) {
        showFormError(erroPerfil, 'Informe um e-mail válido.');
        return;
      }

      const emailMudou = dados.email !== usuario.email;
      setBusy(salvarPerfil, true, 'Salvando…');

      try {
        const resposta = await api.usuarios.update(sessao.id, {
          usuario: dados.usuario,
          email: dados.email,
        });

        usuario = { ...usuario, usuario: dados.usuario, email: dados.email };
        toast(typeof resposta === 'string' ? resposta : 'Perfil atualizado.', 'ok');

        if (emailMudou) {
          window.dispatchEvent(
            new CustomEvent('app:logout', {
              detail: { message: 'E-mail alterado. Entre novamente com as novas credenciais.' },
            })
          );
          return;
        }

        render();
      } catch (error) {
        showFormError(erroPerfil, error?.message || 'Não foi possível salvar o perfil.');
      } finally {
        setBusy(salvarPerfil, false);
      }
    });

    const senhaForm = conteudo.querySelector('#senha-form');
    const erroSenha = conteudo.querySelector('#senha-erro');
    const salvarSenha = conteudo.querySelector('#btn-salvar-senha');

    senhaForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearFormError(erroSenha);

      const dados = formValues(senhaForm);

      if (dados.senha.length < 6) {
        showFormError(erroSenha, 'A nova senha precisa ter pelo menos 6 caracteres.');
        return;
      }
      if (dados.senha !== dados.confirmacao) {
        showFormError(erroSenha, 'As senhas não conferem.');
        return;
      }

      setBusy(salvarSenha, true, 'Atualizando…');

      try {
        await api.usuarios.update(sessao.id, { senha: dados.senha });
        senhaForm.reset();
        toast('Senha atualizada com sucesso.', 'ok');
      } catch (error) {
        showFormError(erroSenha, error?.message || 'Não foi possível atualizar a senha.');
      } finally {
        setBusy(salvarSenha, false);
      }
    });
  }

  async function carregar() {
    carregando = true;
    falha = null;

    try {
      usuario = await api.usuarios.get(sessao.id);
      render();
    } catch (error) {
      falha = error?.status === 404
        ? 'Sua conta não foi encontrada na base. Entre novamente.'
        : error?.message || 'Erro inesperado ao consultar a API.';
      renderErro(falha);
    } finally {
      carregando = false;
    }
  }

  carregar();
}
