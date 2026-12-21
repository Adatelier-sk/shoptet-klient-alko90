(function () {
  if (!document.body.classList.contains('type-category')) return;
  const attributes = ['src', 'data-src', 'srcset', 'data-srcset'];
  let scheduled = false;
  // Shoptet's native button links to the listing heading, not the top of the page.
  // Delegate the click so it still works after filtering or loading more products.
  const topSelector = '.listingControls .goToTop__button';
  document.addEventListener('click', event => {
    const button = event.target.closest && event.target.closest(topSelector);
    if (!button || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top: 0, behavior: reducedMotion ? 'instant' : 'smooth'});
  }, true);
  function updateTopLink() {
    document.querySelectorAll(topSelector).forEach(button => {
      if (button.getAttribute('href') !== '#') button.setAttribute('href', '#');
      if (button.getAttribute('aria-label') !== 'Hore na začiatok stránky') {
        button.setAttribute('aria-label', 'Hore na začiatok stránky');
      }
    });
  }
  function updateCount() {
    const heading = document.querySelector('.category-top h1.category-title');
    if (!heading) return;
    const existing = heading.parentElement.querySelector('.alko-category-count');
    // Use Shoptet's total, not the number of cards on the current page.
    const pagination = document.querySelector('#category-header .category-header-pagination');
    const total = document.querySelector('.listingControls .itemsTotal strong') ||
      (pagination && /položiek\s+celkom/i.test(pagination.textContent) && pagination.querySelector('strong:last-of-type')) ||
      document.querySelector('#filters .filter-total-count strong');
    const raw = total ? total.textContent.replace(/[\s\u00a0\u202f]/g, '') : '';
    if (!/^\d+$/.test(raw)) {
      if (existing) existing.remove();
      return;
    }
    const number = Number(raw);
    const noun = number === 1 ? 'produkt' : number >= 2 && number <= 4 ? 'produkty' : 'produktov';
    const label = number.toLocaleString('sk-SK') + ' ' + noun;
    const count = existing || document.createElement('p');
    count.className = 'alko-category-count';
    if (count.textContent !== label) count.textContent = label;
    if (heading.nextElementSibling !== count) heading.after(count);
  }
  function update() {
    scheduled = false;
    updateCount();
    updateTopLink();
    document.querySelectorAll('li > a > span.image').forEach(image => {
      const anchor = image.parentElement;
      const text = anchor.querySelector('span.text');
      if (!text) return;
      anchor.parentElement.classList.add('sc-tile');
      if (!text.parentElement.classList.contains('sc-box')) {
        let box = anchor.querySelector('.sc-box');
        if (!box) {
          box = document.createElement('span');
          box.className = 'sc-box';
          anchor.appendChild(box);
        }
        box.appendChild(text);
      }
      image.querySelectorAll('img').forEach(img => {
        attributes.forEach(attribute => {
          const value = img.getAttribute(attribute);
          if (value && value.includes('/thumb/')) {
            img.setAttribute(attribute, value.replace(/\/thumb\//g, '/orig/'));
          }
        });
      });
    });
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }
  update();
  new MutationObserver(schedule).observe(document.body, {
    childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: attributes
  });
})();
