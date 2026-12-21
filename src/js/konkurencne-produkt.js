(function () {
  if (window.benefitBannerSpusteny) return;
  window.benefitBannerSpusteny = true;

  const PORADIE = ["Vyzdvihnutie v predajni", "Odberné miesta", "Kuriér"];

  const ODKAZY = {
    "Vyzdvihnutie v predajni": "",
    "Odberné miesta": ""
  };

  const DORUCENIE_PRACOVNE_DNI = 1;
  const DORUCENIE_UZAVIERKA_HODINA = 24;
  const DNI = ["Ne", "Po", "Ut", "St", "Št", "Pi", "So"];

  const BENEFIT_CSS = `
.benefitBanner.benefit-presunuty{display:block!important;width:100%;margin:24px 0 0;padding:0 0 24px;border-bottom:1px solid #e5e5e5;text-align:left}
.benefitBanner.benefit-presunuty .benefitBanner__item{display:grid!important;grid-template-columns:56px minmax(0,1fr) minmax(0,1.5fr);column-gap:12px;align-items:center;width:auto!important;max-width:none!important;margin:0 0 20px!important;padding:0!important;border:0!important;text-align:left!important;color:#2b2620}
.benefitBanner.benefit-presunuty .benefitBanner__item:last-child{margin-bottom:0!important}
.benefitBanner.benefit-presunuty .benefitBanner__picture{width:35px!important;height:auto!important;margin:0!important;align-self:center}
.benefitBanner.benefit-presunuty .benefitBanner__img{display:block;width:35px!important;height:auto!important;max-width:none!important}
.benefitBanner.benefit-presunuty .benefitBanner__content{display:contents!important}
.benefitBanner.benefit-presunuty .benefitBanner__title{display:block;margin:0!important;text-transform:uppercase;color:#2b2620;font-size:11px;}
.benefitBanner.benefit-presunuty .benefitBanner__data{margin:0!important;color:#2b2620;font-size:14px;}
.benefitBanner.benefit-presunuty .benefit-odkaz{color:#c27b4f;text-decoration:underline;cursor:pointer}
.benefitBanner.benefit-presunuty .benefit-odkaz:hover{text-decoration:none}
@media (max-width:600px){
.benefitBanner.benefit-presunuty .benefitBanner__item{grid-template-columns:44px minmax(0,1fr);row-gap:4px}
.benefitBanner.benefit-presunuty .benefitBanner__picture,.benefitBanner.benefit-presunuty .benefitBanner__img{width:44px!important}
.benefitBanner.benefit-presunuty .benefitBanner__picture{grid-row:span 2}
.benefitBanner.benefit-presunuty .benefitBanner__data{grid-column:2}
}
`;

  function datumDorucenia() {
    const d = new Date();
    let zostava = DORUCENIE_PRACOVNE_DNI;
    if (d.getHours() >= DORUCENIE_UZAVIERKA_HODINA) zostava++;
    while (zostava > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) zostava--;
    }
    return `${DNI[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  }

  function upravText(item) {
    const titulok = item.querySelector(".benefitBanner__title");
    const data = item.querySelector(".benefitBanner__data");
    if (!titulok || !data || data.dataset.upravene) return;
    data.dataset.upravene = "1";
    const nazov = titulok.textContent.trim();

    if (nazov === "Kuriér") {
      const datum = document.createElement("strong");
      datum.textContent = datumDorucenia();
      data.appendChild(document.createTextNode(" "));
      data.appendChild(datum);
      return;
    }

    const text = data.textContent;
    const zhoda = text.match(/\d+\s+\S.*$/);
    if (!zhoda) return;

    const odkaz = document.createElement("a");
    odkaz.className = "benefit-odkaz";
    if (ODKAZY[nazov]) odkaz.href = ODKAZY[nazov];
    const tucne = document.createElement("strong");
    tucne.textContent = zhoda[0].trim();
    odkaz.appendChild(tucne);

    data.textContent = text.slice(0, zhoda.index);
    data.appendChild(odkaz);
  }

  function presunBanner() {
    const banner = document.querySelector(".benefitBanner.position--benefitProduct");
    const ciel = document.querySelector(".social-buttons-wrapper");
    if (!banner || !ciel) return;

    if (!document.getElementById("benefit-banner-css")) {
      const style = document.createElement("style");
      style.id = "benefit-banner-css";
      style.textContent = BENEFIT_CSS;
      document.head.appendChild(style);
    }

    if (ciel.nextElementSibling !== banner) ciel.after(banner);
    banner.classList.add("benefit-presunuty");

    const polozky = [...banner.querySelectorAll(".benefitBanner__item")];
    const index = item => {
      const t = item.querySelector(".benefitBanner__title");
      const i = t ? PORADIE.indexOf(t.textContent.trim()) : -1;
      return i === -1 ? PORADIE.length : i;
    };
    polozky.sort((a, b) => index(a) - index(b)).forEach(item => {
      banner.appendChild(item);
      upravText(item);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", presunBanner);
  } else {
    presunBanner();
  }
})();