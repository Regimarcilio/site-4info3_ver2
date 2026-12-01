import { api } from '../api.js';
import {
  icon,
  escapeHtml,
  emptyState,
  statCard,
  formatMoney,
  formatNumber,
  toNumber,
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

const CAMPOS = [
  { name: 'marca', label: 'Marca', required: true, placeholder: 'Volkswagen', maxlength: 60 },
  { name: 'modelo', label: 'Modelo', required: true, placeholder: 'Golf GTI', maxlength: 80 },
  { name: 'ano', label: 'Ano', type: 'number', placeholder: '2021', min: 1900, max: 2100 },
  { name: 'placa', label: 'Placa', placeholder: 'ABC1D23', maxlength: 10, uppercase: true },
  { name: 'cor', label: 'Cor', placeholder: 'Cinza' },
  { name: 'preco', label: 'Preço (R$)', placeholder: '89.900,00', inputmode: 'decimal' },
  {
    name: 'observacoes',
    label: 'Observações',
    placeholder: 'Detalhes opcionais sobre o veículo',
    textarea: true,
    full: true,
    maxlength: 400,
  },
];

export function mount(container) {
  let carros = [];
  let busca = '';
  let ordem = 'marca';
  let carregando = true;
  let falha = null;

  container.innerHTML = `
  <div class="page">
    <header class="page__head">
      <div>
        <h1 class="page__title">Garagem</h1>
        <p class="page__sub" id="resumo">Carregando veículos…</p>
      </div>
      <div class="page__actions">
        <button class="btn btn--ghost" type="button" id="btn-recarregar">
          ${icon('refresh', 16)} Atualizar
        </button>
        <button class="btn btn--primary" type="button" id="btn-novo">
          ${icon('plus', 16)} Novo veículo
        </button>
      </div>
    </header>

    <section class="stats" id="stats" aria-label="Indicadores da garagem"></section>

    <section class="card">
      <div class="toolbar">
        <div class="search">
          ${icon('search', 16)}
          <input class="input" type="search" id="busca" placeholder="Buscar por marca, modelo, placa ou cor…"
            aria-label="Buscar veículos">
        </div>
        <select class="select" id="ordem" style="width:auto;min-width:170px" aria-label="Ordenar por">
          <option value="marca">Marca (A–Z)</option>
          <option value="modelo">Modelo (A–Z)</option>
          <option value="ano">Ano (mais novo)</option>
          <option value="preco">Preço (maior)</option>
        </select>
        <span class="toolbar__count" id="contador"></span>
      </div>

      <div class="table-wrap" id="tabela-wrap">
        <table class="table">
          <thead>
            <tr>
              <th scope="col">Veículo</th>
              <th scope="col">Ano</th>
              <th scope="col">Placa</th>
              <th scope="col">Cor</th>
              <th scope="col">Preço</th>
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

  /* ---------------------------- renderização --------------------------- */

  function veiculosFiltrados() {
    const termo = busca.trim().toLowerCase();
    const lista = termo
      ? carros.filter((carro) =>
          [carro.marca, carro.modelo, carro.placa, carro.cor, carro.ano, carro.observacoes]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(termo)
        )
      : [...carros];

    const texto = (value) => String(value ?? '').toLowerCase();
    const numero = (value) => toNumber(value) ?? -Infinity;

    switch (ordem) {
      case 'modelo':
        lista.sort((a, b) => texto(a.modelo).localeCompare(texto(b.modelo), 'pt-BR'));
        break;
      case 'ano':
        lista.sort((a, b) => numero(b.ano) - numero(a.ano));
        break;
      case 'preco':
        lista.sort((a, b) => numero(b.preco) - numero(a.preco));
        break;
      default:
        lista.sort((a, b) => {
          const marca = texto(a.marca).localeCompare(texto(b.marca), 'pt-BR');
          return marca !== 0
            ? marca
            : texto(a.modelo).localeCompare(texto(b.modelo), 'pt-BR');
        });
    }
    return lista;
  }

  function renderStats() {
    const marcas = new Set(carros.map((c) => String(c.marca || '').toLowerCase()).filter(Boolean));
    const precos = carros.map((c) => toNumber(c.preco)).filter((valor) => valor !== null);
    const valor = precos.reduce((total, preco) => total + preco, 0);

    stats.innerHTML = [
      statCard({
        iconName: 'car',
        value: formatNumber(carros.length),
        label: carros.length === 1 ? 'veículo na garagem' : 'veículos na garagem',
      }),
      statCard({
        iconName: 'tag',
        value: formatNumber(marcas.size),
        label: marcas.size === 1 ? 'marca cadastrada' : 'marcas cadastradas',
        tone: 'ok',
      }),
      statCard({
        iconName: 'gauge',
        value: precos.length ? formatMoney(valor) : '—',
        label: precos.length ? 'valor estimado do estoque' : 'sem preços cadastrados',
        tone: 'warn',
      }),
    ].join('');
  }

  function renderSkeleton() {
    corpo.innerHTML = Array.from(
      { length: 4 },
      (_, index) => `<tr class="skeleton-row">
        <td colspan="6"><div class="skeleton" style="width:${88 - index * 9}%"></div></td>
      </tr>`
    ).join('');
    tabelaWrap.hidden = false;
    vazio.hidden = true;
    contador.textContent = '';
  }

  function renderVazio() {
    tabelaWrap.hidden = true;
    vazio.hidden = false;

    if (carros.length === 0) {
      vazio.innerHTML = emptyState({
        iconName: 'car',
        title: 'Sua garagem está vazia',
        text: 'Cadastre o primeiro veículo para começar a acompanhar o estoque.',
        action: `<button class="btn btn--primary" type="button" data-acao="novo">
            ${icon('plus', 16)} Cadastrar veículo
          </button>`,
      });
      return;
    }

    vazio.innerHTML = emptyState({
      iconName: 'search',
      title: 'Nenhum veículo encontrado',
      text: `Não encontramos resultados para “${busca.trim()}”. Tente outro termo.`,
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
        title: 'Não foi possível carregar a garagem',
        text: falha,
        action: `<button class="btn btn--ghost" type="button" data-acao="recarregar">
            ${icon('refresh', 16)} Tentar novamente
          </button>`,
      });
      return;
    }

    const lista = veiculosFiltrados();

    resumo.textContent = carros.length
      ? `${formatNumber(carros.length)} ${carros.length === 1 ? 'veículo cadastrado' : 'veículos cadastrados'}`
      : 'Nenhum veículo cadastrado ainda';

    contador.textContent = busca.trim()
      ? `${formatNumber(lista.length)} de ${formatNumber(carros.length)}`
      : '';

    if (!lista.length) {
      renderVazio();
      return;
    }

    tabelaWrap.hidden = false;
    vazio.hidden = true;

    corpo.innerHTML = lista
      .map(
        (carro) => `<tr>
          <td>
            <div class="row-identity">
              <span class="avatar">${escapeHtml(
                String(carro.marca || carro.modelo || '?').slice(0, 2).toUpperCase()
              )}</span>
              <div class="row-identity__text">
                <div class="cell-title">${escapeHtml(carro.modelo || 'Sem modelo')}</div>
                <div class="cell-sub">${escapeHtml(carro.marca || 'Marca não informada')}</div>
              </div>
            </div>
          </td>
          <td>${carro.ano ? escapeHtml(carro.ano) : '<span class="cell-sub">—</span>'}</td>
          <td>${
            carro.placa
              ? `<span class="plate">${escapeHtml(carro.placa)}</span>`
              : '<span class="cell-sub">—</span>'
          }</td>
          <td>${carro.cor ? escapeHtml(carro.cor) : '<span class="cell-sub">—</span>'}</td>
          <td>${carro.preco !== undefined && carro.preco !== '' ? formatMoney(carro.preco) : '<span class="cell-sub">—</span>'}</td>
          <td>
            <div class="table__actions">
              <button class="icon-btn" type="button" title="Editar veículo"
                aria-label="Editar ${escapeHtml(carro.modelo || 'veículo')}"
                data-acao="editar" data-id="${escapeHtml(carro._id)}">${icon('edit', 17)}</button>
              <button class="icon-btn icon-btn--danger" type="button" title="Excluir veículo"
                aria-label="Excluir ${escapeHtml(carro.modelo || 'veículo')}"
                data-acao="excluir" data-id="${escapeHtml(carro._id)}">${icon('trash', 17)}</button>
            </div>
          </td>
        </tr>`
      )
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
      const lista = await api.garagem.list();
      carros = Array.isArray(lista) ? lista : [];
      falha = null;
    } catch (error) {
      if (error?.status === 0 || error?.status >= 500) falha = error.message;
      else falha = error?.message || 'Erro inesperado ao consultar a API.';
      carros = [];
    } finally {
      carregando = false;
      render();
    }
  }

  /* ------------------------------ formulário ---------------------------- */

  const buscarPorId = (id) => carros.find((carro) => carro._id === id);

  function abrirFormulario(carro = null) {
    const editando = Boolean(carro?._id);

    const content = `<form class="form-grid" id="carro-form" novalidate>
      <div class="form-error" id="carro-erro" hidden></div>
      ${CAMPOS.map((campo) =>
        field({ ...campo, value: carro?.[campo.name] ?? '' })
      ).join('')}
      <p class="form-note" style="grid-column:1/-1">
        Campos vazios não são salvos. Ao editar, deixar um campo em branco remove o valor.
      </p>
    </form>`;

    const modal = openModal({
      title: editando ? 'Editar veículo' : 'Novo veículo',
      subtitle: editando
        ? 'Atualize os dados do veículo no banco de dados.'
        : 'Preencha os dados para adicionar um veículo à garagem.',
      content,
      size: 'lg',
    });

    const form = modal.root.querySelector('#carro-form');
    const errorBox = modal.root.querySelector('#carro-erro');

    form.querySelectorAll('[data-uppercase]').forEach((input) => {
      input.addEventListener('input', () => {
        const pos = input.selectionStart;
        input.value = input.value.toUpperCase();
        input.setSelectionRange(pos, pos);
      });
    });

    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.className = 'btn btn--ghost';
    cancelar.textContent = 'Cancelar';
    cancelar.addEventListener('click', () => modal.close());

    const salvar = document.createElement('button');
    salvar.type = 'button';
    salvar.className = 'btn btn--primary';
    salvar.innerHTML = editando ? 'Salvar alterações' : 'Cadastrar veículo';
    salvar.addEventListener('click', () => form.requestSubmit());

    modal.footer.append(cancelar, salvar);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearFormError(errorBox);

      const dados = formValues(form);

      if (!dados.marca) {
        showFormError(errorBox, 'Informe a marca do veículo.');
        form.querySelector('[name="marca"]').focus();
        return;
      }
      if (!dados.modelo) {
        showFormError(errorBox, 'Informe o modelo do veículo.');
        form.querySelector('[name="modelo"]').focus();
        return;
      }

      if (dados.ano !== '' && toNumber(dados.ano) === null) {
        showFormError(errorBox, 'O ano precisa ser um número.');
        return;
      }
      if (dados.preco !== '' && toNumber(dados.preco) === null) {
        showFormError(errorBox, 'O preço precisa ser um número (ex.: 89.900,00).');
        return;
      }

      const payload = { ...dados };
      if (payload.ano !== '') payload.ano = toNumber(payload.ano);
      if (payload.preco !== '') payload.preco = toNumber(payload.preco);
      if (payload.placa) payload.placa = payload.placa.toUpperCase();

      if (!editando) {
        Object.keys(payload).forEach((chave) => {
          if (payload[chave] === '') delete payload[chave];
        });
      }

      setBusy(salvar, true, editando ? 'Salvando…' : 'Cadastrando…');

      try {
        const resposta = editando
          ? await api.garagem.update(carro._id, payload)
          : await api.garagem.create(payload);

        modal.close();
        toast(
          typeof resposta === 'string'
            ? resposta
            : editando
              ? 'Veículo atualizado com sucesso.'
              : 'Veículo cadastrado com sucesso.',
          'ok'
        );
        await carregar({ silencioso: true });
      } catch (error) {
        showFormError(errorBox, error?.message || 'Não foi possível salvar o veículo.');
        setBusy(salvar, false);
      }
    });
  }

  async function excluir(carro) {
    const nome = [carro.marca, carro.modelo].filter(Boolean).join(' ') || 'este veículo';

    const confirmado = await confirmDialog({
      title: 'Excluir veículo',
      message: `Tem certeza que deseja excluir <strong>${escapeHtml(
        nome
      )}</strong>? Essa ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      danger: true,
    });

    if (!confirmado) return;

    try {
      const resposta = await api.garagem.remove(carro._id);
      carros = carros.filter((item) => item._id !== carro._id);
      render();
      toast(typeof resposta === 'string' ? resposta : 'Veículo excluído.', 'ok');
    } catch (error) {
      toast(error?.message || 'Não foi possível excluir o veículo.', 'danger');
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
    const carro = buscarPorId(botao.dataset.id);
    if (!carro) return;

    if (botao.dataset.acao === 'editar') abrirFormulario(carro);
    if (botao.dataset.acao === 'excluir') excluir(carro);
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
