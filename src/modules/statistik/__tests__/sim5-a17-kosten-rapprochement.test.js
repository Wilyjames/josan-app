// ============================================================
//  A17 · LE RAPPROCHEMENT DES COUTS — « TT LES KOSTEN DOIVENT BIEN REMONTER
//  … AU STATISTIKER » (regle de le propriétaire, 22 h 15 / 22 h 20).
//
//  CE QUE CE BANC MESURE, et que rien ne mesurait : pour la periode de la
//  fixture, la somme des COUTS PAR BAUSTELLE telle que les ecrans du
//  STATISTIKER la lisent, contre la somme des PAIES + FRAIS. Si les deux ne
//  tombent pas au centime, une direction decide d'ouvrir ou de fermer un
//  chantier sur un chiffre faux — c'est exactement le defaut de CLASSE A du
//  13.09 (`statistik/lohnkosten.js` : 77 % de marge lue contre 30,89 %
//  attendus, sur les MEMES chantiers).
//
//  AUCUN SECOND CALCUL DE PAIE. La paie par Baustelle est LUE chez le calcul
//  central d'Istzeiten — `lohnkostenJeBaustelle` (lohn/logic.js), expose pour
//  cela — et jamais refaite ici. Si la paie change, ce banc change avec elle.
//  Les FRAIS (materiel, Tankgeld, hebergement, vehicule, manuel) sont lus
//  dans la fixture, poste par poste, et passes a l'ecran PAR SA PROPRE PORTE
//  (`kostenPositionen`).
//
//  LES ORACLES sont ceux de la campagne (SOLL-RECALCUL.json, derives a la
//  main, 56/56) sur la fixture financiere 03-FIXTURE-5-MA.json — les MEMES
//  fichiers que le banc de paie d'O4 et celui de l'exigence (2). Ils ferment
//  d'eux-memes, et la clause ⓿ le verifie avant de s'en servir :
//      WAGES-A + WAGES-B + WAGES-C            = 90 000 ct
//    + OTHER-COSTS (frais des trois sites)    = 60 000 ct
//    = COST-A + COST-B + COST-C = PROJECT-COST = 150 000 ct
//    et COMPANY-COST = 158 000 = PROJECT-COST + 8 000, ces 8 000 etant
//    BUERO-M05, que la fixture elle-meme marque `allocation: "CENTRAL"` :
//    une paie qui n'appartient A AUCUN chantier.
//
//  C'EST LA QUE LE RAPPROCHEMENT SE JOUE. `lohnkostenJeBaustelle` rend ce qui
//  n'a pas de chantier dans des SEAUX NOMMES (`ohneBaustelle`) — jamais perdu,
//  jamais reparti en silence. Le TRANSPORT vers le statistiker, lui
//  (`statistik/lohnkosten.js`, `agregatVon`), fait ceci :
//        const b = clean(z && z.baustelle);
//        if (!b) continue;                     // <= la ligne sans chantier est JETEE
//  Un seau n'a pas de chantier. Il ne monte donc pas. Ce banc le chiffre.
//
//  UN CENTIME EST UN ECART.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { lohnkostenJeBaustelle } from "../../lohn/logic.js";
import { rentabilitaetJeBaustelle } from "../logic.js";
import { agregatVon, mitLohnkosten, seaueVon, istSeau } from "../lohnkosten.js";

const BASIS = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21";
const lies = (p) => JSON.parse(readFileSync(`${BASIS}/${p}`, "utf8"));
const RECALCUL = lies("SOLL-RECALCUL.json");
const FIXTURE = lies("paket/03-FIXTURE-5-MA.json");

const oracle = (id) => {
  const l = (RECALCUL.lignes || []).find((x) => x.id === id);
  if (!l) throw new Error(`oracle absent de SOLL-RECALCUL.json : ${id}`);
  return l.soll_contrat;                       // centimes
};
const ct = (eur) => Math.round(Number(eur) * 100);
const EXACT = 9;

// ---- la fixture, dans la forme de la maison (comme le banc de l'exigence 2)
const MAS = FIXTURE.employees.map((e) => ({
  id: e.id, name: `P-A17R-${e.name}`, vertrag: "vollzeit_168", steuerklasse: "1",
}));
const nomDe = (id) => MAS.find((m) => m.id === id).name;
const loehne = {};
for (const e of FIXTURE.employees) {
  loehne[e.id] = { std: e.grundlohn_cents / 100 };
  if (e.function_bonus_mode === "individual") loehne[e.id].zusaetze = { "150": e.function_bonus_cents / 100 };
}
const SD = normSd({
  mitarbeiter: MAS, loehne,
  funktionsZusaetze: { "150": 2, "100": 1 },
  zuschlaege: { feiertage: [], regeln: [] },
});
const KONFIG = { nurBestaetigt: false };
const MONAT = "2026-11";
const ANKER = "2026-11-15";

