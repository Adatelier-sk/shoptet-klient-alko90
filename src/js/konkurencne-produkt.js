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