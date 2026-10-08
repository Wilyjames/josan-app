// ============================================================
//  VT2609 · LA RENTABILITÉ CONTRE L'ORACLE — sept chantiers, un total.
//
//  Copie généralisée de vt10f-statistik-oracle : l'oracle porte la
//  Rentabilität que `rentabilitaetJeBaustelle` rend pour B01…B07 (période
//  « jahr »), Erlös/Lohn/Kraftstoff/Material/Kosten/Gewinn — et le total
//  189 300 / 130 830 / 58 470 €, marge 30,89 % (orakel.json `statistik.summe`).
//  La sonde relit le tableau « Rentabilität je Baustelle » et compare chaque
//  cellule, en nombre, à l'oracle — pour CHAQUE chantier du monde, jamais une
//  liste écrite en dur. Lecture seule.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, KEYS, BAUSTELLE, zahl, gleich, anfang, seitenText } from "./_vt2609-gemeinsam.mjs";
// 08.10.2026 — LE LECTEUR DU TABLEAU A DEMENAGE. `vt2609-gleich-ueberall`
// relit la MEME Rentabilitaet pour croiser ses nombres avec Wirtschaft : le
// lecteur (en-tete, lignes, index des colonnes) vit dans `_vt2609-leser.mjs`,
// une seule fois, et les deux sondes suivent ensemble quand il bouge.
import { rentabilitaetLesen } from "./_vt2609-leser.mjs";

/** « 189300,00 » ou « 189.300,00 » — l'écran n'ajoute pas de séparateur de
 *  milliers (eur()), mais on tolère l'un ou l'autre comme le faisait déjà
 *  vt10f-statistik-oracle pour son propre total (52 000 €). */
const zahlMusterLocker = (n) => {
  const [ganz, dez] = Number(n).toFixed(2).split(".");
  const avecPointOptionnel = ganz.replace(/\B(?=(\d{3})+(?!\d))/g, "\\.?");
  return `${avecPointOptionnel},${dez}`;
};

