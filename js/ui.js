/* ============================================================
   Componentes e utilitários de UI (sem dependências)
   ============================================================ */

const ICONS = {
  car: '<path d="M4 16.5V13l2.2-4.2A2.5 2.5 0 0 1 8.4 7.5h7.2a2.5 2.5 0 0 1 2.2 1.3L20 13v3.5"/><path d="M4 13h16"/><circle cx="7.5" cy="17.5" r="1.7"/><circle cx="16.5" cy="17.5" r="1.7"/>',
  users:
    '<path d="M16 19v-1.4a3.6 3.6 0 0 0-3.6-3.6H7.6A3.6 3.6 0 0 0 4 17.6V19"/><circle cx="10" cy="8" r="3.2"/><path d="M20 19v-1.4a3.6 3.6 0 0 0-2.7-3.5M15.6 5.2a3.2 3.2 0 0 1 0 5.6"/>',
  user: '<circle cx="12" cy="8" r="3.4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  edit: '<path d="M4.5 19.5h4L19 9a2.1 2.1 0 0 0-3-3L5.5 16.5z"/><path d="m14.5 7.5 2 2"/>',
  trash:
    '<path d="M4 7h16"/><path d="M9.5 7V5.2h5V7"/><path d="M6.5 7 7.4 20h9.2l.9-13"/><path d="M10.5 11v5M13.5 11v5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 13 4.5 4.5L19 7"/>',
  logout:
    '<path d="M14 12H4"/><path d="m7.5 8.5-3.5 3.5 3.5 3.5"/><path d="M11 5h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-6"/>',
  refresh:
    '<path d="M20 11a8 8 0 0 0-13.6-5.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 13.6 5.5L20 16"/><path d="M20 20v-4h-4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chevron: '<path d="m9.5 6 6 6-6 6"/>',
  shield:
    '<path d="M12 3.2 5.5 6v5.6c0 4 2.8 7 6.5 8.5 3.7-1.5 6.5-4.5 6.5-8.5V6z"/><path d="m9.2 11.8 2 2 3.6-3.8"/>',
  power: '<path d="M12 4v7.5"/><path d="M7.6 6.9a7 7 0 1 0 8.8 0"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.6"/><path d="m4.2 7.2 7.8 5.9 7.8-5.9"/>',
  lock: '<rect x="4.5" y="10" width="15" height="10" rx="2.6"/><path d="M8 10V7.6a4 4 0 0 1 8 0V10"/>',
  eye: '<path d="M2.6 12S6 5.8 12 5.8 21.4 12 21.4 12 18 18.2 12 18.2 2.6 12 2.6 12Z"/><circle cx="12" cy="12" r="2.9"/>',
  eyeOff:
    '<path d="m4 4 16 16"/><path d="M9.7 5.9A9.4 9.4 0 0 1 12 5.6c6 0 9.4 6.4 9.4 6.4a17.6 17.6 0 0 1-2.4 3.2M6.4 7.6A16.4 16.4 0 0 0 2.6 12S6 18.4 12 18.4a9.7 9.7 0 0 0 3.2-.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  alert:
    '<circle cx="12" cy="12" r="9"/><path d="M12 7.6V13"/><circle cx="12" cy="16.4" r=".95" fill="currentColor" stroke="none"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11.2v5"/><circle cx="12" cy="7.8" r=".95" fill="currentColor" stroke="none"/>',
  inbox:
    '<path d="M4 13h4l1.4 2.4h5.2L16 13h4"/><path d="M6.2 5h11.6L21 13v4.6a2.4 2.4 0 0 1-2.4 2.4H5.4A2.4 2.4 0 0 1 3 17.6V13z"/>',
  database:
    '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/>',
  gauge: '<path d="M12 13.5 16 9"/><path d="M20.4 17a9 9 0 1 0-16.8 0"/><circle cx="12" cy="14.5" r="1.4" fill="currentColor" stroke="none"/>',
  settings:
    '<path d="M4 7.5h8M17.5 7.5H20M4 16.5h3M12.5 16.5H20"/><circle cx="14.7" cy="7.5" r="2.2"/><circle cx="9.7" cy="16.5" r="2.2"/>',
  key: '<circle cx="8" cy="15.5" r="3.4"/><path d="m10.6 13 7.6-7.6M15 8.6l2.4 2.4M12.6 11l2 2"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  tag: '<path d="M11.4 4H20v8.6L11 21.5 2.5 13z"/><circle cx="16.2" cy="7.8" r="1.4"/>',
};