const schicht = (d) => ({
  id: `a17r-${d.id}`, name: nomDe(d.employee), funktion: d.function,
  date: new Date(`${d.date}T00:00:00.000Z`), von: d.start, bis: d.end,
  net: netMinutes(d.start, d.end), baustelle: `SIM-${d.site}`,
  status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"),
  uhrzeit: `${d.start}-${d.end}`,
});
const EINSAETZE = FIXTURE.financial_shifts.map(schicht);

/** Les deux journees payees SANS chantier, telles que la fixture les porte :
 *  la formation UP de M03 (que la fixture rattache au site B par SA
 *  connaissance) et le BUERO de M05, marque `allocation: "CENTRAL"`. */
const KATEGORIEN = new Map();
{
  const t = FIXTURE.training, o = FIXTURE.office;
  KATEGORIEN.set(nomDe(t.employee), [{ kuerzel: "UP", stunden: t.net_minutes / 60, datum: t.date }]);
  // Le Kuerzel de la maison est « Büro » (lib/funktionen.js, ZEIT_KATEGORIEN :
  // id `buero`, `bezahlt: true` — « les heures BÜRO validees remontent dans le
  // Nachweis, payees au Grundlohn NU »). Un kuerzel inconnu ne paierait RIEN et
  // la journee disparaitrait sans un mot : premiere mesure de ce banc, corrigee
  // sur l'instrument et non sur la maison.
  KATEGORIEN.set(nomDe(o.employee), [{ kuerzel: "Büro", stunden: o.net_minutes / 60, datum: o.date }]);
}

/** LA PAIE, LUE — jamais refaite. */
const PAIE = lohnkostenJeBaustelle({
  einsaetze: EINSAETZE, sd: SD, konfig: KONFIG,
  vonMonat: MONAT, bisMonat: MONAT, kategorienJeMa: KATEGORIEN,
});

/** LES FRAIS, poste par poste, lus dans la fixture et passes a l'ecran par sa
 *  propre porte. Les cinq rubriques de `other_costs_cents` sont le Tankgeld,
 *  l'hebergement, le materiel, le vehicule et le manuel. */
const FRAIS = [];
for (const s of FIXTURE.sites) {
  for (const [rub, cents] of Object.entries(s.other_costs_cents || {})) {
    FRAIS.push({ id: `a17r-frais-${s.id}-${rub}`, kategorie: "frei",
      betrag: cents / 100, datum: `${MONAT}-10`, baustelle: s.ref });
  }
}
const fraisDuSite = (ref) => FIXTURE.sites.find((s) => s.ref === ref)
  .other_costs_cents && Object.values(FIXTURE.sites.find((s) => s.ref === ref).other_costs_cents)
  .reduce((a, b) => a + b, 0);

/** L'ECRAN DU STATISTIKER, par ses propres portes et dans son propre ordre.
 *
 *  Il n'a PAS acces aux salaires : `lohnBy` (indexe par EINSATZ, et non par
 *  chantier — `lohnBy[e.id]` est `lohnVoll(...).total`) reste VIDE pour lui.
 *  La paie lui arrive ensuite, par le TRANSPORT : `state:lohnkosten`, un
 *  agregat par chantier en centimes, applique aux lignes par `mitLohnkosten`.
 *  C'est exactement l'enchainement de StatistikBereich.jsx l.329/346.
 *
 *  Aucune paie n'est recalculee ici : l'agregat est LU chez le calcul central. */
const ecranNu = () => rentabilitaetJeBaustelle({
  einsaetze: EINSAETZE, lohnBy: {}, kostenPositionen: FRAIS, decisions: {},
  erloes: Object.fromEntries(FIXTURE.sites.map((s) => [s.ref, s.revenue_cents / 100])),
  periode: "monat", ankerIso: ANKER,
});
/** L'agregat que le master depose pour le statistiker, pris chez le calcul
 *  central : un chantier, des centimes. */
const AGREGAT_CENTRAL = Object.fromEntries(
  Object.values(PAIE.baustellen).map((b) => [b.baustelle, ct(b.gesamt)]));

