# Alko90 — Shoptet frontend

Zdrojový repozitár Shoptet úprav. Verejná CDN jsDelivr obsluhuje iba súbory, na ktoré e-shop odkazuje; celý verejný GitHub repozitár je však čitateľný. Nikdy sem nedávajte tajné kľúče.

## Vydanie
1. Upravte samostatné moduly v src/css, src/js alebo assets.
2. Spustite node scripts/build.mjs (Node 20+; bez externých balíkov).
3. Commitnite zdroje aj vygenerovaný dist do main.
4. Overte CSS, JS a obrázky na jsDelivr s cestou https://cdn.jsdelivr.net/gh/Adatelier-sk/shoptet-klient-alko90@COMMIT_SHA/dist/ vrátane MIME typu.
5. V Shoptete vymeňte iba token COMMIT_SHA na konci HEAD (pozri shoptet/head.html). Pri probléme vráťte predchádzajúci commit SHA.

BODY: odstráňte len pôvodné migrované tagy, ostatné nesúvisiace integrácie ponechajte. Google Fonts zostáva samostatnou službou.

## Testovanie
Build kontroluje syntax výsledného JS. Pred zmenou živého e-shopu otestujte mobil a desktop, navigáciu, kategórie, homepage, varianty, produktové karty, košík/počty a dopravu. Pôvodný osobný odber používa pevné skladové počty, nie živý sklad; bolo zachované. Pôvodný obrázok podpisu Adatelier v čase migrácie vracal 404, preto podpis používa textový odkaz.

## Produktový detail
Zdroj: src/css/product-style.css a src/js/product-script.js. Nové bloky sa zobrazia iba pri dostupných údajoch z natívnej tabuľky parametrov: Objem (alebo Objem fľaše), Alkohol (Obsah alkoholu), Pôvod (Krajina pôvodu) a Chuť a vôňa (aj samostatné Chuť, Vôňa, Aróma, Chuťový profil). Hodnoty sa neodhadujú z popisov. Podobné a súvisiace produkty využívajú natívne prepojenia Shoptetu; skutočné varianty ostávajú v natívnom formulári s existujúcim vizuálom. Sety a ďalšie funkcie sa nepridávajú. Sticky karta na desktope používa pôvodné nákupné tlačidlo a aktualizuje cenu z originálneho formulára; na mobile je skrytá.
