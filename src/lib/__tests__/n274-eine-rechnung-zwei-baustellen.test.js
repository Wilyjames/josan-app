// ============================================================
//  DEFAUT n°274 — UNE FACTURE POSEE SUR DEUX CHANTIERS,
//  ET PERSONNE N'EST PREVENU.  (Wortlaut 155, seconde moitie)
//
//  Verbatim : « Deux personnes peuvent affecter la même facture à deux
//  chantiers différents SANS QUE RIEN NE LE SIGNALE — et la rentabilité
//  par chantier est calculée sur celle des deux qui n'a pas été décidée
//  par un humain. […] Tout écart entre les deux doit être VISIBLE,
//  jamais résolu en silence. »
//
//  MESURE EN PRODUCTION, 19.08 (chunk index-C2rmGkpH.js) : `RK-2026-3`
//  (337,80 EUR) posee sur P-TEST17-STORNO puis sur P-TEST48-ZUSCHLAG.
//  L'argent s'est coupe en deux au prorata des minutes nettes —
//  225,20 / 112,60 — et QUATRE surfaces se sont tues :
//    · Kosten & Erloese : les deux cartes annoncaient chacune
//      « im Register: 337,80 EUR eingegangen » ;
//    · Rentabilitaet je Baustelle : ERLOESE 225,20 / 112,60, zero signal ;
//    · LN > ZUGEORDNET (2) : 338 EUR sur CHAQUE ligne, soit 676 EUR
//      affiches pour 338 EUR encaisses ;
//    · Postfach : la facture entiere sur chacun des deux chantiers.
//
//  ETAGE UNIT  : la regle par la surface exportee de `lib/geld.js`.
//  ETAGE KETTE : les VRAIS voisins metier — `modules/ln/rechnung.js`
//                (rapprochement du LN) et `buildGeld` (le moteur d'argent
//                de la Statistique). Assertions dans les DEUX sens :
//                le plan -> la detection, et la detection -> l'ecran.
//
//  VALEURS ATTENDUES : derivees du Wortlaut et de l'arithmetique du
//  prorata, jamais copiees de l'implementation.
// ============================================================
import { describe, it, expect } from "vitest";
import { buildGeld, doppelteZuordnung, doppeltMitFuer, kaestenJeRechnungsNr, istSammelZeile } from "../geld.js";
import { rechnungAbgleich, istSammelZeile as istSammelZeileLn } from "../../modules/ln/rechnung.js";

// ---------- fabrique de semaines legacy minimales ----------
const tag = (o = {}) => ({ uhrzeit: "08:00-16:00", name: o.name || "MA1", status: o.status || "",
  anr: o.anr || "", kunde: o.kunde || "", re: o.re || "", ...o });

/** Une semaine avec N Kaesten ; chaque Kasten = {titel, rechnr, tage:[{i,…}]}.
 *  Les Einsatze naissent de `blocks[].pers[].perDay[]` (cf. `lib/woche.js`) :
 *  un jour sans personne posee ne produit AUCUN Einsatz, donc aucun euro. */
function woche(tagId, monday, kaesten) {
  return {
    tag: tagId, monday,
    blocks: kaesten.map((k) => ({
      titles: [k.titel], rechnr: k.rechnr || "", addr: "",
      pers: [{ name: "MA1", perDay: Array.from({ length: 7 }, (_, d) =>
        (k.tage || []).some((x) => x.i === d) ? { gemeldet: "MA1" } : {}) }],
      days: Array.from({ length: 7 }, (_, d) => {
        const t = (k.tage || []).find((x) => x.i === d);
        return t ? tag({ name: t.name || "MA1", anr: t.anr || "", kunde: t.kunde || "", uhrzeit: t.uhrzeit || "08:00-16:00" }) : {};
      }),
    })),
  };
}

const stammdaten = { mitarbeiter: [{ name: "MA1", lohn: 0 }], verbrauch: 8, preis: 1.7, baustellenAdr: {} };

