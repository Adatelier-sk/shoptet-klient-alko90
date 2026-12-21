(() => {
  const init = () => {
    const nav = document.querySelector('#navigation');
    if (!nav) return;

    document.getElementById('mega-menu-style')?.remove();
    const style = document.createElement('style');
    style.id = 'mega-menu-style';
    style.textContent = `
      @media (min-width:768px){
        #navigation{overflow:visible !important}
        #navigation .menu-level-1 > li{border:0 !important}
        #navigation .menu-level-1 > li > a{padding:25px 15px !important;margin:0 !important;color:#fff}
        #navigation .menu-level-1 > li > a > b{font-size:13px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;text-decoration:none !important}
        #navigation .menu-level-1 > li.ext > a > b::after{content:"";display:inline-block;width:5px;height:5px;margin-left:8px;border-right:1.2px solid currentColor;border-bottom:1.2px solid currentColor;transform:rotate(45deg);vertical-align:3px;opacity:.7}
        #navigation .menu-level-1 > li:hover > a,
        #navigation .menu-level-1 > li.exp > a{color:#c0714f !important}
        #navigation .menu-level-1 > li:hover > a > b,
        #navigation .menu-level-1 > li.exp > a > b{text-decoration:underline 2px #c0714f !important;text-underline-offset:9px !important}
       .navigation-in {line-height: 16px;}
       
        #navigation .navigation-in ul.menu-level-2{display:none !important;top:100% !important;margin-top:16px !important;left:0;width:100%;padding:40px 50px 50px !important;background:#f4f4f4 !important;border:0 !important;box-shadow:0 10px 30px rgba(0,0,0,.08);grid-template-columns:repeat(2,max-content);column-gap:60px;row-gap:22px;align-content:start;justify-content:start;min-height:370px}
        #navigation .menu-level-1 > li.ext:hover > ul.menu-level-2,
        #navigation .menu-level-1 > li.ext.exp > ul.menu-level-2{display:grid !important}
        #navigation .navigation-in ul.menu-level-2::before{content:"";position:absolute;top:-8px;left:calc(var(--mega-caret,40px) - 8px);width:0;height:0;border-left:8px solid transparent;border-right:8px solid transparent;border-bottom:8px solid #f4f4f4}
        #navigation .navigation-in ul.menu-level-2::after{content:"";position:absolute;left:0;right:0;top:-16px;height:16px}

        #navigation .navigation-in ul.menu-level-2 > li{display:block !important;flex:none !important;width:auto !important;min-height:0 !important;padding:0 !important;border:0 !important}
        #navigation .navigation-in ul.menu-level-2 > li > a.menu-image{display:none !important}
        #navigation .navigation-in ul.menu-level-2 > li > div{display:block !important;width:auto !important}

        #navigation .navigation-in ul.menu-level-2 .mega-link{display:inline-flex !important;align-items:center;padding:0 !important;font-size:13px !important;font-weight:700 !important;line-height:1.3 !important;letter-spacing:.02em;text-transform:uppercase !important;color:#2b2118 !important;background:none !important;width:auto !important}
        #navigation .navigation-in ul.menu-level-2 .mega-link::before{content:"";display:block;flex:0 0 auto;width:10px;height:2px;margin-right:10px;background:#c0714f !important}
        #navigation .navigation-in ul.menu-level-2 .mega-link::after{content:"";display:block;flex:0 0 auto;width:6px;height:6px;margin-left:8px;border-right:1.3px solid currentColor;border-bottom:1.3px solid currentColor;transform:rotate(-45deg)}
        #navigation .navigation-in ul.menu-level-2 .mega-link:hover{color:#c0714f !important}
        #navigation .navigation-in ul.menu-level-2 .mega-link span{text-decoration:none !important}

        #navigation .navigation-in ul.menu-level-2 > li.mega-head{grid-column:1 / -1;margin-bottom:18px !important}
        #navigation .mega-head__title{display:block;font-size:46px;font-weight:800;line-height:1;text-transform:uppercase;color:#2b2118}
        #navigation .navigation-in ul.menu-level-2 > li.mega-all{grid-column:1 / -1;margin-top:28px !important}
        #navigation .navigation-in ul.menu-level-2 > li.mega-all > a{display:inline-block !important;padding:0 !important;font-size:13px !important;font-weight:700 !important;text-transform:uppercase !important;color:#c0714f !important;text-decoration:underline !important;text-underline-offset:3px;background:none !important;width:auto !important}
        #navigation .navigation-in ul.menu-level-2 > li.mega-all > a::before{display:none !important}
        #navigation .navigation-in ul.menu-level-2 > li.mega-all > a:hover{text-decoration:none !important}
      }
      @media (max-width: 992px) and (min-width: 768px) {
      #navigation {background-color: #000000;}
     .menu-helper>span {color: #ffffff;font-size: 14px !important;text-transform: uppercase !important;font-weight: 700 !important;}
      }
      @media (max-width:767px){
        #navigation .mega-head,#navigation .mega-all{display:none !important}
      }
    `;
    document.head.appendChild(style);

    nav.querySelectorAll('.menu-level-1 > li.ext').forEach(li => {
      const top = li.querySelector(':scope > a');
      const sub = li.querySelector(':scope > ul.menu-level-2');
      if (!top || !sub) return;

      sub.querySelectorAll('.mega-head, .mega-all').forEach(el => el.remove());

      sub.querySelectorAll(':scope > li > div > a, :scope > li > a:not(.menu-image)').forEach(a => a.classList.add('mega-link'));

      const head = document.createElement('li');
      head.className = 'mega-head';
      head.setAttribute('role', 'none');
      head.innerHTML = `<span class="mega-head__title"></span>`;
      head.querySelector('.mega-head__title').textContent = (top.querySelector('b')?.textContent || top.textContent).trim();
      sub.insertBefore(head, sub.firstChild);

      const all = document.createElement('li');
      all.className = 'mega-all';
      all.setAttribute('role', 'none');
      const allLink = document.createElement('a');
      allLink.href = top.getAttribute('href');
      allLink.textContent = li.classList.contains('nav-manufacturers') ? 'Zobraziť všetky značky' : 'Zobraziť všetky kategórie';
      all.appendChild(allLink);
      sub.appendChild(all);

      const setCaret = () => sub.style.setProperty('--mega-caret', (li.offsetLeft + 30) + 'px');
      li.addEventListener('mouseenter', setCaret);
      setCaret();
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();