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

    const style = document.createElement('style');
    style.id = 'tips-section-style';
    style.textContent = `
      .tips-section{position:relative;isolation:isolate;margin:60px auto;padding:50px 0}
      .tips-section::before{content:"";position:absolute;top:0;bottom:0;left:50%;width:100vw;margin-left:-50vw;background:#faf6f1;z-index:-1}
      .tips-header{text-align:center;margin-bottom:30px}
      .tips-title{margin:0 0 18px;font-size:38px;font-weight:800;line-height:1.15;color:#2b2118}
      .tips-subtitle{max-width:620px;margin:0 auto !important;font-size:16px;font-weight:400;line-height:1.5;color:#8a8a8a}
      .tips-tabs{display:flex;justify-content:center;flex-wrap:wrap;gap:12px 16px;margin-bottom:40px}
      .tips-tab{background:#fff;border:1px solid #e6dfd6;border-radius:999px;padding:8px 28px;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.02em;color:#2b2118;cursor:pointer;transition:color .2s,border-color .2s}
      .tips-tab:hover{color:#713730;border-color:#713730;}
      .tips-tab.is-active{color:#fff;border-color:transparent;background:#713730;}
      .tips-section .tips-panel{display:none !important;padding:0 !important;overflow:hidden !important}
      .tips-section .tips-panel.is-active{display:block !important}
      .tips-section .tips-panel > *:not(.product-slider){display:none !important}
      .tips-section .product-slider{width:auto !important;margin:0 !important;padding:4px 0 !important;overflow:hidden !important}
      .tips-section .product-slider > *:not(.products-block){display:none !important}
      .tips-section .products-block{display:flex !important;flex-wrap:nowrap !important;width:auto !important;margin:0 -8px !important;transition:transform .45s ease}
      .tips-section .products-block > *{display:block !important;flex:0 0 20% !important;width:20% !important;max-width:none !important;margin:0 !important;padding:0 8px !important;border:0 !important;box-shadow:none !important}
      .tips-section .products-block > * .product{width:100% !important;max-width:none !important;margin:0 !important;padding:0 !important;border:0 !important}
      .tips-section .products-block .p{display:flex !important;flex-direction:column;width:100% !important;height:100%;padding:18px !important;text-align:left;background:#fff;border:1px solid #ece6df !important;border-radius:16px;transition:box-shadow .25s}
      .tips-section .products-block .p:hover{box-shadow:0 6px 16px rgba(43,33,28,.1)}
      .tips-section .products-block .p .p-code{display:none !important}
      .tips-section .products-block .p .flags .flag{border-radius:999px;padding:4px 10px}
      .tips-section .products-block .p .p-in{display:flex;flex-direction:column;flex:1;padding:0 !important}
      .tips-section .products-block .p .p-in-in{order:0}
      .tips-section .products-block .p .name{padding:0 !important;margin:10px 0 8px;font-weight:700;color:#2b2118;min-height:0 !important;height:auto !important}
      .tips-section .products-block .p .availability span{color:#2e8a57;font-weight:600}
      .tips-section .products-block .p .availability > span:first-child::before{content:"";display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:50%;background:#2e8a57;vertical-align:1px}
      .tips-section .products-block .p .osobny-odber{order:1;margin:4px 0 0;font-size:13px}
      .tips-section .products-block .p .p-bottom{order:2;margin-top:auto;padding:12px 0 0 !important}
      .tips-section .products-block .p .prices{padding:0 !important;margin:8px 0}
      .tips-section .products-block .p .price-final,.tips-section .products-block .p .price-final strong{padding:0 !important;margin:0 !important}
      .tips-section .products-block .p .price-final strong{font-size:20px;color:inherit}
      .tips-section .products-block .p .p-bottom > div .p-tools{display:block !important;width:100%;margin-top:10px;padding:0 !important}
      .tips-section .products-block .p .p-tools form{display:block !important;width:100%}
      .tips-section .products-block .p .p-tools .quantity{display:none !important}
      .tips-section .products-block .p .p-tools .btn{font-weight: 600 !important;display:flex !important;align-items:center;justify-content:center;width:100% !important;margin:0 !important;padding:6px 16px;border:0;border-radius:999px;background:#713730;color:#fff;font-weight:700}
      .tips-section .products-block .p img{max-width:100% !important;height:auto !important}
      @media (max-width:1199px){.tips-section .products-block > *{flex-basis:33.3333% !important;width:33.3333% !important}}
      @media (min-width:768px) and (max-width:1199px){
        .tips-tabs{flex-wrap:nowrap;gap:10px}
        .tips-tab{font-size:13px;white-space:nowrap;padding:10px 18px}
      }
      @media (max-width:767px){
        .tips-title{font-size:28px}
        .tips-subtitle{font-size:14px}
        .tips-tabs{gap:8px;margin-bottom:30px}
        .tips-tab{padding:10px 18px}
        .tips-section .products-block > *{flex-basis:50% !important;width:50% !important;padding:0 5px !important}
        .tips-section .products-block{margin:0 -5px !important}
        .tips-section .products-block .p{padding:12px !important}
      }
      .tips-nav{display:flex;justify-content:flex-end;gap:8px;margin-top:20px}
      .tips-nav__btn{width:50px;height:50px;flex:0 0 50px;border:0;border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;background:#2D241B;cursor:pointer;transition:background .2s,opacity .2s}
      .tips-nav__btn svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:1.8}
      .tips-nav__btn:not(:disabled):hover{background:#493b2e}
      .tips-nav__btn:focus-visible{outline:2px solid #713730;outline-offset:3px}
      .tips-nav__btn:disabled{opacity:.5;cursor:default}
      @media(prefers-reduced-motion:reduce){.tips-nav__btn{transition:none}}
    `;
    document.head.appendChild(style);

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