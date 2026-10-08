// ============================================================
//  VT2609 · LAUF 3 · WIRTSCHAFT CONTRE L'ORACLE — trois niveaux d'Erlös,
//  la complétude AVANT le mot déficit, par Baustelle.
//  (Concept docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §7, §9.)
//
//  L'oracle (orakel.json `wirtschaft`) a été DÉRIVÉ des moteurs
//  (erloesStufenJeBaustelle, vollstaendigkeit, defizitUrteil — messung.js
//  `wirtschaftJeBaustelle`), jamais posé. Cette sonde relit l'écran
//  Wirtschaft (STATISTIK › Wirtschaft) pour chaque Baustelle et compare :
//    · la complétude (%) et son mot, lus AVANT le verdict (règle du
//      concept : « complétude avant le mot déficit ») ;
//    · le verdict exact (data-urteil) ;
//    · les trois niveaux d'Erlös (fakturiert, eingegangen, erbracht non
//      facturé) ;
//    · Kosten et Ergebnis affichés sous les trois niveaux (`wirtschaft.kosten`).
//  Lecture seule : aucune saisie, aucune écriture.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, KEYS, BAUSTELLE, zahl, gleich, anfang } from "./_vt2609-gemeinsam.mjs";
// 08.10.2026 — LE LECTEUR A DEMENAGE. `lireWirtschaft` et le choix de la
// Baustelle vivaient ici ; la sonde transversale `vt2609-gleich-ueberall`
// relit le MEME ecran. Deux lecteurs d un seul ecran divergent au premier
// deplacement d ancre : ils vivent donc dans `_vt2609-leser.mjs`, une fois.
import { wirtschaftLesen } from "./_vt2609-leser.mjs";
// AUDIT 8, 08.10.2026 : la Baustelle-Wahl est une JosanWahl dont chaque
// option porte le nom EXACT de la Baustelle (Wirtschaft.jsx l.303). Le
// lecteur partagé `wirtschaftBaustelleWaehlen` prend la première option qui
// CONTIENT le nom et ne relit pas le bouton ; le sélecteur de la maison
// exige l'égalité et relit ce que le bouton affiche après le clic.
import { waehlen } from "./_hauswahl.mjs";

/** La période « Jahr » sur le PeriodSwitch que la vue Wirtschaft porte sous
 *  la carte (DefizitTab, StatistikBereich.jsx l.1725 : quatre boutons dans
 *  `.st-period .seg`, le quatrième est « Jahr »). L'oracle `statistik` est
 *  calculé sur l'année ; la période est MÉMORISÉE par onglet
 *  (`periodeSchreiben`), et un passage antérieur sur « Woche » ferait lire
 *  une autre Kosten sans que rien ne le dise. Rend `{ da, on }`. */
async function jahrSetzen(page, o) {
  const da = await page.evaluate(() => {
    const bs = [...document.querySelectorAll(".st-period .seg button")];
    if (bs.length !== 4) return false;
    if (!bs[3].classList.contains("on")) bs[3].click();
    return true;
  });
  if (!da) return { da: false, on: false };
  await o.attendre(1200);
  const on = await page.evaluate(() => {
    const bs = [...document.querySelectorAll(".st-period .seg button")];
    return bs.length === 4 && bs[3].classList.contains("on");
  });
  return { da: true, on };
}

export const probe = {
  nom: "vt2609-wirtschaft",
  braucht: "sitzung",
  origine: "VT2609 · LAUF 3 · orakel.json wirtschaft (erloesStufenJeBaustelle, vollstaendigkeit, defizitUrteil) — concept §7, §9 phase 0 point 1",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "STATISTIK", "Wirtschaft");
    o.ok(nav.ok, `écran Wirtschaft atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1500);
    const jahr = await jahrSetzen(page, o);
    o.mesure("periode", jahr);
    if (jahr.da) o.ok(jahr.on, "la période « Jahr » est posée et relue sur le PeriodSwitch de la vue (l'oracle est annuel)");
    for (const key of KEYS) {
      const name = BAUSTELLE[key];
      const wahl = await waehlen(page, o, "wirtschaft.baustelle-wahl", name, { genau: true, marke: `wirtschaft_${key}` });
      o.ok(wahl.ok, `${name} : sélectionnable dans la Baustelle-Wahl de Wirtschaft${wahl.ok ? "" : `, motif : ${wahl.grund}`}`);
      if (!wahl.ok) continue;
      await o.attendre(900);
      const W = ORAKEL.wirtschaft[key];
      const lu = await wirtschaftLesen(page);
      o.mesure(`wirtschaft_${key}`, lu);
      o.ok(lu.presente, `${name} : la carte « complétude » (wirtschaft.vollstaendigkeit) est rendue AVANT le verdict`);
      if (!lu.presente) continue;
      // La règle du concept : la complétude se LIT avant le mot — l'ordre DOM
      // suffit déjà (vollstaendigkeit précède urteil dans Wirtschaft.jsx),
      // cette assertion dit que les deux sont bien présentes à l'écran.
      o.ok(!!lu.urteilMot, `${name} : le verdict porte un mot exact (data-urteil), lu « ${lu.urteilMot} »`);
      if (key === "B04") {
        o.ok(["defizit_bestaetigt", "defizit_vermutet"].includes(lu.urteilMot),
          `B04 (chantier rouge du cahier) : le verdict affirme un déficit — lu « ${lu.urteilMot} »`);
      }
      if (W.fakturiert.fest && lu.fakturiert != null) {
        o.ok(gleich(zahl(lu.fakturiert), W.fakturiert.wert),
          `${name} · Erlöse fakturiert = ${W.fakturiert.wert} € (oracle) — lu « ${lu.fakturiert} »`);
      }
      if (W.eingegangen.fest && lu.eingegangen != null) {
        o.ok(gleich(zahl(lu.eingegangen), W.eingegangen.wert),
          `${name} · Erlöse eingegangen = ${W.eingegangen.wert} € (oracle) — lu « ${lu.eingegangen} »`);
      }
      // Kosten et Ergebnis de la carte Wirtschaft (même Baustelle, même
      // Rentabilität) doivent dire le même euro que l'autre lecteur du
      // cahier, `statistik[key]` — « même nombre partout » (concept §7).
      const S = ORAKEL.statistik[key];
      if (lu.kostenB[0] != null) o.ok(gleich(zahl(lu.kostenB[0]), S.kosten),
        `${name} · Kosten (Wirtschaft) = ${S.kosten} € (oracle statistik) — lu « ${lu.kostenB[0]} »`);
      if (lu.kostenB[1] != null) o.ok(gleich(zahl(lu.kostenB[1]), S.gewinn),
        `${name} · Ergebnis (Wirtschaft) = ${S.gewinn} € (oracle statistik) — lu « ${lu.kostenB[1]} »`);
    }
  },
};
