// ============================================================
//  16.08 · TEST 29 · DÉFAUT n°195 — L'ÉCRAN DE PAIE AFFICHAIT LES HEURES
//  DU PLAN À CÔTÉ DU MONTANT DU RÉEL.
//
//  Le TEST 29 : « Saisis la présence réelle du terrain. Vérifie : … l'effet
//  sur le Lohn et le Nachweis … »
//
//  Mesuré en production, DIFFÉRENTIEL sur la même ligne. Schicht du jeudi
//  20.08 (`P-TEST17-STORNO`, plan 07:00–15:00 = 7:30 net), **confirmée** donc
//  comptée. Heures réelles saisies dans la Präsenz-Kontrolle : 09:00–13:00.
//
//      AVANT : T4-MA-STORNO · 1 Einsatz · NETTO H 7:30 · GRUNDLOHN 165,00 €
//      APRÈS : T4-MA-STORNO · 1 Einsatz · NETTO H 7:30 · GRUNDLOHN  88,00 €
//
//  Le MONTANT a suivi le réel — et il a raison : 165 ÷ 7,5 = 22 €/h, et
//  88 ÷ 22 = **4:00 h**, exactement 09:00–13:00. Mais la colonne NETTO H est
//  restée à 7:30, celle du plan.
//
//  Et l'en-tête de ce même écran affirme, mot pour mot :
//      « Grundlohn = Netto-Stunden × Stundenlohn je Funktion »
//  Or 7:30 × 22 € = 165 €, pas 88 €. **La formule affichée est contredite par
//  les chiffres affichés, sur la même ligne.** Sur un écran de paie, un
//  contrôleur ne peut plus rapprocher les deux.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit, et la plus courte de
//  la campagne : `lohnVoll` rend DÉJÀ `net` (les minutes réellement retenues :
//  le réel si une Ist-Zeit existe, le plan sinon) et même un drapeau `ist`.
//  L'appelant écrivait `A.net += e.net` — le plan — au lieu de `A.net += L.net`.
//  Un seul mot. **Treizième défaut d'adressage** de cette campagne (n°177, 180,
//  182, 183, 185, 186, 188, 189, 190, 192, 193, 194).
//
//  ⚠ LE BALAYAGE DE FAMILLE A D'ABORD ÉTÉ INCOMPLET — et c'est la re-mesure à
//  l'écran qui l'a montré. Après correction des deux agrégats, la ligne du
//  Lohn-Monat affichait bien `4:00 · 88,00 €` ; mais en la DÉPLIANT (« Zeile
//  anklicken = alle Einsätze »), la ligne de détail disait encore :
//
//      Do 20.08.26 · P-TEST17-STORNO | 100 SI | 07:00-15:00 · 7:30 | 88,00 €
//
//  Un détail qui ne s'additionne plus en son propre total : pire qu'avant, car
//  la contradiction est désormais INTERNE à la même table dépliée. Le balayage
//  a donc été repris et a trouvé CINQ sites, dont deux qui ne sont pas des
//  écrans mais des DOCUMENTS :
//
//    1. `printLohnabrechnung` — la FICHE DE PAIE PDF remise au salarié :
//       `neth+=e.net` en en-tête (« Netto-Stunden ») et `hF(e.net)` par ligne.
//       Le salarié y lisait 7,50 h, un taux de 22,00 €/h et 88,00 € sur la même
//       ligne — trois nombres dont deux seulement se recoupent. C'est le site le
//       plus grave de tout le défaut : un document opposable.
//    2. `datev()` — l'export du LOHNBÜRO : `hSum+=r.net` remplissait la colonne
//       « Stunden » avec le plan pendant que « Betrag » venait du réel.
//    3. la ligne de détail du Lohn-Monat (celle qui a trahi le manque).
//    4. « MONAT im Detail — jeder Einsatz mit Zuschlägen ».
//    5. les deux agrégats déjà corrigés.
//
//  Le CSV, lui, lit l'agrégat (`v.net`) : il suit sans être touché.
//  RESTÉ PROPRE : `src/modules/lohn/logic.js` (`A.netMin += L.netMin`) — le
//  module refait lisait déjà la bonne valeur ; le défaut vivait dans le vieux
//  `LohnMonatView` de `App.jsx`.
//
//  LA PLAGE AUSSI. Corriger les seules minutes aurait produit « 07:00-15:00 ·
//  4:00 » — illisible. `lohnVoll` rend donc désormais `von`/`bis` retenus, et
//  les écrans de paie affichent la plage qui a servi au calcul. Un écran dédié
//  à l'ÉCART existe déjà (Präsenz-Kontrolle : « Plan 7:30 → Ist 09:00–13:00 »),
//  c'est là qu'il se lit ; une fiche de paie, elle, montre ce qu'elle paie.
//
//  CE QUI NE CHANGE PAS : aucun MONTANT n'est touché. `grund`, `zu` et `total`
//  venaient déjà de `lohnVoll` et étaient justes. On corrige ce que l'écran
//  MONTRE, pas ce qu'il paie.
// ============================================================
import { describe, it, expect } from "vitest";
import { lohnVoll } from "../lib/lohn.js";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../../src/legacy/App.jsx", import.meta.url), "utf8");
const CODE = SRC.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");

