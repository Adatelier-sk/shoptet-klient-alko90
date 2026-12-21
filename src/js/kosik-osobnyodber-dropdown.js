(function () {
  function init() {
  if (!document.body.classList.contains('in-krok-1')) return;

  var ids = ['shipping-84', 'shipping-81', 'shipping-87', 'shipping-93'];
  var items = ids.map(function (id) {
    return document.getElementById(id);
  }).filter(Boolean);

  if (!items.length || document.querySelector('.radio-wrapper')) return;

  var wrapper = document.createElement('details');
  wrapper.className = 'radio-wrapper';

  var summary = document.createElement('summary');

  var arrowBox = document.createElement('span');
  arrowBox.className = 'rw-arrow-box';
  var arrow = document.createElement('span');
  arrow.className = 'rw-arrow';
  arrowBox.appendChild(arrow);

  var title = document.createElement('strong');
  title.className = 'rw-title';
  title.textContent = 'Osobný odber';

  var price = document.createElement('span');
  price.className = 'rw-price';

  var source = Array.prototype.find.call(items[0].querySelectorAll('*'), function (el) {
    return el.children.length === 0 && el.textContent.trim().toUpperCase() === 'ZADARMO';
  });

  if (source) {
    var clone = source.cloneNode(true);
    clone.removeAttribute('id');
    price.appendChild(clone);
  } else {
    var fallback = document.createElement('strong');
    fallback.className = 'rw-price-fallback';
    fallback.textContent = 'ZADARMO';
    price.appendChild(fallback);
  }

  summary.appendChild(arrowBox);
  summary.appendChild(title);
  summary.appendChild(price);
  wrapper.appendChild(summary);

  items[0].parentNode.insertBefore(wrapper, items[0]);

  items.forEach(function (el) {
    wrapper.appendChild(el);
  });

  if (wrapper.querySelector('input:checked')) {
    wrapper.open = true;
  }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
