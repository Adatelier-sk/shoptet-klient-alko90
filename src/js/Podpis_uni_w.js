(function () {
  const signature = document.getElementById('signature');
  if (!signature || signature.querySelector('.AdatelierSignature')) return;
  const link = document.createElement('a');
  link.href = 'https://adatelier.sk/';
  link.className = 'AdatelierSignature';
  link.style.marginLeft = '5px';
  link.textContent = 'a Adatelier';
  signature.appendChild(link);
})();
