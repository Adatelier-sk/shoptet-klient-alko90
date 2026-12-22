(function () {
  'use strict';
  // The chosen shipping method and the visibility of the pickup list are
  // separate states. A native selection change opens/closes the list only
  // when the selected shipping ID actually changes.
  function syncOpenState(state, selectedId, isPickup) {
    if (!selectedId || selectedId === state.selectedId) return state;
    return { selectedId: selectedId, open: Boolean(isPickup) };
  }

  function init() {
    if (!document.body.classList.contains('in-krok-1')) return;

    var table = null;
    var state = { selectedId: null, open: false };
    var queued = false;
    var fallbackIds = ['shipping-84', 'shipping-81', 'shipping-87', 'shipping-93'];

    function radio(row) {
      return row.querySelector('input[type="radio"][name="shippingId"]');
    }
    function pickupRows(container) {
      return Array.from(container.children).filter(function (row) {
        var input = radio(row);
        return row.classList.contains('radio-wrapper') && input &&
          (input.dataset.code === 'personal-collection' || fallbackIds.includes(row.id));
      });
    }
    function setText(el, value) {
      if (el.textContent !== value) el.textContent = value;
    }
    function makeToggle() {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'alko-pickup-toggle';
      button.innerHTML = '<span class="alko-pickup-arrow" aria-hidden="true"></span>' +
        '<span class="alko-pickup-heading"><strong>Osobný odber</strong><small class="alko-pickup-count"></small></span>' +
        '<span class="alko-pickup-price"></span>';
      button.addEventListener('click', function () {
        state.open = !state.open;
        render();
      });
      return button;
    }
    function addHours(row) {
      var tooltip = row.querySelector('.question-tooltip[data-original-title], .question-tooltip[title]');
      var label = row.querySelector('label');
      if (!tooltip || !label) return;
      var source = tooltip.getAttribute('data-original-title') || tooltip.getAttribute('title') || '';
      // Render the configured tooltip as plain text; never inject its HTML.
      var hours = source.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '').trim();
      if (!hours) return;
      var el = label.querySelector('.alko-pickup-hours');
      if (!el) {
        el = document.createElement('span');
        el.className = 'alko-pickup-hours';
        var price = label.querySelector('[data-testid="billingMethodPrice"]');
        label.insertBefore(el, price || null);
      }
      setText(el, hours);
      if (!tooltip.classList.contains('alko-pickup-hours-source')) tooltip.classList.add('alko-pickup-hours-source');
    }
    function render() {
      var current = document.getElementById('order-shipping-methods');
      if (!current) return;
      if (current !== table) table = current;
      var rows = pickupRows(table);
      var toggle = table.querySelector(':scope > .alko-pickup-toggle');
      if (!rows.length) {
        if (toggle) toggle.remove();
        table.classList.remove('alko-pickup-open', 'alko-pickup-selected', 'alko-pickup-uniform-price');
        return;
      }
      if (!toggle) {
        toggle = makeToggle();
        table.insertBefore(toggle, rows[0]);
      }
      // Preserve direct-child relationships and original native radio inputs.
      // Keep collection methods adjacent, even when their admin order changes.
      var previous = toggle;
      rows.forEach(function (row) {
        if (!row.classList.contains('alko-pickup-option')) row.classList.add('alko-pickup-option');
        if (previous.nextElementSibling !== row) previous.after(row);
        previous = row;
        addHours(row);
      });

      var selectedRow = rows.find(function (row) { return radio(row).checked; });
      var selected = Boolean(selectedRow);
      var checked = table.querySelector('input[type="radio"][name="shippingId"]:checked');
      state = syncOpenState(state, checked && checked.id, selected);
      var open = state.open;
      table.classList.toggle('alko-pickup-open', open);
      table.classList.toggle('alko-pickup-selected', selected);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-controls', rows.map(function (row) { return row.id; }).filter(Boolean).join(' '));

      var n = rows.length;
      var count = n + (n === 1 ? ' predajňa' : n < 5 ? ' predajne' : ' predajní');
      var selectedName = selectedRow && selectedRow.querySelector('.shipping-billing-name');
      setText(toggle.querySelector('.alko-pickup-count'), !open && selectedName ? selectedName.textContent.trim() : count);
      toggle.classList.toggle('alko-pickup-awaiting', open && !selected);
      var prices = rows.map(function (row) { return row.querySelector('[data-testid="billingMethodPrice"]'); });
      var allFree = prices.every(function (price) { return price && price.classList.contains('for-free'); });
      table.classList.toggle('alko-pickup-uniform-price', allFree);
      setText(toggle.querySelector('.alko-pickup-price'), allFree ? prices[0].textContent.trim() : '');
    }

    function schedule() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        render();
      });
    }
    document.addEventListener('change', function (event) {
      if (!event.target.matches('#order-shipping-methods input[type="radio"][name="shippingId"]')) return;
      schedule();
    });
    render();
    // Handle Shoptet's asynchronous updates, including replacement of the delivery list.
    var scope = document.querySelector('.cart-inner');
    if (scope) new MutationObserver(schedule).observe(scope, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['checked','disabled','class','data-original-title','title']});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