/** Deux chantiers DIFFERENTS, meme semaine, la meme facture sur les deux.
 *  Rapport 2:1 de minutes nettes, comme la mesure de production (15,0 h vs
 *  7,5 h) : 337,80 se coupe alors en 225,20 / 112,60, au cent. */
const dataZweiBaustellen = (nrA, nrB) => ({
  stammdaten,
  weeks: [woche("17.08-23.08.26", "2026-08-17", [
    { titel: "P-TEST17-STORNO", rechnr: nrA, tage: [{ i: 2 }, { i: 3 }] },   // mercredi + jeudi
    { titel: "P-TEST48-ZUSCHLAG", rechnr: nrB, tage: [{ i: 6 }] },           // dimanche
  ])],
});

/** UN SEUL chantier, mais etale sur DEUX semaines : cas legitime. */
const dataEinChantierZweiWochen = (nr) => ({
  stammdaten,
  weeks: [
    woche("17.08-23.08.26", "2026-08-17", [{ titel: "P-LANG", rechnr: nr, tage: [{ i: 3 }] }]),
    woche("24.08-30.08.26", "2026-08-24", [{ titel: "P-LANG", rechnr: nr, tage: [{ i: 1 }] }]),
  ],
});

const reg = (rows) => ({ stand: "2026-08-19", rows });
const zeile = (o) => ({ anr: "", baustelle: "", kunde: "DB Infra Go", status: "bez.",
  eingNetto: 0, offen: 0, brutto: 0, von: null, bis: null, ...o });

// ============================================================
//  ETAGE UNIT — la regle par la surface exportee de lib/geld.js
// ============================================================
describe("n274 · UNIT — la double affectation se NOMME", () => {
  it("① deux chantiers DIFFERENTS portant la meme Nr : le conflit est nomme, des deux cotes", () => {
    const data = dataZweiBaustellen("RK-2026-3", "RK-2026-3");
    const d = doppelteZuordnung(data, reg([zeile({ nr: "RK-2026-3", anr: "A613758", eingNetto: 337.8 })]));
    expect(Object.keys(d)).toEqual(["RK-2026-3"]);
    expect(d["RK-2026-3"].baustellen.sort()).toEqual(["P-TEST17-STORNO", "P-TEST48-ZUSCHLAG"]);
    // Chaque chantier apprend le NOM de l'autre — pas un compteur anonyme.
    expect(doppeltMitFuer(d, "RK-2026-3", "P-TEST17-STORNO")).toEqual(["P-TEST48-ZUSCHLAG"]);
    expect(doppeltMitFuer(d, "RK-2026-3", "P-TEST48-ZUSCHLAG")).toEqual(["P-TEST17-STORNO"]);
  });

  it("② UN chantier sur DEUX semaines : rien a signaler — le prorata y est le bon calcul", () => {
    const data = dataEinChantierZweiWochen("RK-2026-3");
    // deux Kaesten portent bien la Nr…
    expect(kaestenJeRechnungsNr(data)["RK-2026-3"]).toHaveLength(2);
    // …mais un seul NOM de chantier : aucun conflit.
    const d = doppelteZuordnung(data, reg([zeile({ nr: "RK-2026-3", anr: "A613758", eingNetto: 337.8 })]));
    expect(d).toEqual({});
    expect(doppeltMitFuer(d, "RK-2026-3", "P-LANG")).toEqual([]);
  });

  it("③ Sammelrechnung ASSUMEE (plusieurs A-Nummern) : elle a le droit de couvrir deux chantiers", () => {
    const data = dataZweiBaustellen("RK-2026-9", "RK-2026-9");
    const d = doppelteZuordnung(data, reg([zeile({ nr: "RK-2026-9", anr: "A-100, A-200", eingNetto: 900 })]));
    expect(d).toEqual({});
    // …et le drapeau explicite `sammel` vaut la meme dispense.
    const d2 = doppelteZuordnung(data, reg([zeile({ nr: "RK-2026-9", anr: "A-100", sammel: true, eingNetto: 900 })]));
    expect(d2).toEqual({});
  });

  it("④ deux chantiers, deux factures DIFFERENTES : le cas normal reste muet", () => {
    const data = dataZweiBaustellen("RK-2026-3", "RK-2026-4");
    const d = doppelteZuordnung(data, reg([
      zeile({ nr: "RK-2026-3", anr: "A613758", eingNetto: 337.8 }),
      zeile({ nr: "RK-2026-4", anr: "A613759", eingNetto: 1133 }),
    ]));
    expect(d).toEqual({});
  });

  it("⑤ une facture ABSENTE du registre, posee deux fois : le conflit est nomme quand meme", () => {
    // Le registre ne la connait pas -> `istSammelZeile(undefined)` est faux,
    // donc rien ne dispense : deux chantiers, une seule Nr, on le dit.
    const data = dataZweiBaustellen("PHANTOM-1", "PHANTOM-1");
    const d = doppelteZuordnung(data, reg([]));
    expect(d["PHANTOM-1"].baustellen).toHaveLength(2);
  });

  it("⑥ AUTORITE UNIQUE : `istSammelZeile` du module LN EST celle de lib/geld.js", () => {
    expect(istSammelZeileLn).toBe(istSammelZeile);
    expect(istSammelZeile({ anr: "A-1, A-2" })).toBe(true);
    expect(istSammelZeile({ anr: "A-1", sammel: true })).toBe(true);
    expect(istSammelZeile({ anr: "A-1" })).toBe(false);
    expect(istSammelZeile(null)).toBe(false);
  });
});

