document.querySelectorAll('.menu-helper > span').forEach(span => {
  if (span.querySelector('b')) return;
  const bold = document.createElement('b');
  while (span.firstChild) bold.appendChild(span.firstChild);
  span.appendChild(bold);
});
