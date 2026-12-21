(function () {
  function upravCenu() {
    var wrapper = document.querySelector('.p-final-price-wrapper');
    if (!wrapper) return;

    var save = wrapper.querySelector('.price-save');
    var final = wrapper.querySelector('.price-final');
    if (save && final) {
      final.after(save);
    }

    var standard = wrapper.querySelector('.price-standard');
    if (standard) {
      wrapper.after(standard);
    }
  }

  function upravKratkyPopis() {
    var inner = document.querySelector('.p-detail-inner');
    var desc = document.querySelector('.p-short-description');
    if (!inner || !desc) return;

    inner.after(desc);

    if (desc.querySelector('.p-short-description-content')) return;

    var content = document.createElement('div');
    content.className = 'p-short-description-content';

    while (desc.firstChild) {
      content.appendChild(desc.firstChild);
    }

    var title = document.createElement('h3');
    title.className = 'p-short-description-title';
    title.textContent = 'Krátky popis';

    var link = document.createElement('a');
    link.href = '#tab-content';
    link.className = 'p-short-description-link';
    link.textContent = 'DETAILNÝ POPIS PRODUKTU';

    desc.appendChild(title);
    desc.appendChild(content);
    desc.appendChild(link);
  }

  function presunPodobneProdukty() {
    var header = document.querySelector('.products-alternative-header');
    var slider = document.querySelector('.products-alternative-wrapper');
    var tabs = document.querySelector('.p-detail-tabs-wrapper');
    if (!tabs) return;

    if (header) tabs.before(header);
    if (slider) tabs.before(slider);
  }

  function vytvorMiniProdukt() {
    if (!window.matchMedia('(min-width: 992px)').matches) return;

    var target = document.querySelector('.extended-description');
    if (!target || document.querySelector('.mini-product')) return;

    var imageLink = document.querySelector('.p-main-image');
    var nameEl = document.querySelector('h1');
    var availability = document.querySelector('.availability-label');
    var price = document.querySelector('.p-final-price-wrapper');
    var cartBtn = document.querySelector('.add-to-cart-button');

    var box = document.createElement('div');
    box.className = 'mini-product';

    if (imageLink) {
      var innerImg = imageLink.querySelector('img');
      var src = innerImg ? innerImg.currentSrc || innerImg.src : imageLink.getAttribute('href');
      if (src) {
        var img = document.createElement('img');
        img.className = 'mini-product-image';
        img.src = src;
        img.alt = nameEl ? nameEl.textContent.trim() : '';
        box.appendChild(img);
      }
    }

    if (nameEl) {
      var name = document.createElement('strong');
      name.className = 'mini-product-name';
      name.textContent = nameEl.textContent.trim();
      box.appendChild(name);
    }

    if (availability) {
      var avail = availability.cloneNode(true);
      avail.classList.add('mini-product-availability');
      avail.removeAttribute('data-testid');
      box.appendChild(avail);
    }

    if (price) {
      var priceCopy = price.cloneNode(true);
      priceCopy.classList.add('mini-product-price');
      priceCopy.querySelectorAll('[data-testid]').forEach(function (el) {
        el.removeAttribute('data-testid');
      });
      box.appendChild(priceCopy);
    }

    if (cartBtn) {
      var btn = cartBtn.cloneNode(true);
      btn.classList.add('mini-product-cart');
      btn.type = 'button';
      btn.removeAttribute('data-testid');
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        cartBtn.click();
      });
      box.appendChild(btn);
    }

    target.after(box);
  }

  function init() {
    if (!document.body.classList.contains('type-product')) return;
    upravCenu();
    upravKratkyPopis();
    presunPodobneProdukty();
    vytvorMiniProdukt();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();