// ============================================================
//  ETAGE KETTE — les vrais voisins metier, dans les DEUX sens
// ============================================================
describe("n274 · KETTE — le plan -> la detection -> les deux ecrans", () => {
  it("⑦ AVAL (plan -> Statistique) : buildGeld coupe bien l'argent, ET le dit", () => {
    const data = dataZweiBaustellen("RK-2026-3", "RK-2026-3");
    const G = buildGeld(data, null, { rechnreg: reg([zeile({ nr: "RK-2026-3", anr: "A613758", eingNetto: 337.8 })]) });
    // Le partage EXISTE — c'est le fait mesure a l'ecran, on ne le supprime pas…
    const parts = G.valid.map((e) => G.erloes[e.id] || 0);
    expect(parts).toHaveLength(3);                               // 2 jours + 1 jour
    expect(parts.reduce((a, b) => a + b, 0)).toBeCloseTo(337.8, 2);
    expect(parts.every((p) => p > 0 && p < 337.8)).toBe(true);   // aucun chantier ne recoit le tout
    // …et il vaut EXACTEMENT ce que la production a affiche : 2/3 et 1/3.
    const parA = G.valid.filter((e) => e.baustelle === "P-TEST17-STORNO")
      .reduce((s, e) => s + (G.erloes[e.id] || 0), 0);
    const parB = G.valid.filter((e) => e.baustelle === "P-TEST48-ZUSCHLAG")
      .reduce((s, e) => s + (G.erloes[e.id] || 0), 0);
    expect(parA).toBeCloseTo(225.20, 2);
    expect(parB).toBeCloseTo(112.60, 2);
    // …et le moteur d'argent PORTE le conflit jusqu'a l'ecran.
    expect(doppeltMitFuer(G.doppelt, "RK-2026-3", "P-TEST17-STORNO")).toEqual(["P-TEST48-ZUSCHLAG"]);
  });

  it("⑧ AMONT (registre + plan -> LN) : la ligne ZUGEORDNET nomme l'autre chantier", () => {
    const data = dataZweiBaustellen("RK-2026-3", "RK-2026-3");
    const rechnreg = reg([zeile({ nr: "RK-2026-3", anr: "A613758", eingNetto: 337.8 })]);
    const { eintraege, bilanz } = rechnungAbgleich(data.weeks[0], rechnreg, {}, data);
    const a = eintraege.find((e) => e.title === "P-TEST17-STORNO");
    const b = eintraege.find((e) => e.title === "P-TEST48-ZUSCHLAG");
    // La classe metier ne change pas — la facture EST attribuee ; c'est le
    // silence qui etait le defaut, pas l'attribution.
    expect(a.klasse).toBe("zugeordnet");
    expect(b.klasse).toBe("zugeordnet");
    expect(a.doppeltMit).toEqual(["P-TEST48-ZUSCHLAG"]);
    expect(b.doppeltMit).toEqual(["P-TEST17-STORNO"]);
    expect(bilanz.doppelt).toBe(2);
  });

  it("⑨ SANS le 4ᵉ argument, le LN ne peut RIEN inventer (retro-compatibilite honnete)", () => {
    const data = dataZweiBaustellen("RK-2026-3", "RK-2026-3");
    const rechnreg = reg([zeile({ nr: "RK-2026-3", anr: "A613758", eingNetto: 337.8 })]);
    const { eintraege, bilanz } = rechnungAbgleich(data.weeks[0], rechnreg, {});
    expect(eintraege.every((e) => (e.doppeltMit || []).length === 0)).toBe(true);
    expect(bilanz.doppelt).toBe(0);
    // …et la classe metier reste identique : le 4ᵉ argument n'ajoute qu'une trace.
    expect(eintraege.map((e) => e.klasse)).toEqual(["zugeordnet", "zugeordnet"]);
  });

  it("⑩ le cas legitime traverse la chaine ENTIERE sans faire de bruit", () => {
    const data = dataEinChantierZweiWochen("RK-2026-3");
    const rechnreg = reg([zeile({ nr: "RK-2026-3", anr: "A613758", eingNetto: 337.8 })]);
    const G = buildGeld(data, null, { rechnreg });
    expect(G.doppelt).toEqual({});
    const w0 = rechnungAbgleich(data.weeks[0], rechnreg, {}, data);
    const w1 = rechnungAbgleich(data.weeks[1], rechnreg, {}, data);
    expect(w0.bilanz.doppelt).toBe(0);
    expect(w1.bilanz.doppelt).toBe(0);
    // …et l'argent se repartit quand meme sur les deux semaines du MEME chantier.
    expect(G.valid.map((e) => G.erloes[e.id] || 0).reduce((a, b) => a + b, 0)).toBeCloseTo(337.8, 2);
  });

  it("⑪ INVARIANT MONEY : rien n'est invente — le total distribue reste la facture", () => {
    const data = dataZweiBaustellen("RK-2026-3", "RK-2026-3");
    const G = buildGeld(data, null, { rechnreg: reg([zeile({ nr: "RK-2026-3", anr: "A613758", eingNetto: 337.8 })]) });
    const somme = Object.values(G.erloes).reduce((a, b) => a + b, 0);
    expect(somme).toBeCloseTo(337.8, 2);
    expect(somme).not.toBeCloseTo(675.6, 2);   // ce que le LN AFFICHAIT : 338 sur chaque ligne
    expect(G.unmatched).toHaveLength(0);
  });

  it("⑫ une Nr storniert posee sur deux chantiers garde son motif ET recoit la trace", () => {
    const data = dataZweiBaustellen("RK-2026-3", "RK-2026-3");
    const rechnreg = reg([zeile({ nr: "RK-2026-3", anr: "A613758", status: "storniert", eingNetto: 0 })]);
    const { eintraege } = rechnungAbgleich(data.weeks[0], rechnreg, {}, data);
    const a = eintraege.find((e) => e.title === "P-TEST17-STORNO");
    expect(a.klasse).toBe("manuell");
    expect(a.manuellGrund).toBe("storno_konflikt");   // le motif d'avant survit
    expect(a.doppeltMit).toEqual(["P-TEST48-ZUSCHLAG"]);
  });
});
