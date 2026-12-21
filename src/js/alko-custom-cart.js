(() => {
  const init = () => {
    const css = `
      @media (min-width:768px){
        #header .navigation-buttons a.cart-count[data-target="cart"]{display:flex;align-items:center;height:50px;line-height:1;padding:0 20px;background:#2b7a5a;color:#fff;border-radius:4px;font-size:14px;transition:background .2s ease-out}
        #header .navigation-buttons a.cart-count[data-target="cart"]:hover,
        #header .navigation-buttons a.cart-count[data-target="cart"]:focus{background:#236649;color:#fff}
        #header .navigation-buttons a.cart-count[data-target="cart"]::before{content:"";display:block;flex:0 0 auto;width:26px;height:26px;margin:0 14px 0 0;font-size:0;line-height:0;background:url("${alkoAsset('cart-white.png')}") no-repeat center/contain}
        #header .navigation-buttons a.cart-count[data-target="cart"]::after{content:"";display:block;flex:0 0 auto;width:6px;height:6px;margin:-4px 0 0 8px;border-right:1.5px solid #fff;border-bottom:1.5px solid #fff;transform:rotate(45deg)}
        #header .navigation-buttons a.cart-count[data-target="cart"] .cart-price{display:inline-flex !important;align-items:center;height:auto;font-size:14px;font-weight:500;line-height:1;color:#fff}
        #header .navigation-buttons a.cart-count[data-target="cart"] .cart-price::before{content:"Košík";display:flex;align-items:center;height:22px;margin-right:14px;padding-right:14px;border-right:1px solid rgba(255,255,255,.35)}
        #header .navigation-buttons a[data-target="cart"] i{left:35px;top:12px;color:#2c7a5a;font-weight:600;background: white;}
      }
      @media (max-width: 992px) {
        #header .navigation-buttons a {margin-left: 0;}
      }
    `;
    document.getElementById('custom-cart-style')?.remove();
    const style = document.createElement('style');
    style.id = 'custom-cart-style';
    style.textContent = css;
    document.head.appendChild(style);

    const mq = window.matchMedia('(min-width:768px)');
    const fixPrice = () => {
      if (!mq.matches) return;
      document.querySelectorAll('#header .navigation-buttons .cart-price').forEach(el => {
        if (el.textContent.trim() === 'Prázdny košík') el.textContent = '0,00 €';
      });
    };
    fixPrice();
    mq.addEventListener('change', fixPrice);

    window.__customCartObserver?.disconnect();
    window.__customCartObserver = new MutationObserver(fixPrice);
    window.__customCartObserver.observe(document.querySelector('#header') || document.body, { childList: true, subtree: true, characterData: true });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();