/** Les Stammdaten mesurés : 22,00 €/h pour la fonction 100 SI. */
const SD = { mitarbeiter: [{ id: "74mhuf0", name: "T4-MA-STORNO" }],
  loehne: { "74mhuf0": { "100 SI": 22 } } };
/** La Schicht du 20.08 : plan 07:00–15:00, 7:30 net (450 min). */
const E = { id: "b2:t3:p0", name: "T4-MA-STORNO", funktion: "100 SI",
  von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", net: 450, status: "" };
const DATE = new Date(2026, 7, 20);
/** L'Ist-Zeit saisie : 09:00–13:00. */
const IST_OK = { st: "ok", von: "09:00", bis: "13:00" };

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : ce que `lohnVoll` rend vraiment.
// ------------------------------------------------------------
describe("n°195 · UNIT — les minutes que la paie retient", () => {
  it("① sans Ist-Zeit, le plan fait foi — 7:30 et 165,00 €", () => {
    const L = lohnVoll(SD, E, DATE, null);
    expect(L.net).toBe(450);
    expect(L.grund).toBeCloseTo(165, 2);
    expect(L.ist, "aucun réel utilisé").toBe(false);
  });

  it("② ⭐ avec l'Ist-Zeit mesurée, `net` suit le RÉEL — et le montant aussi", () => {
    const L = lohnVoll(SD, E, DATE, IST_OK);
    expect(L.net, "09:00–13:00 = 240 min").toBe(240);
    expect(L.grund, "240/60 × 22 = 88,00 € — le chiffre lu à l'écran").toBeCloseTo(88, 2);
    expect(L.ist, "le drapeau dit que le réel a servi").toBe(true);
  });

  it("③ ⭐ le défaut d'origine, REJOUÉ : `e.net` et `L.net` divergent", () => {
    const L = lohnVoll(SD, E, DATE, IST_OK);
    expect(E.net, "ce que l'écran affichait").toBe(450);
    expect(L.net, "ce qu'il payait").toBe(240);
    expect(E.net).not.toBe(L.net);
  });

  it("④ ⭐ la formule affichée par l'écran ne tient QU'AVEC `L.net`", () => {
    // « Grundlohn = Netto-Stunden × Stundenlohn je Funktion »
    const L = lohnVoll(SD, E, DATE, IST_OK);
    expect(L.net / 60 * L.rate, "avec les heures payées : cohérent").toBeCloseTo(L.grund, 2);
    expect(E.net / 60 * L.rate, "avec les heures du plan : 165 ≠ 88").not.toBeCloseTo(L.grund, 2);
  });

  it("④bis ⭐ `lohnVoll` rend aussi la PLAGE retenue — sinon l'écran de paie "
    + "n'a que `e.uhrzeit`, c'est-à-dire le plan", () => {
    const avec = lohnVoll(SD, E, DATE, IST_OK);
    expect([avec.von, avec.bis], "la plage qui a produit les 88,00 €").toEqual(["09:00", "13:00"]);
    const sans = lohnVoll(SD, E, DATE, null);
    expect([sans.von, sans.bis], "sans pointage, le plan fait foi").toEqual(["07:00", "15:00"]);
    // Le drapeau et la plage disent la même chose — jamais l'un sans l'autre.
    expect(avec.ist).toBe(true);
    expect(sans.ist).toBe(false);
  });

  it("⑤ une Ist-Zeit incomplète ou refusée ne remplace RIEN", () => {
    for (const rec of [{ st: "ok", von: "09:00" }, { st: "offen", von: "09:00", bis: "13:00" },
      { st: "ok", von: "13:00", bis: "13:00" }, null, undefined, {}])
      expect(lohnVoll(SD, E, DATE, rec).net, `rec: ${JSON.stringify(rec)}`).toBe(450);
  });

  it("⑥ une Schicht qui ne se paie pas rend 0 — sans lire l'Ist-Zeit", () => {
    const storno = { ...E, status: "Storniert" };
    const L = lohnVoll(SD, storno, DATE, IST_OK);
    expect(L.grund).toBe(0);
    expect(L.net).toBe(0);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : l'agrégat de l'écran, et ce qu'il additionne.
//  Sens 1 (lohnVoll → colonne) : la table doit additionner les minutes PAYÉES.
//  Sens 2 (colonne → export)   : le CSV et le DATEV lisent le même agrégat,
//    donc ils suivent sans qu'on y touche — et sans qu'aucun montant bouge.
// ------------------------------------------------------------
describe("n°195 · KETTE — la ligne du Lohn-Monat additionne ce qu'elle paie", () => {
  /** L'agrégat de `LohnMonatView`, reproduit à l'identique. */
  const agg = (liste, istVon) => liste.reduce((A, e) => {
    const L = lohnVoll(SD, e, DATE, istVon(e));
    return { count: A.count + 1, net: A.net + L.net, grund: A.grund + L.grund };
  }, { count: 0, net: 0, grund: 0 });
  /** L'ANCIEN agrégat — celui qui prenait `e.net`. */
  const aggAlt = (liste, istVon) => liste.reduce((A, e) => {
    const L = lohnVoll(SD, e, DATE, istVon(e));
    return { count: A.count + 1, net: A.net + e.net, grund: A.grund + L.grund };
  }, { count: 0, net: 0, grund: 0 });

  const LISTE = [E];
  const AVEC = () => IST_OK;
  const SANS = () => null;

  it("⑦ ⭐ le cas mesuré : 1 Einsatz · 4:00 · 88,00 € — la ligne se relit", () => {
    const a = agg(LISTE, AVEC);
    expect(a.count).toBe(1);
    expect(a.net, "240 min = 4:00").toBe(240);
    expect(a.grund).toBeCloseTo(88, 2);
    expect(a.net / 60 * 22, "la formule de l'en-tête tient").toBeCloseTo(a.grund, 2);
  });

  it("⑧ ⭐ l'ancien agrégat produisait la ligne INCOHÉRENTE lue à l'écran", () => {
    const a = aggAlt(LISTE, AVEC);
    expect(a.net, "7:30 affiché").toBe(450);
    expect(a.grund, "88,00 € à côté").toBeCloseTo(88, 2);
    expect(a.net / 60 * 22, "165 ≠ 88 : la ligne se contredisait")
      .not.toBeCloseTo(a.grund, 2);
  });

  it("⑨ ⭐ AUCUN MONTANT NE CHANGE — c'est l'affichage qu'on corrige", () => {
    for (const istVon of [AVEC, SANS])
      expect(agg(LISTE, istVon).grund).toBeCloseTo(aggAlt(LISTE, istVon).grund, 6);
  });

  it("⑩ sans Ist-Zeit, l'ancien et le nouveau disent la même chose", () => {
    expect(agg(LISTE, SANS)).toEqual(aggAlt(LISTE, SANS));
  });

  it("⑪ ⭐ les DEUX agrégats de la paie ont été corrigés dans le source", () => {
    // 01.10.2026 · I1 (update 10) — LE PREMIER DES DEUX N'EST PLUS UN AGRÉGAT.
    // Les soixante-trois lignes qui refaisaient l'agrégat du mois DANS l'écran
    // ont disparu : la table LIT maintenant l'agrégateur unique. La promesse de
    // ce cas (aucune seconde somme des mêmes minutes) est donc tenue plus
    // fort : il n'y a plus de boucle à corriger, il n'y a plus de boucle.
    expect(CODE.includes("const rows=einheit.karte;"),
      "la table du Lohn-Monat lit la carte de l'agrégateur").toBe(true);
    expect(CODE.includes("const tot=einheit.tot;"),
      "et son total vient de la même source, il ne se rajoute pas").toBe(true);
    expect(CODE.includes("o.n++;o.net+=L.net;o.brutto+=L.total;"),
      "le Verlauf par mois").toBe(true);
    for (const ancienne of ["A.net+=e.net;A.grund+=L.grund;", "A.count++;A.net+=L.net;A.grund+=L.grund;"])
      expect(CODE.includes(ancienne),
        "l'écran ne refait plus l'agrégat : " + ancienne).toBe(false);
  });

  it("⑫ ⭐ le CSV lit l'agrégat, donc il suit sans être touché", () => {
    // `(v.net/60).toFixed(2)` — même `v.net` que la colonne.
    expect(CODE.includes("(v.net/60).toFixed(2)")).toBe(true);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2bis — KETTE : les DOCUMENTS de paie, trouvés par la re-mesure.
//  La fiche de paie PDF et l'export DATEV ne passent PAS par l'agrégat de la
//  table : ils re-parcourent `v.rows` / `all` et refaisaient la même faute.
//  Sens 1 (lohnVoll → document) : ce qui est imprimé doit être ce qui est payé.
//  Sens 2 (document → lecteur)  : le document doit se REFAIRE à la main —
//    heures × taux = montant — sans quoi il n'est pas opposable.
// ------------------------------------------------------------
describe("n°195 · KETTE — la fiche de paie et le DATEV se refont à la main", () => {
  /** Le témoin mesuré à l'écran : `T14-MA-B`, même semaine, AUCUNE Ist-Zeit. */
  const SD2 = { mitarbeiter: [...SD.mitarbeiter, { id: "b1", name: "T14-MA-B" }],
    loehne: { ...SD.loehne, b1: { "100 SI": 22 } } };
  const E_TEMOIN = { ...E, id: "b2:t3:p9", name: "T14-MA-B" };

  /** L'en-tête « Netto-Stunden » du PDF + une ligne, reproduits. */
  const fiche = (liste, istVon, champ) => liste.reduce((doc, e) => {
    const L = lohnVoll(SD2, e, DATE, istVon(e));
    return { neth: doc.neth + (champ === "plan" ? e.net : L.net),
      grund: doc.grund + L.grund, rate: L.rate,
      uz: (champ !== "plan" && L.ist && L.von && L.bis)
        ? `${L.von}-${L.bis}` : (e.uhrzeit || "—") };
  }, { neth: 0, grund: 0, rate: 0, uz: "" });

  const AVEC = () => IST_OK;
  const SANS = () => null;

  it("⑬ ⭐ LA FICHE DE PAIE : le salarié peut refaire le calcul", () => {
    const d = fiche([E], AVEC, "paye");
    expect(d.neth, "4:00, pas 7:30").toBe(240);
    expect(d.grund).toBeCloseTo(88, 2);
    expect(d.neth / 60 * d.rate, "heures × taux = montant, à la main")
      .toBeCloseTo(d.grund, 2);
  });

  it("⑭ ⭐ l'ANCIENNE fiche donnait au salarié trois nombres inconciliables", () => {
    const d = fiche([E], AVEC, "plan");
    expect(d.neth).toBe(450);            // 7,50 h imprimées
    expect(d.rate).toBe(22);             // 22,00 €/h imprimés
    expect(d.grund).toBeCloseTo(88, 2);  // 88,00 € payés
    expect(d.neth / 60 * d.rate, "7,50 × 22 = 165 € — jamais versés").toBeCloseTo(165, 2);
    expect(d.neth / 60 * d.rate).not.toBeCloseTo(d.grund, 2);
  });

  it("⑮ ⭐ la PLAGE imprimée est celle qui a servi — sinon « 07:00-15:00 · 4:00 »", () => {
    expect(fiche([E], AVEC, "paye").uz).toBe("09:00-13:00");
    expect(fiche([E], SANS, "paye").uz, "sans pointage : le plan, inchangé")
      .toBe("07:00-15:00");
  });

  it("⑯ ⭐ LE TÉMOIN mesuré à l'écran : sans Ist-Zeit, rien ne bouge", () => {
    // `T14-MA-B · 1 · 7:30 · 0,00 €` était à côté de la ligne corrigée, en prod.
    for (const champ of ["plan", "paye"])
      expect(fiche([E_TEMOIN], SANS, champ).neth, `champ: ${champ}`).toBe(450);
  });

  it("⑰ ⭐ LE DATEV : « Stunden » et « Betrag » de la même ligne se recoupent", () => {
    const rows = [E].map((e) => ({ ...e, L: lohnVoll(SD2, e, DATE, IST_OK) }));
    const hSum = rows.reduce((s, r) => s + r.L.net, 0);
    const grund = rows.reduce((s, r) => s + r.L.grund, 0);
    expect((hSum / 60).toFixed(2)).toBe("4.00");
    expect(grund.toFixed(2)).toBe("88.00");
    // L'ancien : `hSum += r.net`.
    const hAlt = rows.reduce((s, r) => s + r.net, 0);
    expect((hAlt / 60).toFixed(2), "7,50 h envoyées au Lohnbüro").toBe("7.50");
    expect(hAlt).not.toBe(hSum);
  });

  it("⑱ ⭐ les CINQ sites de paie lisent la valeur payée dans le source", () => {
    for (const [quoi, motif] of [
      ["fiche de paie · total", "neth+=L.net;"],
      // 10.12 — bd391de374 (B1, XSS du bulletin, sans clé) : la plage passe par esc() ; elle lit toujours L.von/L.bis (payé).
      ["fiche de paie · plage", 'const uz=esc((L.ist&&L.von&&L.bis)?(L.von+"-"+L.bis):(e.uhrzeit||"—"));'],
      ["fiche de paie · ligne", '+uz+"</td><td class=r>"+hF(L.net)+"</td>'],
      // 01.10.2026 · I1 (update 10) : ce site n'ADDITIONNE plus les minutes, il
      // LIT la somme que l'agrégateur a déjà faite ligne par ligne. La
      // promesse de ce cas (les cinq sites lisent la valeur payée) est donc
      // mieux tenue qu'avant, pas moins : deux sommes des mêmes minutes
      // peuvent s'écarter dès que l'une change de filtre, et c'était le
      // fichier du Lohnbüro qui aurait arbitré.
      // 06.11.2026 · AUDIT L-B3 : le DATEV Grundlage lit l'agrégat du module (`einheit.res` → datevZeilen, `A.netMin`).
      ["DATEV", "datevGrundlageCsv(einheit.res,sd,{vermerk:vm})"],
      // Même raison qu'au cas ⑪ : la table ne compose plus son agrégat, elle
      // lit celui que le module a fait, et c'est la valeur payée qui y est.
      ["table · agrégat lu, plus composé", "const rows=einheit.karte;"],
      ["table · détail", "{fmtH(r.L.net)}"],
      ["Monat im Detail", "{fmtH(L.net)}"],
      ["Verlauf par mois", "o.n++;o.net+=L.net;o.brutto+=L.total;"],
    ]) expect(CODE.includes(motif), quoi).toBe(true);
    // Et la garde qui vient avec : plus un seul site ne REFAIT la somme des
    // minutes que l'agrégateur tient déjà. Si quelqu'un la remet, ce cas
    // tombe, et c'est exactement ce qu'il doit faire.
    for (const refait of ["hSum+=r.L.net", "hSum += r.L.net", "A.netMin+=L.netMin", "A.netMin += L.netMin"])
      expect(CODE.includes(refait), "une seconde addition des minutes payées : " + refait).toBe(false);
  });

  it("⑲ ⭐ et AUCUNE des anciennes formes ne subsiste", () => {
    for (const [quoi, motif] of [
      ["fiche de paie · total", "neth+=e.net;"],
      ["fiche de paie · ligne", "hF(e.net)"],
      ["DATEV", "hSum+=r.net;"],
      ["table · détail", '{r.uhrzeit||"—"} · {fmtH(r.net)}'],
      ["Monat im Detail", '{e.uhrzeit||"—"} · {fmtH(e.net)}'],
      ["table · agrégat", "A.net+=e.net;A.grund+=L.grund;"],
    ]) expect(CODE.includes(motif), quoi).toBe(false);
  });

  it("⑳ ⭐ le module Lohn (`modules/lohn/logic.js`) était DÉJÀ juste — "
    + "on ne l'a pas touché, et le banc le prouve", () => {
    const MOD = readFileSync(new URL("../modules/lohn/logic.js", import.meta.url), "utf8");
    expect(MOD.includes("A.netMin += L.netMin;")).toBe(true);
    expect(MOD.includes("A.netMin += e.net")).toBe(false);
  });
});