describe("A17 · ⓿ les oracles ferment d'eux-memes, avant qu'on s'en serve", () => {
  it("WAGES + frais = COST, par site et en somme ; et COMPANY − PROJECT = le BUERO", () => {
    for (const s of FIXTURE.sites) {
      const w = oracle(`WAGES-${s.id}`), c = oracle(`COST-${s.id}`);
      expect(c - w, `frais du site ${s.id}, lus dans la fixture`).toBe(fraisDuSite(s.ref));
    }
    const W = ["A", "B", "C"].reduce((a, x) => a + oracle(`WAGES-${x}`), 0);
    const C = ["A", "B", "C"].reduce((a, x) => a + oracle(`COST-${x}`), 0);
    expect(W, "Σ paies attribuees aux chantiers").toBe(90000);
    expect(C - W, "Σ frais").toBe(oracle("OTHER-COSTS"));
    expect(C, "Σ couts par chantier").toBe(oracle("PROJECT-COST"));
    expect(oracle("COMPANY-COST") - oracle("PROJECT-COST"),
      "ce qui n'appartient a aucun chantier : le BUERO de M05").toBe(oracle("BUERO-M05"));
    expect(oracle("GROSS-ALL") - W, "et c'est le meme 8 000 vu depuis la paie").toBe(oracle("BUERO-M05"));
    expect(FIXTURE.office.allocation, "la fixture le dit elle-meme").toBe("CENTRAL");
  });
});

describe("A17 · ① la paie par Baustelle est LUE au calcul central, et elle tombe sur l'oracle", () => {
  it("chaque site sur son oracle, les seaux nommes, et la cloture Σ = GROSS-ALL", () => {
    const b = PAIE.baustellen;
    const up = ct(PAIE.ohneBaustelle.kategorien);
    // La fixture rattache l'UP de M03 au site B ; la maison la tient en seau.
    expect(ct(b["SIM-A"].gesamt)).toBeCloseTo(oracle("WAGES-A"), EXACT);
    expect(ct(b["SIM-C"].gesamt)).toBeCloseTo(oracle("WAGES-C"), EXACT);
    expect(ct(b["SIM-B"].gesamt) + oracle("UP-M03")).toBeCloseTo(oracle("WAGES-B"), EXACT);
    // Les deux journees sans chantier sont dans le seau, et elles s'y comptent.
    expect(up, "UP-M03 + BUERO-M05, les deux journees sans chantier")
      .toBeCloseTo(oracle("UP-M03") + oracle("BUERO-M05"), EXACT);
    expect(ct(PAIE.summe.gesamt), "Σ chantiers + seaux = le Brutto du mois")
      .toBeCloseTo(oracle("GROSS-ALL"), EXACT);
  });
});

