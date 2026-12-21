(function () {
  const SEL = '#simple-variants-select';
  const WRAP_ID = 'custom_simple-variants';

  function formatPrice(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return '';
    try {
      return new Intl.NumberFormat('sk-SK', { style: 'currency', currency: 'EUR' }).format(num);
    } catch {
      return (num.toFixed(2) + ' €').replace('.', ',');
    }
  }

  function parseVariant(option) {
    const raw = option.textContent.replace(/\s+/g, ' ').trim();
    const afterColon = raw.includes(':') ? raw.split(':').slice(1).join(':') : raw;
    const label = afterColon.split(' - ')[0].trim();
    const availMatch = raw.match(/-\s*([^()]+?)(?:\s*\(|$)/i);
    const availability = (availMatch ? availMatch[1] : '').trim();
    const priceAttr = option.getAttribute('data-customerprice');
    const price = formatPrice(priceAttr);
    const inStock = /Skladom/i.test(availability);
    return { label, availability, price, inStock, value: option.value };
  }

  function buildUI() {
    const select = document.querySelector(SEL);
    if (!select) return;
    const old = document.getElementById(WRAP_ID);
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.id = WRAP_ID;
    wrap.className = 'custom-variants';
    const options = [...select.options].filter(o => o.value);
    options.forEach(o => {
      const { label, availability, price, inStock, value } = parseVariant(o);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'custom-variant-pill ' + (inStock ? 'is-stock' : 'is-not-stock');
      btn.textContent = label;
      btn.setAttribute('data-value', value);
      btn.setAttribute('aria-pressed', 'false');
      const parts = [];
      if (availability) parts.push(availability);
      if (price) parts.push(price);
      const tooltip = parts.join(' · ');
      if (tooltip) {
        btn.setAttribute('data-tooltip', tooltip);
        btn.title = tooltip;
      }
      btn.addEventListener('click', () => {
        select.value = value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        [...wrap.querySelectorAll('.custom-variant-pill.is-active')].forEach(b => {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
      });
      wrap.appendChild(btn);
    });
    select.classList.add('custom-variants-hidden');
    select.parentElement.appendChild(wrap);
    syncActiveFromSelect();
  }

  function syncActiveFromSelect() {
    const select = document.querySelector(SEL);
    const wrap = document.getElementById(WRAP_ID);
    if (!select || !wrap) return;
    const activeVal = select.value || '';
    [...wrap.querySelectorAll('.custom-variant-pill')].forEach(p => {
      const isActive = p.getAttribute('data-value') === activeVal && activeVal !== '';
      p.classList.toggle('is-active', isActive);
      p.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function init() {
    buildUI();
    const select = document.querySelector(SEL);
    if (select && !select.dataset._customVariantsBound) {
      select.addEventListener('change', syncActiveFromSelect);
      select.dataset._customVariantsBound = '1';
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  document.addEventListener('ShoptetDOMContentLoaded', init);
  document.addEventListener('ShoptetDOMProductsLoaded', init);
  document.addEventListener('ShoptetDOMSearchResultsLoaded', init);
})();