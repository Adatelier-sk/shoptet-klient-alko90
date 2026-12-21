(function () {
  'use strict';
  function normalize(value) {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[:.]+$/g, '').replace(/\s+/g,' ').trim();
  }
  function text(el) {
    return el ? el.textContent.replace(/\s+/g,' ').trim() : '';
  }
  function node(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value) element.textContent = value;
    return element;
  }
  function productParameters(detail) {
    const rows = new Map();
    detail.querySelectorAll('table.detail-parameters tr').forEach(row => {
      const header = text(row.querySelector('th .row-header-label') || row.querySelector('th'));
      const value = text(row.querySelector('td'));
      if (header && value && !/^(?:[-–—]|n\/a|neuvedene|nezadane)$/i.test(normalize(value))) rows.set(normalize(header), value);
    });
    return rows;
  }
  function firstValue(rows, labels) {
    for (const label of labels) if (rows.has(label)) return rows.get(label);
    return '';
  }
  function showFacts(detail, rows) {
    const form = detail.querySelector('#product-detail-form');
    if (!form) return;
    const values = [
      ['Objem', firstValue(rows,['objem','objem flase','velkost balenia','objem (l)','objem (ml)','objem balenia','objem v litroch'])],
      ['Alkohol', firstValue(rows,['alkohol','obsah alkoholu','obsah alkoholu (%)','obsah alkoholu (% obj.)','alkohol (%)','alkohol %','abv'])],
      ['Pôvod', firstValue(rows,['povod','krajina povodu','krajina','krajina vyroby','stat povodu'])]
    ].filter(item => item[1]);
    let list = form.querySelector('.alko-product-facts');
    if (!values.length) { if (list) list.remove(); return; }
    if (!list) {
      list = node('ul','alko-product-facts');
      list.setAttribute('aria-label','Základné parametre produktu');
      const target = form.querySelector('table.detail-parameters') || form.querySelector('.p-to-cart-block');
      if (!target) return;
      target.before(list);
    }
    const signature = JSON.stringify(values);
    if (list.dataset.values === signature) return;
    list.dataset.values = signature;
    list.replaceChildren(...values.map(([label,value]) => {
      const item = node('li');
      item.append(node('span','',label),node('strong','',value));
      return item;
    }));
  }
  function shortDescription(detail, rows) {
    const inner = detail.querySelector('.p-detail-inner');
    let desc = detail.querySelector('.p-short-description');
    if (!inner) return;
    const tastes = [];
    const tasteLabels = ['chut a vona','chut a aroma','chut','vona','aroma','chutovy profil','aromaticky profil','chutove vlastnosti'];
    tasteLabels.forEach(key => {
      const value = rows.get(key);
      if (value) value.split(/[,;\n]+/).map(v => v.trim()).filter(Boolean).forEach(v => {
        if (!tastes.some(t => normalize(t) === normalize(v))) tastes.push(v);
      });
    });
    if (!desc && !tastes.length) return;
    if (!desc) {
      desc = node('div','p-short-description');
      desc.dataset.alkoTasteOnly = 'true';
      inner.after(desc);
    }
    if (inner.nextElementSibling !== desc) inner.after(desc);
    let copy = desc.querySelector('.alko-short-copy');
    if (!copy && desc.dataset.alkoTasteOnly !== 'true') {
      copy = node('div','alko-short-copy');
      const oldContent = desc.querySelector('.p-short-description-content');
      const oldTitle = desc.querySelector('.p-short-description-title');
      const oldLink = desc.querySelector('.p-short-description-link');
      const content = oldContent || node('div','p-short-description-content');
      if (!oldContent) while (desc.firstChild) content.appendChild(desc.firstChild);
      const title = oldTitle || node('h2','p-short-description-title');
      title.textContent = 'Popis produktu';
      const link = oldLink || node('a','p-short-description-link');
      const tabTarget = detail.querySelector('#tab-content') || detail.querySelector('.p-detail-tabs-wrapper');
      if (tabTarget && !tabTarget.id) tabTarget.id = 'alko-detail-tabs';
      if (tabTarget) link.href = '#' + tabTarget.id;
      link.textContent = 'Detailný popis produktu';
      copy.append(title,content);
      if (tabTarget) copy.append(link);
      desc.prepend(copy);
    }
    let taste = desc.querySelector('.alko-taste');
    if (!tastes.length) {
      if (taste) taste.remove();
      desc.classList.remove('alko-has-taste');
      if (desc.dataset.alkoTasteOnly === 'true') desc.remove();
      return;
    }
    if (!taste) {
      taste = node('section','alko-taste');
      taste.append(node('h2','alko-taste-title','Chuť a vôňa'),node('ul','alko-taste-list'));
      desc.append(taste);
    }
    const list = taste.querySelector('ul');
    const signature = JSON.stringify(tastes);
    if (list.dataset.values !== signature) {
      list.dataset.values = signature;
      list.replaceChildren(...tastes.map(value => node('li','',value)));
    }
    desc.classList.toggle('alko-has-taste',Boolean(copy));
    if (!copy) taste.classList.add('alko-taste-only');
  }
  function placeRecommendations(detail) {
    const tabs = detail.querySelector('.p-detail-tabs-wrapper');
    if (!tabs) return;
    const scope = detail.closest('main') || detail;
    const alternative = scope.querySelector('.products-alternative-wrapper');
    const altHeader = scope.querySelector('.products-alternative-header');
    if (alternative) {
      if (altHeader && !alternative.contains(altHeader) && altHeader.nextElementSibling !== alternative) alternative.before(altHeader);
      if (alternative.nextElementSibling !== tabs) {
        if (altHeader && !alternative.contains(altHeader)) tabs.before(altHeader);
        tabs.before(alternative);
      }
    }
    const related = scope.querySelector('.products-related-wrapper');
    const relatedHeader = scope.querySelector('.products-related-header');
    if (related && !tabs.contains(related) && (tabs.compareDocumentPosition(related) & Node.DOCUMENT_POSITION_PRECEDING)) {
      if (relatedHeader && !related.contains(relatedHeader)) tabs.after(relatedHeader);
      (relatedHeader && !related.contains(relatedHeader) ? relatedHeader : tabs).after(related);
    }
  }
  function cleanClone(el) {
    const clone = el.cloneNode(true);
    [clone,...clone.querySelectorAll('*')].forEach(child => {
      ['id','data-testid','itemprop','itemscope','itemtype','aria-describedby','aria-labelledby'].forEach(attr=>child.removeAttribute(attr));
    });
    return clone;
  }
  function miniProduct(detail) {
    const description = detail.querySelector('.description-inner');
    const form = detail.querySelector('#product-detail-form');
    if (!description || !form || !description.querySelector('.basic-description') || description.querySelector('.mini-product')) return;
    const nameEl = detail.querySelector('h1');
    const gallery = detail.querySelector('.p-main-image');
    const box = node('aside','mini-product');
    box.setAttribute('aria-label','Produkt');
    const img = node('img','mini-product-image');
    img.loading = 'lazy';
    img.alt = text(nameEl);
    // Pin the first gallery image, independently of the currently selected thumbnail.
    const firstThumbnail = detail.querySelector('.p-thumbnails a.p-thumbnail[href]');
    const nativeImg = gallery && gallery.querySelector('img');
    const primarySrc = (firstThumbnail && firstThumbnail.href) || (nativeImg && (nativeImg.currentSrc || nativeImg.src));
    if (primarySrc) img.src = primarySrc;
    img.hidden = !primarySrc;
    const name = node('strong','mini-product-name',text(nameEl));
    const availability = node('div','mini-product-availability');
    const price = node('div','mini-product-price');
    const button = node('button','btn btn-conversion mini-product-cart','Do košíka');
    button.type = 'button';
    box.append(img,name,availability,price,button);
    description.append(box);
    function currentButton() { return form.querySelector('.p-to-cart-block .add-to-cart-button'); }
    let previousAvailability = '', previousPrice = '';
    function sync() {
      const nativePrice = form.querySelector('.p-to-cart-block .p-final-price-wrapper');
      const nativeAvailability = form.querySelector('.availability-label');
      const nativeButton = currentButton();
      const availClone = nativeAvailability ? cleanClone(nativeAvailability) : null;
      const availSignature = availClone ? availClone.outerHTML : '';
      if (previousAvailability !== availSignature) {
        previousAvailability = availSignature;
        availability.replaceChildren(...(availClone ? [availClone] : []));
      }
      availability.hidden = !nativeAvailability;
      const priceClone = nativePrice ? cleanClone(nativePrice) : null;
      const priceSignature = priceClone ? priceClone.outerHTML : '';
      if (previousPrice !== priceSignature) {
        previousPrice = priceSignature;
        price.replaceChildren(...(priceClone ? [priceClone] : []));
      }
      price.hidden = !nativePrice;
      const hidden = nativeButton && (nativeButton.classList.contains('kosik-skryte') || nativeButton.getClientRects().length === 0);
      button.textContent = hidden && form.querySelector('.p-to-cart-block.v-kosiku') ? 'Upraviť množstvo' : text(nativeButton) || 'Do košíka';
      button.disabled = !nativeButton || nativeButton.disabled || nativeButton.getAttribute('aria-disabled') === 'true';
      button.hidden = !nativeButton;
    }
    button.addEventListener('click', () => {
      const nativeButton = currentButton();
      if (!nativeButton || nativeButton.disabled) return;
      if (nativeButton.getClientRects().length === 0 || nativeButton.classList.contains('kosik-skryte')) {
        const cart = form.querySelector('.p-to-cart-block');
        if (cart) cart.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
        const input = cart && cart.querySelector('input.amount');
        if (input && input.getClientRects().length) input.focus({preventScroll:true});
      } else nativeButton.click();
    });
    let scheduled = false;
    function schedule() {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {scheduled=false;sync();});
    }
    const observer = new MutationObserver(schedule);
    observer.observe(form,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','disabled','aria-disabled']});
    form.addEventListener('change',schedule);
    sync();
  }
  function init() {
    if (!document.body.classList.contains('type-product')) return;
    const detail = document.querySelector('.p-detail');
    if (!detail) return;
    const wrapper = detail.querySelector('.p-to-cart-block .p-final-price-wrapper');
    if (wrapper) {
      const save = wrapper.querySelector('.price-save');
      const final = wrapper.querySelector('.price-final');
      if (save && final && final.nextElementSibling !== save) final.after(save);
      // Match the Piquero price layout: old price on its own row below the current price.
      const standard = wrapper.querySelector('.price-standard');
      if (standard) wrapper.after(standard);
    }
    const params = productParameters(detail);
    showFacts(detail,params);
    shortDescription(detail,params);
    placeRecommendations(detail);
    const basic = detail.querySelector('.basic-description');
    if (basic && !basic.querySelector('.alko-detail-heading')) {
      const first = basic.firstElementChild;
      if (!first || !/^h[1-3]$/i.test(first.tagName) || !normalize(text(first)).includes('popis produktu')) {
        basic.prepend(node('h2','alko-detail-heading','Detailný popis produktu'));
      }
    }
    miniProduct(detail);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