export function icon(name, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

export function escapeHtml(value) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, (char) => map[char]);
}

export function initials(value) {
  const base = String(value || '').split('@')[0].replace(/[._\-+]+/g, ' ').trim();
  const parts = base.split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const letters =
    parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2);
  return letters.toUpperCase();
}

export function toNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const text = String(value).trim();
  const normalized = text.includes(',')
    ? text.replace(/\./g, '').replace(',', '.')
    : text.replace(/\s/g, '');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatMoney(value) {
  const parsed = toNumber(value);
  if (parsed === null) return value ? String(value) : '—';
  return brl.format(parsed);
}

export function formatNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? new Intl.NumberFormat('pt-BR').format(parsed) : '—';
}

export function debounce(fn, wait = 220) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

/* ------------------------------ toasts ------------------------------ */

const toastStack = document.getElementById('toast-stack');

export function toast(message, type = 'info', timeout = 4200) {
  if (!toastStack) return;

  while (toastStack.children.length >= 3) {
    toastStack.firstElementChild.remove();
  }

  const glyph =
    type === 'ok' ? 'check' : type === 'danger' ? 'alert' : type === 'warn' ? 'alert' : 'info';

  const node = document.createElement('div');
  node.className = `toast toast--${type}`;
  node.innerHTML = `${icon(glyph, 17)}<span>${escapeHtml(message)}</span>`;
  toastStack.appendChild(node);

  const remove = () => {
    node.style.transition = 'opacity .18s ease, transform .18s ease';
    node.style.opacity = '0';
    node.style.transform = 'translateY(6px)';
    setTimeout(() => node.remove(), 190);
  };

  const timer = setTimeout(remove, timeout);
  node.addEventListener('click', () => {
    clearTimeout(timer);
    remove();
  });
}

/* ------------------------------ modals ------------------------------ */

const registry = new Map();

