(() => {
  const init = () => {
    const nav = document.querySelector('.top-navigation-bar');
    const headerTop = document.querySelector('.header-top');
    if (!nav && !headerTop) return;
    document.querySelector('.promo-top-bar')?.remove();

    const style = document.createElement('style');
    style.id = 'promo-top-bar-style';
    style.textContent = `
      .promo-top-bar{background:#fbb534;height:50px;width:100%;position:relative;z-index:100}
      .promo-top-bar__inner{max-width:1418px;height:100%;margin:0 auto;padding-left:20px;display:flex;align-items:center;justify-content:space-between;gap:20px;}
      .promo-top-bar__text{color:#1a1a1a;font-size:12px;font-weight:600;text-decoration:underline;}
      .promo-top-bar__text:hover{color:#1a1a1a;text-decoration:none}
      .promo-top-bar__close{flex:0 0 auto;width:24px;height:24px;padding:0;border:0;background:none;cursor:pointer;display:flex;align-items:center;justify-content:center}
      .promo-top-bar__close svg{width:16px;height:16px;stroke:#1a1a1a;stroke-width:2}
      @media (max-width: 992px) and (min-width: 768px) {.promo-top-bar__inner {max-width: 747px;}}
      @media (max-width:767px){.promo-top-bar__text{font-size:11px;white-space:normal;line-height:1.3}.promo-top-bar__inner{padding-right:20px;}}
    `;
    document.getElementById('promo-top-bar-style')?.remove();
    document.head.appendChild(style);

    const bar = document.createElement('div');
    bar.className = 'promo-top-bar';
    bar.innerHTML = `
      <div class="promo-top-bar__inner">
        <a class="promo-top-bar__text" href="/aktualne-akcie"><strong>BLACK FRIDAY FINÁLE:</strong> zľavy až do 40 % a doprava zadarmo už od 50 € (bežne od 120 €). Len do nedele.</a>
        <button type="button" class="promo-top-bar__close" aria-label="Zavrieť">
          <svg viewBox="0 0 16 16" fill="none"><path d="M2 2l12 12M14 2L2 14"/></svg>
        </button>
      </div>
    `;

    const mq = window.matchMedia('(max-width:767px)');
    const place = () => {
      const target = (mq.matches ? headerTop : nav) || nav || headerTop;
      if (target.previousElementSibling !== bar) target.parentNode.insertBefore(bar, target);
    };

    bar.querySelector('.promo-top-bar__close').addEventListener('click', () => {
      mq.removeEventListener('change', place);
      bar.remove();
    });

    mq.addEventListener('change', place);
    place();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();