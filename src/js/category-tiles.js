(function () {
  if (!document.body.classList.contains('type-category')) return;
  const attributes = ['src', 'data-src', 'srcset', 'data-srcset'];
  let scheduled = false;
  function update() {
    scheduled = false;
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
    childList: true, subtree: true, attributes: true, attributeFilter: attributes
  });
})();