function trapFocus(event, container) {
  const focusable = container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

export function openModal({ title, subtitle = '', content = '', size = 'md', onClose } = {}) {
  const host = document.getElementById('modal-root');
  const previousFocus = document.activeElement;

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal modal--${size}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <header class="modal__head">
        <div>
          <h2 id="modal-title">${escapeHtml(title)}</h2>
          ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
        </div>
        <button class="icon-btn" type="button" data-close aria-label="Fechar">${icon('x')}</button>
      </header>
      <div class="modal__body modal__body--pad"></div>
      <footer class="modal__foot"></footer>
    </div>`;

  const body = backdrop.querySelector('.modal__body');
  body.innerHTML = content;

  host.appendChild(backdrop);
  document.body.style.overflow = 'hidden';

  let closed = false;
  let onKey = null;

  const close = () => {
    if (closed) return;
    closed = true;
    if (onKey) document.removeEventListener('keydown', onKey);
    registry.delete(backdrop);
    backdrop.remove();
    if (!registry.size) document.body.style.overflow = '';
    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus();
    }
    if (typeof onClose === 'function') onClose();
  };

  onKey = (event) => {
    if (event.key === 'Escape') close();
    if (event.key === 'Tab') trapFocus(event, backdrop);
  };

  registry.set(backdrop, close);
  document.addEventListener('keydown', onKey);
  backdrop.querySelector('[data-close]').addEventListener('click', close);
  backdrop.addEventListener('mousedown', (event) => {
    if (event.target === backdrop) close();
  });

  requestAnimationFrame(() => {
    const target = backdrop.querySelector('input, select, textarea, button:not([data-close])');
    if (target) target.focus();
  });

  return {
    root: backdrop,
    body,
    footer: backdrop.querySelector('.modal__foot'),
    close,
  };
}

export function closeAllModals() {
  for (const close of [...registry.values()]) close();
}

export function confirmDialog({
  title = 'Confirmar ação',
  message = '',
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
} = {}) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
      modal.close();
    };

    const modal = openModal({
      title,
      size: 'sm',
      content: `<p class="confirm__text">${message}</p>`,
    });

    const cancel = document.createElement('button');
    cancel.className = 'btn btn--ghost';
    cancel.type = 'button';
    cancel.textContent = cancelLabel;
    cancel.addEventListener('click', () => finish(false));

    const confirm = document.createElement('button');
    confirm.className = `btn ${danger ? 'btn--danger' : 'btn--primary'}`;
    confirm.type = 'button';
    confirm.textContent = confirmLabel;
    confirm.addEventListener('click', () => finish(true));

    modal.footer.append(cancel, confirm);
  });
}

/* ------------------------------ inputs ------------------------------ */

export function field(options) {
  const {
    label,
    name,
    type = 'text',
    value = '',
    placeholder = '',
    required = false,
    hint = '',
    full = false,
    autocomplete = 'off',
    min,
    max,
    step,
    maxlength,
    inputmode,
    disabled = false,
    textarea = false,
    iconName = null,
    uppercase = false,
  } = options;

  const id = `f-${name}`;
  const attrs = [
    `id="${id}"`,
    `name="${name}"`,
    `placeholder="${escapeHtml(placeholder)}"`,
    `autocomplete="${autocomplete}"`,
    required ? 'required' : '',
    disabled ? 'disabled' : '',
    min !== undefined ? `min="${min}"` : '',
    max !== undefined ? `max="${max}"` : '',
    step !== undefined ? `step="${step}"` : '',
    maxlength !== undefined ? `maxlength="${maxlength}"` : '',
    inputmode ? `inputmode="${inputmode}"` : '',
    uppercase ? 'data-uppercase="true"' : '',
  ]
    .filter(Boolean)
    .join(' ');

  let control;
  if (textarea) {
    control = `<textarea class="textarea" ${attrs}>${escapeHtml(value)}</textarea>`;
  } else if (iconName) {
    control = `<div class="input-wrap">
        <span class="input-wrap__icon">${icon(iconName, 16)}</span>
        <input class="input" type="${type}" value="${escapeHtml(value)}" ${attrs}>
      </div>`;
  } else {
    control = `<input class="input" type="${type}" value="${escapeHtml(value)}" ${attrs}>`;
  }

  return `<div class="field${full ? ' field--full' : ''}">
    <label class="field__label" for="${id}">${escapeHtml(label)}${required ? ' <span>*</span>' : ''}</label>
    ${control}
    ${hint ? `<p class="field__hint">${escapeHtml(hint)}</p>` : ''}
  </div>`;
}

export function formValues(form) {
  const data = {};
  for (const element of form.elements) {
    if (!element.name) continue;
    if (element.type === 'checkbox') {
      data[element.name] = element.checked;
    } else {
      data[element.name] = element.value.trim();
    }
  }
  return data;
}

export function setBusy(button, busy, busyLabel = 'Salvando…') {
  if (!button) return;
  if (busy) {
    button.dataset.label = button.innerHTML;
    button.disabled = true;
    button.innerHTML = `<span class="spinner spinner--sm"></span> ${escapeHtml(busyLabel)}`;
  } else {
    button.disabled = false;
    if (button.dataset.label) button.innerHTML = button.dataset.label;
  }
}

export function showFormError(container, message) {
  if (!container) return;
  container.innerHTML = `<div class="alert alert--danger">${icon('alert', 16)}<span>${escapeHtml(
    message
  )}</span></div>`;
  container.hidden = false;
}

export function clearFormError(container) {
  if (!container) return;
  container.innerHTML = '';
  container.hidden = true;
}

export function emptyState({ iconName = 'inbox', title, text = '', action = '' }) {
  return `<div class="empty">
    <div class="empty__icon">${icon(iconName, 24)}</div>
    <h3>${escapeHtml(title)}</h3>
    ${text ? `<p>${escapeHtml(text)}</p>` : ''}
    ${action}
  </div>`;
}

export function statCard({ iconName, value, label, tone = '' }) {
  return `<article class="stat">
    <div class="stat__icon ${tone ? `stat__icon--${tone}` : ''}">${icon(iconName, 20)}</div>
    <div>
      <div class="stat__value">${escapeHtml(value)}</div>
      <div class="stat__label">${escapeHtml(label)}</div>
    </div>
  </article>`;
}
