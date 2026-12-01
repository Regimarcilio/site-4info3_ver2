import { api } from '../api.js';
import {
  icon,
  escapeHtml,
  emptyState,
  statCard,
  initials,
  formatNumber,
  debounce,
  toast,
  confirmDialog,
  openModal,
  field,
  formValues,
  setBusy,
  showFormError,
  clearFormError,
} from '../ui.js';

export function mount(container, ctx = {}) {
  const sessao = ctx.session || {};
  let usuarios = [];
  let busca = '';
  let ordem = 'nome';
  let carregando = true;
  let falha = null;

  container.innerHTML = `
  <div class="page">
    <header class="page__head">
      <div>
        <h1 class="page__title">Usuários</h1>
        <p class="page__sub" id="resumo">Carregando usuários…</p>
      </div>
      <div class="page__actions">
        <button class="btn btn--ghost" type="button" id="btn-recarregar">
          ${icon('refresh', 16)} Atualizar
        </button>
        <button class="btn btn--primary" type="button" id="btn-novo">
          ${icon('plus', 16)} Novo usuário
        </button>
      </div>
    </header>

    <section class="stats" id="stats" aria-label="Indicadores de usuários"></section>

    <section class="card">
      <div class="toolbar">
        <div class="search">
          ${icon('search', 16)}
          <input class="input" type="search" id="busca" placeholder="Buscar por nome ou e-mail…"
            aria-label="Buscar usuários">
        </div>
        <select class="select" id="ordem" style="width:auto;min-width:170px" aria-label="Ordenar por">
          <option value="nome">Nome (A–Z)</option>
          <option value="email">E-mail (A–Z)</option>
          <option value="admin">Administradores primeiro</option>
          <option value="status">Ativos primeiro</option>
        </select>
        <span class="toolbar__count" id="contador"></span>
      </div>

      <div class="table-wrap" id="tabela-wrap">
        <table class="table">
          <thead>
            <tr>
              <th scope="col">Usuário</th>
              <th scope="col">Perfil</th>
              <th scope="col">Status</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody id="corpo"></tbody>
        </table>
      </div>
      <div id="vazio" hidden></div>
    </section>
  </div>`;

  const resumo = container.querySelector('#resumo');
  const stats = container.querySelector('#stats');
  const corpo = container.querySelector('#corpo');
  const tabelaWrap = container.querySelector('#tabela-wrap');
  const vazio = container.querySelector('#vazio');
  const contador = container.querySelector('#contador');
  const buscaInput = container.querySelector('#busca');
  const ordemSelect = container.querySelector('#ordem');

  const ehEu = (usuario) => Boolean(sessao.id) && usuario._id === sessao.id;

  /* ---------------------------- renderização --------------------------- */

  function listaFiltrada() {
    const termo = busca.trim().toLowerCase();
    const lista = termo
      ? usuarios.filter((usuario) =>
          [usuario.usuario, usuario.email]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(termo)
        )
      : [...usuarios];

    const texto = (value) => String(value ?? '').toLowerCase();

    switch (ordem) {
      case 'email':
        lista.sort((a, b) => texto(a.email).localeCompare(texto(b.email), 'pt-BR'));
        break;
      case 'admin':
        lista.sort(
          (a, b) =>
            Number(Boolean(b.admin)) - Number(Boolean(a.admin)) ||
            texto(a.usuario).localeCompare(texto(b.usuario), 'pt-BR')
        );
        break;
      case 'status':
        lista.sort(
          (a, b) =>
            Number(Boolean(b.ativo)) - Number(Boolean(a.ativo)) ||
            texto(a.usuario).localeCompare(texto(b.usuario), 'pt-BR')
        );
        break;
      default:
        lista.sort((a, b) => {
          const nome = texto(a.usuario || a.email).localeCompare(
            texto(b.usuario || b.email),
            'pt-BR'
          );
          return nome !== 0 ? nome : texto(a.email).localeCompare(texto(b.email), 'pt-BR');
        });
    }
    return lista;
  }

  function renderStats() {
    const ativos = usuarios.filter((usuario) => usuario.ativo).length;
    const admins = usuarios.filter((usuario) => usuario.admin).length;

    stats.innerHTML = [
      statCard({
        iconName: 'users',
        value: formatNumber(usuarios.length),
        label: usuarios.length === 1 ? 'usuário cadastrado' : 'usuários cadastrados',
      }),
      statCard({
        iconName: 'power',
        value: formatNumber(ativos),
        label: 'contas ativas',
        tone: 'ok',
      }),
      statCard({
        iconName: 'shield',
        value: formatNumber(admins),
        label: admins === 1 ? 'administrador' : 'administradores',
        tone: 'warn',
      }),
    ].join('');
  }

  function renderSkeleton() {
    corpo.innerHTML = Array.from(
      { length: 3 },
      (_, index) => `<tr class="skeleton-row">
        <td colspan="4"><div class="skeleton" style="width:${86 - index * 11}%"></div></td>
      </tr>`
    ).join('');
    tabelaWrap.hidden = false;
    vazio.hidden = true;
    contador.textContent = '';
  }

  function linhaVazia() {
    tabelaWrap.hidden = true;
    vazio.hidden = false;

    if (usuarios.length === 0) {
      vazio.innerHTML = emptyState({
        iconName: 'users',
        title: 'Nenhum usuário cadastrado',
        text: 'Cadastre o primeiro usuário para liberar o acesso ao painel.',
        action: `<button class="btn btn--primary" type="button" data-acao="novo">
            ${icon('plus', 16)} Cadastrar usuário
          </button>`,
      });
      return;
    }

    vazio.innerHTML = emptyState({
      iconName: 'search',
      title: 'Nenhum usuário encontrado',
      text: `Não encontramos resultados para “${busca.trim()}”.`,
      action: `<button class="btn btn--ghost" type="button" data-acao="limpar">
          ${icon('x', 16)} Limpar busca
        </button>`,
    });
  }

  function renderTabela() {
    if (falha) {
      tabelaWrap.hidden = true;
      vazio.hidden = false;
      vazio.innerHTML = emptyState({
        iconName: 'alert',
        title: 'Não foi possível carregar os usuários',
        text: falha,
        action: `<button class="btn btn--ghost" type="button" data-acao="recarregar">
            ${icon('refresh', 16)} Tentar novamente
          </button>`,
      });
      return;
    }

    const lista = listaFiltrada();

    resumo.textContent = usuarios.length
      ? `${formatNumber(usuarios.length)} ${
          usuarios.length === 1 ? 'usuário cadastrado' : 'usuários cadastrados'
        }`
      : 'Nenhum usuário cadastrado ainda';

    contador.textContent = busca.trim()
      ? `${formatNumber(lista.length)} de ${formatNumber(usuarios.length)}`
      : '';

    if (!lista.length) {
      linhaVazia();
      return;
    }

    tabelaWrap.hidden = false;
    vazio.hidden = true;

    corpo.innerHTML = lista
      .map((usuario) => {
        const meu = ehEu(usuario);
        const nome = usuario.usuario || usuario.email?.split('@')[0] || 'Sem nome';

        const acoes = meu
          ? `<span class="cell-sub" style="padding-right:6px">você</span>`
          : `<button class="icon-btn ${usuario.ativo ? 'icon-btn--danger' : 'icon-btn--ok'}"
                type="button" title="${usuario.ativo ? 'Desativar acesso' : 'Reativar acesso'}"
                aria-label="${usuario.ativo ? 'Desativar' : 'Reativar'} ${escapeHtml(nome)}"
                data-acao="${usuario.ativo ? 'desativar' : 'ativar'}"
                data-id="${escapeHtml(usuario._id)}">${icon('power', 17)}</button>
             <button class="icon-btn icon-btn--danger" type="button" title="Excluir usuário"
                aria-label="Excluir ${escapeHtml(nome)}"
                data-acao="excluir" data-id="${escapeHtml(usuario._id)}">${icon('trash', 17)}</button>`;

        return `<tr>
          <td>
            <div class="row-identity">
              <span class="avatar">${escapeHtml(initials(usuario.usuario || usuario.email))}</span>
              <div class="row-identity__text">
                <div class="cell-title">${escapeHtml(nome)}</div>
                <div class="cell-sub">${escapeHtml(usuario.email || '—')}</div>
              </div>
            </div>
          </td>
          <td>${
            usuario.admin
              ? `<span class="badge badge--brand">${icon('shield', 12)} Admin</span>`
              : '<span class="badge badge--muted">Comum</span>'
          }</td>
          <td>${
            usuario.ativo
              ? '<span class="badge badge--ok"><span class="badge__dot"></span> Ativo</span>'
              : '<span class="badge badge--danger"><span class="badge__dot"></span> Inativo</span>'
          }</td>
          <td>
            <div class="table__actions">
              <button class="icon-btn" type="button" title="Editar usuário"
                aria-label="Editar ${escapeHtml(nome)}"
                data-acao="editar" data-id="${escapeHtml(usuario._id)}">${icon('edit', 17)}</button>
              ${acoes}
            </div>
          </td>
        </tr>`;
      })
      .join('');
  }

  function render() {
    renderStats();
    if (carregando) renderSkeleton();
    else renderTabela();
  }

  /* ------------------------------- dados ------------------------------- */

  async function carregar({ silencioso = false } = {}) {
    if (!silencioso) {
      carregando = true;
      falha = null;
      render();
    }

    try {
      const lista = await api.usuarios.list();
      usuarios = Array.isArray(lista) ? lista : [];
      falha = null;
    } catch (error) {
      falha = error?.message || 'Erro inesperado ao consultar a API.';
      usuarios = [];
    } finally {
      carregando = false;
      render();
    }
  }

  /* ------------------------------ formulário ---------------------------- */

  const buscarPorId = (id) => usuarios.find((usuario) => usuario._id === id);

  function abrirFormulario(usuario = null) {
    const editando = Boolean(usuario?._id);
    const meu = editando && ehEu(usuario);

    const campos = [
      field({
        label: 'Nome',
        name: 'usuario',
        value: usuario?.usuario ?? '',
        placeholder: 'Nome do usuário',
        required: true,
        maxlength: 80,
      }),
      field({
        label: 'E-mail',
        name: 'email',
        type: 'email',
        value: usuario?.email ?? '',
        placeholder: 'usuario@exemplo.com',
        required: true,
        autocomplete: 'email',
      }),
      field({
        label: editando ? 'Nova senha' : 'Senha',
        name: 'senha',
        type: 'password',
        value: '',
        placeholder: editando ? 'Deixe em branco para não alterar' : 'Mínimo de 6 caracteres',
        required: !editando,
        autocomplete: 'new-password',
        hint: editando
          ? 'A senha é enviada e salva com hash bcrypt.'
          : 'A senha será salva com hash bcrypt.',
        full: true,
      }),
    ].join('');

    const adminToggle = meu
      ? `<p class="form-note">Você está editando o próprio perfil. Permissões e status só podem ser alterados por outro administrador.</p>`
      : `<label class="check field--full" style="grid-column:1/-1">
          <input type="checkbox" name="admin" ${usuario?.admin ? 'checked' : ''}>
          <span>
            <span class="check__title">Administrador</span>
            <span class="check__text">Pode gerenciar usuários, ativar/desativar contas e excluir registros.</span>
          </span>
        </label>`;

    const content = `<form class="form-grid" id="usuario-form" novalidate>
      <div class="form-error" id="usuario-erro" hidden></div>
      ${campos}
      ${adminToggle}
    </form>`;

    const modal = openModal({
      title: editando ? 'Editar usuário' : 'Novo usuário',
      subtitle: editando
        ? `Alterando ${usuario.email}`
        : 'Crie credenciais de acesso para o painel.',
      content,
      size: 'lg',
    });

    const form = modal.root.querySelector('#usuario-form');
    const errorBox = modal.root.querySelector('#usuario-erro');

    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.className = 'btn btn--ghost';
    cancelar.textContent = 'Cancelar';
    cancelar.addEventListener('click', () => modal.close());

    const salvar = document.createElement('button');
    salvar.type = 'button';
    salvar.className = 'btn btn--primary';
    salvar.innerHTML = editando ? 'Salvar alterações' : 'Criar usuário';
    salvar.addEventListener('click', () => form.requestSubmit());

    modal.footer.append(cancelar, salvar);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearFormError(errorBox);

      const dados = formValues(form);

      if (!dados.usuario) {
        showFormError(errorBox, 'Informe o nome do usuário.');
        form.querySelector('[name="usuario"]').focus();
        return;
      }
      if (!dados.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) {
        showFormError(errorBox, 'Informe um e-mail válido.');
        form.querySelector('[name="email"]').focus();
        return;
      }
      if (!editando && dados.senha.length < 6) {
        showFormError(errorBox, 'A senha precisa ter pelo menos 6 caracteres.');
        form.querySelector('[name="senha"]').focus();
        return;
      }
      if (editando && dados.senha && dados.senha.length < 6) {
        showFormError(errorBox, 'A nova senha precisa ter pelo menos 6 caracteres.');
        return;
      }

      setBusy(salvar, true, editando ? 'Salvando…' : 'Criando…');

      try {
        let resposta;

        if (editando) {
          const payload = { usuario: dados.usuario, email: dados.email };
          if (dados.senha) payload.senha = dados.senha;
          if (!meu) payload.admin = Boolean(dados.admin);

          resposta = await api.usuarios.update(usuario._id, payload);

          modal.close();
          toast(typeof resposta === 'string' ? resposta : 'Usuário atualizado.', 'ok');

          if (meu && dados.email !== usuario.email) {
            window.dispatchEvent(
              new CustomEvent('app:logout', {
                detail: { message: 'E-mail alterado. Entre novamente com as novas credenciais.' },
              })
            );
            return;
          }

          await carregar({ silencioso: true });
        } else {
          resposta = await api.usuarios.create({
            usuario: dados.usuario,
            email: dados.email,
            senha: dados.senha,
            admin: Boolean(dados.admin),
          });

          modal.close();
          toast(typeof resposta === 'string' ? resposta : 'Usuário criado.', 'ok');
          await carregar({ silencioso: true });
        }
      } catch (error) {
        showFormError(errorBox, error?.message || 'Não foi possível salvar o usuário.');
        setBusy(salvar, false);
      }
    });
  }

  async function alterarStatus(usuario) {
    const ativando = !usuario.ativo;

    if (!ativando) {
      const confirmado = await confirmDialog({
        title: 'Desativar acesso',
        message: `Desativar <strong>${escapeHtml(
          usuario.usuario || usuario.email
        )}</strong>? A pessoa não conseguirá mais entrar no painel.`,
        confirmLabel: 'Desativar',
        danger: true,
      });
      if (!confirmado) return;
    }

    try {
      const resposta = ativando
        ? await api.usuarios.ativar(usuario._id)
        : await api.usuarios.desativar(usuario._id);

      usuario.ativo = ativando;
      render();
      toast(
        typeof resposta === 'string' ? resposta : ativando ? 'Usuário ativado.' : 'Usuário desativado.',
        'ok'
      );
    } catch (error) {
      toast(error?.message || 'Não foi possível alterar o status.', 'danger');
    }
  }

  async function excluir(usuario) {
    const confirmado = await confirmDialog({
      title: 'Excluir usuário',
      message: `Excluir <strong>${escapeHtml(
        usuario.usuario || usuario.email
      )}</strong> permanentemente? Essa ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      danger: true,
    });

    if (!confirmado) return;

    try {
      const resposta = await api.usuarios.remove(usuario._id);
      usuarios = usuarios.filter((item) => item._id !== usuario._id);
      render();
      toast(typeof resposta === 'string' ? resposta : 'Usuário excluído.', 'ok');
    } catch (error) {
      toast(error?.message || 'Não foi possível excluir o usuário.', 'danger');
    }
  }

  /* ------------------------------- eventos ------------------------------ */

  container.querySelector('#btn-novo').addEventListener('click', () => abrirFormulario());

  container.querySelector('#btn-recarregar').addEventListener('click', () => {
    carregar();
  });

  ordemSelect.addEventListener('change', () => {
    ordem = ordemSelect.value;
    renderTabela();
  });

  buscaInput.addEventListener(
    'input',
    debounce(() => {
      busca = buscaInput.value;
      renderTabela();
    }, 160)
  );

  corpo.addEventListener('click', (event) => {
    const botao = event.target.closest('button[data-acao]');
    if (!botao) return;

    const usuario = buscarPorId(botao.dataset.id);
    if (!usuario) return;

    const acao = botao.dataset.acao;
    if (acao === 'editar') abrirFormulario(usuario);
    if (acao === 'excluir') excluir(usuario);
    if (acao === 'ativar' || acao === 'desativar') alterarStatus(usuario);
  });

  vazio.addEventListener('click', (event) => {
    const botao = event.target.closest('button[data-acao]');
    if (!botao) return;

    if (botao.dataset.acao === 'novo') abrirFormulario();
    if (botao.dataset.acao === 'limpar') {
      busca = '';
      buscaInput.value = '';
      renderTabela();
      buscaInput.focus();
    }
    if (botao.dataset.acao === 'recarregar') carregar();
  });

  carregar();
}