describe("A17 · ② LE RAPPROCHEMENT — Σ couts lus par le statistiker = Σ paies + frais", () => {
  it("la paie monte par le transport, et la somme des couts tombe sur PROJECT-COST", () => {
    const nu = ecranNu();
    expect(ct(nu.summe.lohn), "sans transport, le statistiker lit ZERO de paie — le defaut du 13.09").toBe(0);
    expect(ct(nu.summe.kosten), "il ne voit que les frais").toBeCloseTo(oracle("OTHER-COSTS"), EXACT);

    const { res, ergaenzt, fehlend } = mitLohnkosten(nu, AGREGAT_CENTRAL);
    expect(fehlend, "chaque chantier de l'ecran a trouve sa paie dans l'agregat").toBe(0);
    expect(ergaenzt, "les trois chantiers").toBe(3);
    const kostenCt = res.zeilen.reduce((a, z) => a + ct(z.kosten), 0);
    // Les chantiers portent les Einsatze ; l'UP de M03 est en seau, et la
    // fixture l'attache au site B par SA connaissance.
    expect(kostenCt + oracle("UP-M03"), "Σ couts par chantier, lue par le statistiker")
      .toBeCloseTo(oracle("PROJECT-COST"), EXACT);
  });

  it("③ LE TROU EST FERME : ce qui est paye sans chantier MONTE, sous son nom", () => {
    // LE DEFAUT MESURE, et ce qui le fermait : l'agregat est indexe par
    // chantier, et `if (!b) continue` jetait toute ligne sans chantier. Les
    // seaux du calcul central n'ont pas de chantier — ils ne montaient pas.
    // AVANT 48 400 ct presentes, 32 800 arrives ; 15 600 perdus.
    const seaue = { kategorien: PAIE.ohneBaustelle.kategorien, mindest: PAIE.ohneBaustelle.mindest };
    const avec = agregatVon(
      Object.values(PAIE.baustellen).map((b) => ({ baustelle: b.baustelle, lohn: b.gesamt })), seaue);
    const monte = Object.values(avec).reduce((a, b) => a + b, 0);
    const presente = ct(PAIE.summe.gesamt);
    expect(monte, `AVANT ${presente} ct presentes — APRES ${monte} ct arrives`).toBe(presente);
    expect(monte, "et c'est le Brutto du mois, au centime").toBeCloseTo(oracle("GROSS-ALL"), EXACT);

    // SOUS SON NOM, et jamais confondu avec un chantier.
    const noms = seaueVon(avec).map((x) => x.art);
    expect(noms, "un seau par nature, nomme").toEqual(["kategorien"]);
    expect(ct(seaueVon(avec)[0].betrag), "la formation UP + le jour de Büro")
      .toBeCloseTo(oracle("UP-M03") + oracle("BUERO-M05"), EXACT);
    for (const k of Object.keys(avec))
      expect(istSeau(k) ? true : Object.values(PAIE.baustellen).some((b) => b.baustelle === k),
        `${k} est soit un seau, soit un chantier connu — jamais un hybride`).toBe(true);
  });

  it("④ LES SEAUX SE VOIENT, comptent dans le total de l'entreprise, et dans AUCUNE marge de chantier", () => {
    // La decision du §0 bis, mot pour mot : « seaux NOMMES transportes et
    // montres en LIGNES VISIBLES chez le statistiker, une par seau, dans le
    // total entreprise et dans AUCUNE marge de chantier ».
    const nu = ecranNu();
    const seaue = { kategorien: PAIE.ohneBaustelle.kategorien, mindest: PAIE.ohneBaustelle.mindest };
    const agregat = agregatVon(
      Object.values(PAIE.baustellen).map((b) => ({ baustelle: b.baustelle, lohn: b.gesamt })), seaue);
    const sansSeaux = mitLohnkosten(nu, agregatVon(
      Object.values(PAIE.baustellen).map((b) => ({ baustelle: b.baustelle, lohn: b.gesamt }))));
    const avecSeaux = mitLohnkosten(nu, agregat);

    // (a) une ligne par seau, nommee, rendue a l'ecran
    expect(avecSeaux.res.summe.seaue.map((x) => x.art), "une ligne par seau").toEqual(["kategorien"]);
    expect(avecSeaux.seaue, "et le retour les porte aussi, pour le rendu").toEqual(avecSeaux.res.summe.seaue);

    // (b) AUCUNE marge de chantier ne bouge
    expect(avecSeaux.res.zeilen.map((z) => [z.baustelle, z.kosten, z.marge]),
      "les lignes de chantier sont identiques, au centime et au dixieme de point")
      .toEqual(sansSeaux.res.zeilen.map((z) => [z.baustelle, z.kosten, z.marge]));

    // (c) et le total de l'entreprise les compte
    expect(ct(avecSeaux.res.summe.kosten) - ct(sansSeaux.res.summe.kosten),
      "le total monte exactement du montant des seaux")
      .toBeCloseTo(oracle("UP-M03") + oracle("BUERO-M05"), EXACT);
    expect(ct(avecSeaux.res.summe.kostenJeBaustelle) + oracle("UP-M03"),
      "Σ par chantier seule reste PROJECT-COST").toBeCloseTo(oracle("PROJECT-COST"), EXACT);
    expect(ct(avecSeaux.res.summe.kosten) + ct(PAIE.ohneBaustelle.mindest),
      "Σ chantiers + seaux = le cout de l'entreprise").toBeCloseTo(oracle("COMPANY-COST"), EXACT);
  });

  it("LA CLOTURE DE L'ENTREPRISE : Σ couts par chantier + les seaux = COMPANY-COST", () => {
    const { res } = mitLohnkosten(ecranNu(), AGREGAT_CENTRAL);
    const kostenCt = res.zeilen.reduce((a, z) => a + ct(z.kosten), 0);
    // Les seaux doivent etre LISIBLES quelque part dans ce que le statistiker
    // additionne — sinon le cout de l'entreprise est faux de leur montant. Ils
    // existent chez le calcul central ; la question est de savoir s'ils MONTENT.
    const seaux = ct(PAIE.ohneBaustelle.kategorien) + ct(PAIE.ohneBaustelle.mindest);
    const transporte = Object.values(AGREGAT_CENTRAL).reduce((a, b) => a + b, 0);
    expect(transporte + seaux, "AVANT : ce que le calcul central tient")
      .toBeCloseTo(oracle("GROSS-ALL"), EXACT);
    expect(kostenCt + seaux, "APRES : Σ couts par chantier + seaux = le cout de l'entreprise")
      .toBeCloseTo(oracle("COMPANY-COST"), EXACT);
  });
});
