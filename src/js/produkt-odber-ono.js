const PREDAJNE = {
  vajnorska: { mesto: "Bratislava III.", ulica: "Vajnorská", link: "" },
  vysoka: { mesto: "Bratislava I.", ulica: "Vysoká", link: "" },
  trnava: { mesto: "Trnava", ulica: "Halenárska", link: "" },
  malinovo: { mesto: "Malinovo", ulica: "Bratislavská", link: "" }
};

const VYCHODZIE_SKLADY = { vajnorska: 3, vysoka: 1, trnava: 4, malinovo: 3 };

const SKLADY = {
  "37": { vajnorska: 3, vysoka: 1, trnava: 4, malinovo: 3 }
};

const OSOBNY_ODBER_CSS = `
.osobny-odber{position:relative;display:block;width:fit-content;margin-top:10px;text-align:left;cursor:pointer}
.osobny-odber-text{color:#45332b}
.osobny-odber-okno{position:absolute;bottom:100%;left:0;margin-bottom:8px;min-width:280px;padding:20px 24px;background:#fff;border:1px solid #e5e5e5;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.12);color:#2b2620;text-align:left;opacity:0;visibility:hidden;transition:opacity .2s;z-index:100}
.osobny-odber-okno::after{content:"";position:absolute;left:0;right:0;top:100%;height:8px}
.osobny-odber:hover .osobny-odber-okno{opacity:1;visibility:visible}
.osobny-odber-riadok{display:block}
.osobny-odber-riadok+.osobny-odber-riadok{margin-top:18px}
.osobny-odber-nazov{display:block;white-space:nowrap}
.osobny-odber-kusy{display:block;margin-top:6px}
.osobny-odber-riadok a{color:#c27b4f;text-decoration:none;cursor:pointer}
.osobny-odber-riadok a:hover{text-decoration:underline}
`;

function pridajOsobnyOdber() {
  if (!document.getElementById("osobny-odber-css")) {
    const style = document.createElement("style");
    style.id = "osobny-odber-css";
    style.textContent = OSOBNY_ODBER_CSS;
    document.head.appendChild(style);
  }

  document.querySelectorAll(".p-in").forEach(karta => {
    if (karta.querySelector(".osobny-odber")) return;

    const input = karta.querySelector('input[name="productId"]');
    const sklady = (input && SKLADY[input.value]) || VYCHODZIE_SKLADY;
    if (!sklady) return;

    const dostupne = Object.keys(sklady).filter(id => PREDAJNE[id] && sklady[id] > 0);
    if (!dostupne.length) return;

    const pocet = dostupne.length;
    const slovo = pocet === 1 ? "predajni" : "predajniach";

    const okno = document.createElement("div");
    okno.className = "osobny-odber-okno";

    dostupne.forEach(id => {
      const p = PREDAJNE[id];

      const riadok = document.createElement("div");
      riadok.className = "osobny-odber-riadok";

      const nazov = document.createElement("strong");
      nazov.className = "osobny-odber-nazov";
      nazov.textContent = p.mesto + " - ";

      const odkaz = document.createElement("a");
      odkaz.textContent = p.ulica;
      if (p.link) odkaz.href = p.link;
      nazov.appendChild(odkaz);

      const kusy = document.createElement("span");
      kusy.className = "osobny-odber-kusy";
      kusy.textContent = sklady[id] + " ks";

      riadok.appendChild(nazov);
      riadok.appendChild(kusy);
      okno.appendChild(riadok);
    });

    const text = document.createElement("span");
    text.className = "osobny-odber-text";
    text.textContent = "Osobný odber v ";
    const tucne = document.createElement("strong");
    tucne.textContent = `${pocet} ${slovo}`;
    text.appendChild(tucne);

    const prvok = document.createElement("div");
    prvok.className = "osobny-odber";
    prvok.appendChild(text);
    prvok.appendChild(okno);

    karta.appendChild(prvok);
  });
}

function spustiOsobnyOdber() {
  pridajOsobnyOdber();
  new MutationObserver(pridajOsobnyOdber).observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", spustiOsobnyOdber);
} else {
  spustiOsobnyOdber();
}