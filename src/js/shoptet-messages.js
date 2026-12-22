// Adapt native Shoptet messages without replacing the message text or links.
(() => {
  if (window.__alko90ToastsInit) return;
  window.__alko90ToastsInit = true;

  const AUTO_HIDE_MS = 5600;
  const states = new WeakMap();
  const selector = '.messages .msg';

  function hideMessage(msg) {
    const state = states.get(msg);
    if (!state || state.hiding || !msg.isConnected) return;
    state.hiding = true;
    clearTimeout(state.timer);
    msg.classList.add('alko-toast-hide');
    const remove = () => {
      if (!msg.isConnected || !state.hiding) return;
      const wrapper = msg.closest('.msg-wrapper');
      msg.remove();
      // A wrapper can contain more than one native notification.
      if (wrapper && !wrapper.querySelector('.msg')) wrapper.remove();
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) remove();
    else setTimeout(remove, 230);
  }

  function enhanceMessage(msg) {
    if (!msg.matches(selector) || states.has(msg)) return;

    const container = msg.querySelector('.container');
    if (!container) return;
    const stack = msg.closest('.messages');
    if (!stack) return;
    stack.classList.add('alko-toast-stack');
    msg.classList.add('alko-toast');
    const error = msg.matches('.msg-error, .msg-danger');
    if (!msg.closest('[aria-live], [role="alert"], [role="status"]')) {
      msg.setAttribute('role', error ? 'alert' : 'status');
    }

    const icon = document.createElement('span');
    icon.className = 'alko-toast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = msg.matches('.msg-success') ? '✓' : error || msg.matches('.msg-warning') ? '!' : 'i';

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'alko-toast-close';
    close.setAttribute('aria-label', 'Zatvoriť upozornenie');
    close.addEventListener('click', event => {
      event.stopPropagation();
      hideMessage(msg);
    });
    msg.append(icon, close);

    const state = { timer: null, remaining: AUTO_HIDE_MS, started: 0, hiding: false, hovered: false, focused: false };
    states.set(msg, state);

    const pause = () => {
      if (!state.timer) return;
      clearTimeout(state.timer);
      state.timer = null;
      state.remaining = Math.max(0, state.remaining - (Date.now() - state.started));
    };
    const resume = () => {
      if (state.hiding || state.hovered || state.focused || state.timer || !msg.isConnected) return;
      state.started = Date.now();
      state.timer = setTimeout(() => {
        state.timer = null;
        hideMessage(msg);
      }, state.remaining);
    };

    msg.addEventListener('mouseenter', () => { state.hovered = true; pause(); });
    msg.addEventListener('mouseleave', () => { state.hovered = false; resume(); });
    msg.addEventListener('focusin', () => { state.focused = true; pause(); });
    msg.addEventListener('focusout', event => {
      if (msg.contains(event.relatedTarget)) return;
      state.focused = false;
      resume();
    });
    resume();
  }

  const enhanceAll = () => document.querySelectorAll(selector).forEach(enhanceMessage);

  // Observe new notifications only; no repeated scan of the entire page on AJAX.
  const observer = new MutationObserver(records => {
    const candidates = new Set();
    records.forEach(record => {
      record.addedNodes.forEach(node => {
        if (node.nodeType !== 1) return;
        const closest = node.closest(selector);
        if (closest) candidates.add(closest);
        node.querySelectorAll(selector).forEach(msg => candidates.add(msg));
      });
    });
    candidates.forEach(enhanceMessage);
  });

  enhanceAll();
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('ShoptetDOMPageLoaded', enhanceAll);
  document.addEventListener('ShoptetDOMContentLoaded', enhanceAll);
})();
