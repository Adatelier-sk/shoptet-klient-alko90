(function () {
  function replaceFlags() {
    const target = document.querySelector('.p-image-wrapper #wrap');
    document.querySelectorAll('.flag-oficialny-distributor:not(img)').forEach(flag => {
      const img = document.createElement('img');
      img.src = alkoAsset('of-distributor.svg');
      img.className = flag.className;
      img.alt = 'Oficiálny distribútor';
      if (target && !flag.closest('.product')) {
        target.appendChild(img);
        flag.remove();
      } else {
        flag.replaceWith(img);
      }
    });
  }
  replaceFlags();
  document.addEventListener('ShoptetDOMProductsLoaded', replaceFlags);
  document.addEventListener('ShoptetDOMSearchResultsLoaded', replaceFlags);
})();
