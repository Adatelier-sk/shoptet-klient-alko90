const KOSIK_BLOKY = ".p-to-cart-block, .p-tools";
const KOSIK_ONESKORENIE = 400;
const KOSIK_OTAZKA = "Skutočne chcete odstrániť tento produkt z košíka?";

const KOSIK_CSS = `
.kosik-skryte{display:none!important}
.kosik-pocet{margin-left:0!important}
.kosik-modal{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.4);z-index:10000}
.kosik-modal.kosik-skryte{display:none!important}
.kosik-modal-box{max-width:450px;width:calc(100% - 40px);padding:36px 28px 28px;background:#fff;border-radius:6px;box-shadow:0 8px 32px rgba(0,0,0,.2);color:#555;text-align:center;box-sizing:border-box}
.kosik-modal-ikona{display:flex;align-items:center;justify-content:center;width:72px;height:72px;margin:0 auto 24px;border:3px solid #c9dbe3;border-radius:50%;color:#86a9b9;box-sizing:border-box;font-size:54px;}
.kosik-modal-box p{margin:0 0 24px;color:#555}
.kosik-modal-tlacidla{display:flex;gap:10px;justify-content:center}
.kosik-modal-tlacidla button{padding:12px 20px;border-radius:3px;cursor:pointer}
.kosik-modal-tlacidla .kosik-nie{background:#fff;border:1px solid #e3e3e3;color:#d6404f}
.kosik-modal-tlacidla .kosik-nie:hover{border-color:#d6404f}
.kosik-modal-tlacidla .kosik-ano{background:#2e241c;border:1px solid #2e241c;color:#fff}
.kosik-modal-tlacidla .kosik-ano:hover{background:#45332b;border-color:#45332b}
`;

const kosikStav = new WeakMap();

function kosikStavBloku(blok) {
  if (!kosikStav.has(blok)) kosikStav.set(blok, { cakam: false, casovac: null, poistka: null });
  return kosikStav.get(blok);
}

function kosikObsah() {
  try {
    if (typeof getShoptetDataLayer === "function") return getShoptetDataLayer("cart") || [];
  } catch (e) {}
  try {
    return window.dataLayer[0].shoptet.cart || [];
  } catch (e) {}
  return [];
}

function kosikPriceId(blok) {
  const form = blok.closest("form") || blok.querySelector("form") || blok.parentElement;
  const input = form && form.querySelector('input[name="priceId"]');
  return input ? String(input.value) : null;
}

function kosikPolozka(blok) {
  const priceId = kosikPriceId(blok);
  if (!priceId) return null;
  return kosikObsah().find(p => String(p.priceId) === priceId) || null;
}

function kosikCasti(blok) {
  const tlacidlo = blok.querySelector(".add-to-cart-button");
  let pocet = blok.querySelector(".add-to-cart");
  if (!pocet || (tlacidlo && pocet.contains(tlacidlo))) pocet = blok.querySelector(".quantity");
  return {
    pocet,
    input: blok.querySelector("input.amount"),
    tlacidlo
  };
}

function kosikZobraz(blok, vKosiku) {
  const c = kosikCasti(blok);
  blok.classList.toggle("v-kosiku", vKosiku);
  if (c.pocet && c.tlacidlo && !c.pocet.contains(c.tlacidlo) && c.tlacidlo.previousElementSibling !== c.pocet) {
    c.tlacidlo.parentNode.insertBefore(c.pocet, c.tlacidlo);
  }
  if (c.pocet) {
    c.pocet.classList.add("kosik-pocet");
    c.pocet.classList.toggle("kosik-skryte", !vKosiku);
  }
  if (c.tlacidlo) c.tlacidlo.classList.toggle("kosik-skryte", vKosiku);
}

function kosikSynchronizuj() {
  document.querySelectorAll(KOSIK_BLOKY).forEach(blok => {
    const c = kosikCasti(blok);
    if (!c.input || !c.tlacidlo) return;
    const stav = kosikStavBloku(blok);
    if (stav.cakam || stav.casovac) return;
    const p = kosikPolozka(blok);
    if (p && p.quantity > 0) {
      kosikZobraz(blok, true);
      c.input.value = p.quantity;
    } else {
      kosikZobraz(blok, false);
      c.input.value = 1;
    }
  });
}

function kosikCakaj(blok) {
  const stav = kosikStavBloku(blok);
  stav.cakam = true;
  clearTimeout(stav.poistka);
  stav.poistka = setTimeout(() => {
    stav.cakam = false;
    kosikSynchronizuj();
  }, 5000);
}

function kosikOdomkni() {
  document.querySelectorAll(KOSIK_BLOKY).forEach(blok => {
    const stav = kosikStavBloku(blok);
    if (stav.casovac) return;
    stav.cakam = false;
    clearTimeout(stav.poistka);
  });
  kosikSynchronizuj();
}