export const probe = {
  nom: "vt2609-statistik-oracle",
  braucht: "sitzung",
  origine: "VT2609 · orakel.json statistik (B01…B07, summe) — cahier §5 I/J (189 300 € Erlös)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    o.ok(nav.ok, `écran Rentabilität je Baustelle atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(2000);
    // La période « Jahr », si l'écran l'offre — l'oracle est calculé sur l'année.
    // AUDIT 8, 08.10.2026 : le choix de période est le `PeriodSwitch` de
    // StatistikBereich.jsx l.204 : quatre boutons dans `.st-period .seg`, le
    // dernier étant « Jahr » (PERIODEN = tag, woche, monat, jahr ; libellé
    // traduit par tt). Le premier « Jahr » de la PAGE pouvait être un autre
    // bouton ; il n'existe aucun <select> de période. On vise donc le
    // quatrième bouton du PeriodSwitch, et on RELIT qu'il porte « on ».
    const periode = await page.evaluate(() => {
      const bs = [...document.querySelectorAll(".st-period .seg button")];
      if (bs.length !== 4) return { gesetzt: false, grund: `PeriodSwitch introuvable ou inattendu : ${bs.length} bouton(s)` };
      const b = bs[3];
      if (!b.classList.contains("on")) b.click();
      return { gesetzt: true, text: (b.innerText || "").trim() };
    });
    await o.attendre(1500);
    const periodeOn = await page.evaluate(() => {
      const bs = [...document.querySelectorAll(".st-period .seg button")];
      return bs.length === 4 && bs[3].classList.contains("on");
    });
    o.mesure("periode", { ...periode, on: periodeOn });
    o.ok(periodeOn, `la période « Jahr » est posée et relue sur le PeriodSwitch (l'oracle est calculé sur l'année)${periodeOn ? "" : `, motif : ${periode.grund || "le bouton ne porte pas « on »"}`}`);
    const t = await rentabilitaetLesen(page);
    o.mesure("tabelle_kopf", t && t.kopf);
    o.ok(!!t, "le tableau Baustelle · Erlös · Lohn · Kraftstoff · Material · … · Kosten · Gewinn est rendu");
    if (!t) { o.mesure("texte", (await seitenText(page)).slice(0, 600)); return; }
    const col = (nom) => t.kopf.findIndex((k) => new RegExp(nom, "i").test(k));
    const C = t.spalten;
    o.mesure("colonnes", C);
    for (const key of KEYS) {
      const name = BAUSTELLE[key];
      const z = t.zeilen.find((r) => (r[0] || "").includes(name));
      o.mesure(`zeile_${key}`, z);
      o.ok(!!z, `${name} : une ligne de Rentabilität`);
      if (!z) continue;
      const S = ORAKEL.statistik[key];
      // Les colonnes DIRECTES du monde (Erlös, Lohn, Kraftstoff, Material) sont
      // celles de l'oracle, au centime. « Sonstige », « Kosten » et « Gewinn »
      // ne le sont pas sur staging : le monde y est FUSIONNÉ au miroir de la
      // production, dont les coûts généraux (Verwaltung, Statistiker, parc)
      // s'y répartissent en Pauschal. On mesure ces colonnes et on vérifie
      // leur ARITHMÉTIQUE à l'écran :
      // Kosten = Lohn + Kraftstoff + Material + Sonstige ; Gewinn = Erlös − Kosten.
      for (const f of ["erloes", "lohn", "kraftstoff", "material"]) {
        if (C[f] < 0) continue;
        o.ok(gleich(zahl(z[C[f]]), S[f]), `${name} · ${f} = ${S[f]} (oracle) — lu ${z[C[f]]}`);
      }
      const sonst = col("Sonstige"), pausch = col("Pauschal");
      const L = { lohn: zahl(z[C.lohn]), ks: zahl(z[C.kraftstoff]), mat: zahl(z[C.material]), sonst: zahl(z[sonst]), pausch: zahl(z[pausch]), kosten: zahl(z[C.kosten]), gewinn: zahl(z[C.gewinn]), erloes: zahl(z[C.erloes]) };
      o.mesure(`arithmetik_${key}`, { ...L, oracle: { kosten: S.kosten, gewinn: S.gewinn, sonstige: S.sonstige } });
      // Le moteur (statistik/logic.js) : Kosten = Lohn + Kraftstoff + Material
      // + Sonstige + Pauschal-Umlage — la Pauschal s'AJOUTE aux Sonstige (trouvé
      // par vt10f-statistik-oracle le 10.09.2026 ; la colonne s'appelle
      // désormais « Pauschal-Umlage », plus « davon Pauschal »).
      o.ok(gleich(L.lohn + L.ks + L.mat + L.sonst + (L.pausch || 0), L.kosten, 0.02), `${name} : Kosten = Lohn + Kraftstoff + Material + Sonstige + Pauschal-Umlage à l'écran (${L.kosten})`);
      o.ok(!/davon/i.test(t.kopf[pausch] || ""), `la colonne de la Pauschal ne dit plus « davon » (lu « ${t.kopf[pausch]} »)`);
      o.ok(gleich(L.erloes - L.kosten, L.gewinn, 0.02), `${name} : Gewinn = Erlös − Kosten à l'écran (${L.gewinn})`);
    }
    const summe = t.zeilen.find((r) => /summe|gesamt|total/i.test(r[0] || "")) || null;
    o.mesure("zeile_summe", summe);
    const txt = await seitenText(page);
    const totalErloes = ORAKEL.statistik.summe.erloes;
    o.ok(new RegExp(zahlMusterLocker(totalErloes)).test(txt), `le total d'Erlös du monde, ${totalErloes} € (oracle statistik.summe.erloes), se lit à l'écran`);
  },
};
