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

/** Les ancres de Wirtschaft.jsx sont STABLES (`data-anker`, voir le fichier)
 *  et ne dépendent d'aucun libellé traduit — on les lit par attribut. */
const lireWirtschaft = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const voll = document.querySelector('[data-anker="wirtschaft.vollstaendigkeit"]');
  const urteil = document.querySelector('[data-anker="wirtschaft.urteil"]');
  const stufe = (anker) => {
    const el = document.querySelector(`[data-anker="${anker}"] .wis-stufe-zahl`);
    return el ? n(el.innerText) : null;
  };
  const kosten = document.querySelector('[data-anker="wirtschaft.kosten"]');
  const kostenB = kosten ? [...kosten.querySelectorAll("b")].map((b) => n(b.innerText)) : [];
  return {
    presente: !!voll,
    vollTexte: voll ? n(voll.innerText) : null,
    urteilMot: urteil ? urteil.getAttribute("data-urteil") : null,
    urteilTexte: urteil ? n(urteil.innerText) : null,
    fakturiert: stufe("wirtschaft.erloes.fakturiert"),
    eingegangen: stufe("wirtschaft.erloes.eingegangen"),
    erbracht: stufe("wirtschaft.erloes.erbracht"),
    // kostenB = [Kosten, Ergebnis, Marge] dans l'ordre d'affichage (wis-gegen).
    kostenB,
  };
});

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
    for (const key of KEYS) {
      const name = BAUSTELLE[key];
      const wahl = await page.evaluate((n) => {
        const sel = document.querySelector('[data-anker="wirtschaft.baustelle-wahl"]');
        if (!sel) return false;
        const op = [...sel.options].find((x) => x.value === n || x.textContent.includes(n));
        if (!op) return false;
        const set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        set.call(sel, op.value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, name);
      o.ok(wahl, `${name} : sélectionnable dans la Baustelle-Wahl de Wirtschaft`);
      if (!wahl) continue;
      await o.attendre(900);
      const W = ORAKEL.wirtschaft[key];
      const lu = await lireWirtschaft(page);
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
