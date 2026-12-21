(() => {
  const init = () => {
    if (document.querySelector('.tips-section')) return;
    const headings = [...document.querySelectorAll('.homepage-group-title[class*="homepage-products-heading-"]')];
    const groups = headings.map(h => {
      const m = h.className.match(/homepage-products-heading-(\d+)/);
      const list = m && document.getElementById('products-' + m[1]);
      const wrapper = list && (list.closest('.products-wrapper') || list);
      return wrapper ? { heading: h, wrapper, label: h.textContent.trim() } : null;
    }).filter(Boolean);
    if (!groups.length) return;



    const section = document.createElement('div');
    section.className = 'tips-section';
    const header = document.createElement('div');
    header.className = 'tips-header';
    header.innerHTML = `
      <h2 class="tips-title">Naše tipy pre vás</h2>
      <p class="tips-subtitle">Každý mesiac vyberáme to <strong>najlepšie</strong> z nášho sortimentu – ikonické značky, limitované edície aj zaujímavé novinky.</p>
    `;
    const tabs = document.createElement('div');
    tabs.className = 'tips-tabs';
    const panels = document.createElement('div');
    panels.className = 'tips-panels';
    const nav = document.createElement('div');
    nav.className = 'tips-nav';
    nav.innerHTML = `
      <button type="button" class="tips-nav__btn tips-nav__prev" aria-label="Predchádzajúce"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button type="button" class="tips-nav__btn tips-nav__next" aria-label="Nasledujúce"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    `;
    section.append(header, tabs, panels, nav);
    groups[0].heading.parentNode.insertBefore(section, groups[0].heading);

    const prev = nav.querySelector('.tips-nav__prev');
    const next = nav.querySelector('.tips-nav__next');
    let current = 0;

    const perView = () => (innerWidth >= 1200 ? 5 : innerWidth >= 768 ? 3 : 2);
    const trackOf = g => g.wrapper.querySelector('.products-block');

    const update = () => {
      const g = groups[current];
      const track = trackOf(g);
      if (!track) return;
      const pv = perView();
      const max = Math.max(0, track.children.length - pv);
      g.index = Math.min(Math.max(g.index, 0), max);
      track.style.setProperty('transform', `translateX(-${g.index * 100 / pv}%)`, 'important');
      prev.disabled = g.index === 0;
      next.disabled = g.index >= max;
    };

    const activate = i => {
      current = i;
      groups.forEach((g, j) => {
        g.tab.classList.toggle('is-active', j === i);
        g.wrapper.classList.toggle('is-active', j === i);
      });
      update();
    };

    groups.forEach((g, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tips-tab';
      btn.textContent = g.label;
      btn.addEventListener('click', () => activate(i));
      tabs.appendChild(btn);
      g.tab = btn;
      g.heading.style.display = 'none';
      g.wrapper.classList.add('tips-panel');
      panels.appendChild(g.wrapper);
      g.index = 0;
    });

    prev.addEventListener('click', () => { groups[current].index--; update(); });
    next.addEventListener('click', () => { groups[current].index++; update(); });
    window.addEventListener('resize', update);

    let startX = null;
    panels.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    panels.addEventListener('touchend', e => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { groups[current].index += dx < 0 ? 1 : -1; update(); }
      startX = null;
    });

    activate(0);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();