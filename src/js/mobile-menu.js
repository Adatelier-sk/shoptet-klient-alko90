// Mobile-only presentation of Shoptet's live menu tree. Native window
// opening/closing and every destination remain owned by Shoptet.
(() => {
  const mobile = window.matchMedia('(max-width: 767px)');
  const opened = 'navigation-window-visible';
  let nav, panel, scroll, trail, toggle, active = false;
  const primary = new Set(['/rum/', '/cognac-brandy/', '/sampanske/', '/whisky/', '/gin/', '/vodka/', '/darcekove-balenia/']);
  const excluded = /rezervovan|sledovanie produkt|obľúben|obluben/i;
  const useful = /kontakt|predajne|veľkoobchod|velkoobchod|blog|obchodné podmienky|degust|eventov/i;
  const path = href => {
    try { return new URL(href, location.href).pathname.replace(/\/?$/, '/'); }
    catch (_) { return ''; }
  };
  const make = (tag, cls, label) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (label) e.textContent = label;
    if (tag === 'button') e.type = 'button';
    return e;
  };
  const readLink = a => {
    if (!a) return null;
    const label = (a.querySelector('b, span:not(.submenu-arrow)')?.textContent || a.textContent).trim();
    const href = a.getAttribute('href');
    if (!label || excluded.test(label) || !href || !/^(?:https?:\/\/|\/[^/]|\/\/)/i.test(href)) return null;
    return { label, href };
  };
  const readTree = list => [...list.children].flatMap(li => {
    if (li.matches('.mega-head,.mega-all')) return [];
    const item = readLink(li.querySelector(':scope > a:not(.menu-image), :scope > div > a:not(.menu-image)'));
    if (!item) return [];
    const children = li.querySelector(':scope > ul, :scope > div > ul');
    return [{ ...item, children: children ? readTree(children) : [] }];
  });
  const distinct = items => {
    const seen = new Set();
    return items.filter(item => {
      if (!item) return false;
      const key = path(item.href);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };
  function close() {
    if (document.body.classList.contains(opened) && toggle) toggle.click();
  }
  function row(item) {
    const branch = item.children?.length;
    const e = make(branch ? 'button' : 'a', 'alko-mm-row', item.label);
    if (branch) {
      e.classList.add('alko-mm-next');
      e.addEventListener('click', () => {
        trail.push({ item, y: scroll.scrollTop });
        renderLevel(true);
      });
    } else e.href = item.href;
    return e;
  }
  function group(label, entries) {
    if (!entries.length) return;
    const section = make('section', 'alko-mm-group');
    section.append(make('h2', 'alko-mm-heading', label));
    const list = make('div', 'alko-mm-list');
    entries.forEach(item => list.append(row(item)));
    section.append(list);
    scroll.append(section);
  }
  function renderLevel(focus = false, restoreY = 0) {
    scroll.replaceChildren();
    const current = trail[trail.length - 1]?.item;
    if (!current) {
      group('Produkty', panel.menuProducts);
      group('Užitočné odkazy', panel.menuUseful);
      group('Môj účet', panel.menuAccount);
    } else {
      const back = make('button', 'alko-mm-back', trail.length === 1 ? 'Hlavné kategórie' : trail[trail.length - 2].item.label);
      back.addEventListener('click', () => {
        const previous = trail.pop();
        renderLevel(true, previous.y);
      });
      scroll.append(back);
      group(current.label, current.children);
      if (current.href) {
        const all = make('a', 'alko-mm-all', 'Zobraziť všetko – ' + current.label);
        all.href = current.href;
        scroll.append(all);
      }
    }
    scroll.scrollTop = restoreY;
    if (focus) (scroll.querySelector('.alko-mm-back, .alko-mm-row') || panel.querySelector('.alko-mm-close'))?.focus({ preventScroll: true });
  }
  function topOffset() {
    if (!active) return;
    const header = toggle?.closest('#header');
    const bottom = header?.getBoundingClientRect().bottom || 0;
    // Keep the existing header accessible when it is on screen.
    const top = Math.max(0, Math.min(Math.round(bottom), Math.max(0, window.innerHeight - 240)));
    nav.style.setProperty('--alko-mm-top', top + 'px');
  }
  function build() {
    nav = document.querySelector('#navigation');
    toggle = document.querySelector('a[data-target="navigation"][data-testid="hamburgerMenu"]');
    const root = nav?.querySelector('.navigation-in > .menu-level-1');
    if (!root || !toggle) return false;
    const tree = readTree(root);
    if (!tree.length) return false;
    const main = tree.filter(item => primary.has(path(item.href)));
    const extras = tree.filter(item => !primary.has(path(item.href)) && !useful.test(item.label) && item.label !== 'Značky');
    const brands = tree.filter(item => item.label === 'Značky');
    const information = distinct([
      ...tree.filter(item => useful.test(item.label)),
      ...[...document.querySelectorAll('.top-navigation-bar a, #footer a, footer a')].map(readLink).filter(item => item && useful.test(item.label))
    ]);
    const promo = readLink(document.querySelector('.promo-top-bar__text'));
    const offers = promo && /akcie/i.test(path(promo.href)) ? [{ ...promo, label: 'Aktuálne akcie' }] : [];
    const account = distinct([...nav.querySelectorAll('.navigationActions a')].map(readLink));
    panel = make('div', 'alko-mm-panel');
    panel.menuProducts = [...main, ...(extras.length ? [{label: 'Ďalšie produkty', children: extras}] : []), ...brands, ...offers];
    panel.menuUseful = information;
    panel.menuAccount = account;
    const bar = make('div', 'alko-mm-bar');
    bar.append(make('span', 'alko-mm-title', 'Menu'));
    const closeButton = make('button', 'alko-mm-close');
    closeButton.setAttribute('aria-label', 'Zavrieť menu');
    closeButton.addEventListener('click', close);
    bar.append(closeButton);
    scroll = make('div', 'alko-mm-scroll');
    panel.append(bar, scroll);
    trail = [];
    renderLevel();
    const backdrop = make('button', 'alko-mm-backdrop');
    backdrop.setAttribute('aria-label', 'Zavrieť menu');
    backdrop.tabIndex = -1;
    backdrop.addEventListener('click', close);
    nav.append(backdrop, panel);
    nav.classList.add('alko-mm-ready');
    return true;
  }
  function synchronize() {
    const shouldOpen = mobile.matches && document.body.classList.contains(opened);
    if (shouldOpen && !active) {
      if (!build()) return;
      active = true;
      topOffset();
      toggle.setAttribute('aria-expanded', 'true');
      panel.querySelector('.alko-mm-close').focus({ preventScroll: true });
    } else if (!shouldOpen && active) {
      const restore = panel.contains(document.activeElement);
      active = false;
      panel.remove();
      nav.querySelector('.alko-mm-backdrop')?.remove();
      nav.classList.remove('alko-mm-ready');
      nav.style.removeProperty('--alko-mm-top');
      toggle.setAttribute('aria-expanded', 'false');
      if (restore && mobile.matches) toggle.focus({ preventScroll: true });
      panel = null;
    }
  }
  new MutationObserver(synchronize).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  mobile.addEventListener('change', synchronize);
  window.addEventListener('resize', topOffset, { passive: true });
  document.addEventListener('keydown', e => {
    if (active && e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  }, true);
  synchronize();
})();