function kosikPridaj(blok) {
  const priceId = kosikPriceId(blok);
  if (!priceId || !window.shoptet) return;
  kosikCakaj(blok);
  kosikZobraz(blok, true);
  kosikCasti(blok).input.value = 1;
  shoptet.cartShared.addToCart({ priceId: Number(priceId), amount: 1 }, true);
}

function kosikNaplanuj(blok) {
  const stav = kosikStavBloku(blok);
  clearTimeout(stav.casovac);
  stav.casovac = setTimeout(() => {
    stav.casovac = null;
    const p = kosikPolozka(blok);
    const mnozstvo = parseInt(kosikCasti(blok).input.value, 10) || 1;
    if (!p) {
      kosikSynchronizuj();
      return;
    }
    if (Number(p.quantity) === mnozstvo) return;
    kosikCakaj(blok);
    shoptet.cartShared.updateQuantityInCart({ itemId: p.itemId, priceId: p.priceId, amount: mnozstvo });
  }, KOSIK_ONESKORENIE);
}

function kosikOdstran(blok) {
  const stav = kosikStavBloku(blok);
  clearTimeout(stav.casovac);
  stav.casovac = null;
  const p = kosikPolozka(blok);
  kosikZobraz(blok, false);
  kosikCasti(blok).input.value = 1;
  if (!p) return;
  kosikCakaj(blok);
  shoptet.cartShared.removeFromCart({ itemId: p.itemId });
}

function kosikModal(otazka, ano, nie) {
  let modal = document.getElementById("kosik-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "kosik-modal";
    modal.className = "kosik-modal kosik-skryte";
    modal.innerHTML = `<div class="kosik-modal-box"><div class="kosik-modal-ikona">?</div><p></p><div class="kosik-modal-tlacidla"><button type="button" class="kosik-nie">ZRUŠIŤ</button><button type="button" class="kosik-ano">ODSTRÁNIŤ</button></div></div>`;
    document.body.appendChild(modal);
  }
  modal.querySelector("p").textContent = otazka;
  modal.classList.remove("kosik-skryte");
  const zavri = () => modal.classList.add("kosik-skryte");
  modal.querySelector(".kosik-ano").onclick = () => { zavri(); ano(); };
  modal.querySelector(".kosik-nie").onclick = () => { zavri(); nie(); };
  modal.onclick = e => { if (e.target === modal) { zavri(); nie(); } };
}

function kosikNastavPocet(blok, mnozstvo) {
  const input = kosikCasti(blok).input;
  const max = parseInt(input.getAttribute("max"), 10) || 9999;
  if (mnozstvo < 1) {
    kosikModal(KOSIK_OTAZKA, () => kosikOdstran(blok), () => {
      input.value = 1;
      kosikNaplanuj(blok);
    });
    return;
  }
  input.value = Math.min(mnozstvo, max);
  kosikNaplanuj(blok);
}

function kosikSpusti() {
  if (!document.getElementById("kosik-pocet-css")) {
    const style = document.createElement("style");
    style.id = "kosik-pocet-css";
    style.textContent = KOSIK_CSS;
    document.head.appendChild(style);
  }

  window.addEventListener("click", e => {
    const blok = e.target.closest(KOSIK_BLOKY);
    if (!blok) return;

    if (e.target.closest(".add-to-cart-button")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      kosikPridaj(blok);
      return;
    }

    if (!blok.classList.contains("v-kosiku")) return;
    const plus = e.target.closest(".increase");
    const minus = e.target.closest(".decrease");
    if (!plus && !minus) return;

    e.preventDefault();
    e.stopImmediatePropagation();
    const aktualne = parseInt(kosikCasti(blok).input.value, 10) || 0;
    kosikNastavPocet(blok, aktualne + (plus ? 1 : -1));
  }, true);

  window.addEventListener("change", e => {
    if (e.target.matches("input.amount")) {
      const blok = e.target.closest(KOSIK_BLOKY);
      if (!blok || !blok.classList.contains("v-kosiku")) return;
      e.stopImmediatePropagation();
      kosikNastavPocet(blok, parseInt(e.target.value, 10) || 0);
      return;
    }
    if (e.target.matches("select")) setTimeout(kosikSynchronizuj, 100);
  }, true);

  window.addEventListener("submit", e => {
    const blok = e.target.querySelector(KOSIK_BLOKY) || e.target.closest(KOSIK_BLOKY);
    if (!blok) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const input = kosikCasti(blok).input;
    if (blok.classList.contains("v-kosiku")) {
      kosikNastavPocet(blok, parseInt(input.value, 10) || 0);
    } else {
      kosikPridaj(blok);
    }
  }, true);

  document.addEventListener("ShoptetCartUpdated", kosikOdomkni);

  let odklad = null;
  new MutationObserver(() => {
    clearTimeout(odklad);
    odklad = setTimeout(kosikSynchronizuj, 100);
  }).observe(document.body, { childList: true, subtree: true });

  kosikSynchronizuj();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", kosikSpusti);
} else {
  kosikSpusti();
}