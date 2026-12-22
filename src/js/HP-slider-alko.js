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

    const mobile = window.matchMedia('(max-width: 767px)');
    const perView = () => (innerWidth >= 1200 ? 5 : innerWidth >= 768 ? 3 : 2);
    const trackOf = g => g.wrapper.querySelector('.products-block');

    const update = () => {
      const g = groups[current];
      const track = trackOf(g);
      if (!track) return;
      const pv = perView();
      const max = Math.max(0, track.children.length - pv);
      g.index = Math.min(Math.max(g.index, 0), max);
      if (mobile.matches) {
        // Use the real distance between the first and selected card. The
        // negative gutters and fractional card widths must not accumulate.
        const first = track.children[0];
        const target = track.children[g.index];
        const offset = first && target
          ? target.getBoundingClientRect().left - first.getBoundingClientRect().left
          : 0;
        // Reset any residual native scrolling on older browsers without clip.
        g.wrapper.scrollLeft = 0;
        const slider = track.closest('.product-slider');
        if (slider) slider.scrollLeft = 0;
        track.scrollLeft = 0;
        track.style.setProperty('transform', `translateX(${-offset}px)`, 'important');
      } else {
        track.style.setProperty('transform', `translateX(-${g.index * 100 / pv}%)`, 'important');
      }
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

    const move = direction => {
      groups[current].index += direction;
      update();
    };
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    window.addEventListener('resize', update);

    // Keep a single source of truth (index) for arrows and swipes. Do not
    // allow Shoptet's native slider to scroll the same track a second time.
    let gesture = null;
    const touchOptions = { capture: true, passive: false };
    const identify = (touches, id) => [...touches].find(t => t.identifier === id);
    panels.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) {
        gesture = null;
        return;
      }
      const touch = e.touches[0];
      gesture = {
        id: touch.identifier, x: touch.clientX, y: touch.clientY,
        group: current, axis: null, mobile: mobile.matches
      };
      if (gesture.mobile) e.stopPropagation();
    }, touchOptions);
    panels.addEventListener('touchmove', e => {
      if (!gesture) return;
      if (gesture.mobile) e.stopPropagation();
      if (e.touches.length !== 1) {
        gesture = null;
        return;
      }
      const touch = identify(e.touches, gesture.id);
      if (!touch) return;
      const dx = touch.clientX - gesture.x;
      const dy = touch.clientY - gesture.y;
      if (!gesture.axis && Math.max(Math.abs(dx), Math.abs(dy)) >= 8) {
        gesture.axis = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y';
      }
      if (gesture.mobile && gesture.axis === 'x' && e.cancelable) e.preventDefault();
    }, touchOptions);
    panels.addEventListener('touchend', e => {
      if (!gesture) return;
      const start = gesture;
      const touch = identify(e.changedTouches, start.id);
      if (!touch) return;
      gesture = null;
      if (start.mobile) e.stopPropagation();
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const horizontal = start.axis !== 'y' && Math.abs(dx) > Math.abs(dy) * 1.15;
      if (horizontal && Math.abs(dx) >= 35 && start.group === current) {
        if (start.mobile && e.cancelable) e.preventDefault();
        move(dx < 0 ? 1 : -1);
      }
    }, touchOptions);
    panels.addEventListener('touchcancel', e => {
      if (gesture?.mobile) e.stopPropagation();
      gesture = null;
    }, touchOptions);

    activate(0);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();