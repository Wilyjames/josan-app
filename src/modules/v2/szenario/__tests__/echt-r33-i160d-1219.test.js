// ============================================================
//  I160d (C2-R33-ECHT, 19.12.2026) — la recette R33 rejouée SUR LE CHEMIN RÉEL, pas sur la Kopie.
//  Chaîne : appStandMelden / appStandTeilMelden (relais, clé concept:v2_echte_daten_1217 = "an")
//    → anschluss/echt.js lauf(appStand(), { heute }) (anschlussLesen + gesamtEcht.weltAusLesung + gesamtPruefen)
//    → l.g.<domaine>.verdikte / l.pruef / l.buero → (droits) anschluss/sicht.js (verdiktFuerLeser, bueroSicht, …).
//  Pour chaque exigence : ECHT (sources déposées), FEHLT (source absente → « nicht gelesen », 0 data-v2-kopie) et
//  KOPIE forcée (un relais « gestern » qui rend les entrées inventées de recette.test.js) → le prédicat réel est ROUGE.
//  Les écarts du lecteur réel sont des CONSTATS (rapport docs/plan-1217/compte2/audit/R33-ECHT.md), jamais masqués.
//  Données inventées (KW51/2026, Baustellen Nord/Süd/Ost, MA-01…MA-06). Outils des métiers : doublures de même forme
//  (le vrai materialVerlauf, material/logic.js, importe lib/woche.js et lib/lohn.js : non chargé ici, paie intouchable).
//  À lancer en TZ=UTC ET TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { readFileSync, readdirSync } from "node:fs"; import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, appStandTeilMelden, appStand, _appStandLeeren } from "../../anschluss/appStand.js";
import { lauf, _laufLeeren, echteVerdikte, echterVergleich, bueroAnzeige, echteDoppelbelegungen } from "../../anschluss/echt.js";
import { GRUND } from "../../anschluss/gesamtEcht.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../anschluss/werkzeugTor.js";
import { v2Signale, meineV2Signale } from "../../anschluss/signale.js";
import { v2Antworten } from "../../anschluss/assistent.js";
import { aktuellerLeser, leserAus, verdikteSicht, bueroSicht, signalZeileSicht, vergleichSicht, doppeltSicht } from "../../anschluss/sicht.js";
import { mitVertretung1219, zeilenLesen } from "../../anschluss/vertretungSicht1219.js";
import { EchtWochenplan } from "../../anschluss/EchtAnsicht.jsx";
import { alsProfil, rechteLeeren } from "./_rechteLokal1219.js";   // RÈGLE C1 07:44Z : plus _rechte.js (il charge la paie : rechteKatalog → roles → lohnKontoProfile)
import { bettenPruefen, materialPruefen, fahrzeugePruefen } from "../../ressourcen/index.js";
import { meinZwillingStand, ereignisseAusVerdikten } from "../../propagation/index.js";
import { berlinMinuten } from "../../kern/index.js";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "../../../../..");
const ECHT = "concept:v2_echte_daten_1217";
const H = "2026-12-16";
const KARTE = { [ECHT]: "an" };
const karte = (extra = {}) => schalterLeserSetzen(() => ({ ...KARTE, ...extra }));

// --- le relais (forme de l'app : Kästen, Stammdaten, Verfügbarkeit, titres) ----------------------------------
const P = [1, 2, 3, 4, 5, 6].map((n) => [`MA-0${n}`, `e0${n}`]);
const TAGE = ["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21"];
const kasten = (titel, tage, uhr, leute) => {
  const days = Array.from({ length: 7 }, () => ({})); const titles = Array(7).fill("");
  for (const t of tage) { days[t] = { uhrzeit: uhr }; titles[t] = titel; }
  return { titles, days, soll: [{ funktion: "SIPO", anzahl: leute.length }],
    pers: leute.map(([k, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (tage.includes(i) ? { gemeldet: k, maId: id, funktion: "SIPO" } : {})) })) };
};
const woche = (blocks) => ({ tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks });
function relais(blocks, teil = null, { werkzeuge = null, antraege = [] } = {}) {
  const w = woche(blocks);
  appStandMelden({ weeks: [w], week: w, antraege, sd: { mitarbeiter: P.map(([k, id]) => ({ id, kuerzel: k })) },
    verf: Object.fromEntries(P.map(([, id]) => [id, Object.fromEntries(TAGE.map((t) => [t, "ja"]))])),
    qualis: P.map(([, maId]) => ({ maId, name: "Prüfungsschein SIPO", ablauf: "2027-06-30" })) });
  if (werkzeuge) v2WerkzeugeSetzen(werkzeuge);
  if (teil) appStandTeilMelden(teil);
  return lauf(appStand(), { heute: H });
}
const FZ1 = (status = "verfuegbar") => ({ id: "F1", kennzeichen: "XX-1", status, sitze: 5 });
const zu = (id, ma, f = "F1", t = "2026-12-14") => ({ id, fahrzeugId: f, mitarbeiterId: ma, von: t, bis: t });
const fuhrpark = (zuordnungen, fahrzeuge = [FZ1()]) => ({ fuhrpark: { fahrzeuge, zuordnungen } });
const zeile = (bi, mi, menge, dtag = 0) => ({ wi: 0, bi, mi, tag: "KW51-2026", dtag, dateIso: TAGE[dtag + 1], name: "Funkgerät", menge, artikelId: "A1" });
const material = (bestand) => ({ material: { inventar: [{ id: "A1", name: "Funkgerät", bestand }], bewegungen: [] } });
const werkzeug = (zeilen, stand) => ({ materialVerlauf: () => zeilen, artikelStand: () => stand });
const haus = (belegungen, baustelle = "Ost") => ({ unterkuenfte: [{ id: "H1", name: "Haus", baustelle, plaetze: 1, status: "Aktiv", belegungen }] });

/** Le verdict d'un domaine, avec sa Baustelle (lue dans le plan réel). */
const vonDomaene = (l, d) => (l.g[d] ? l.g[d].verdikte : []).map((v) => ({ ...v, baustelle: (l.a.eingabe.bedarfe.find((b) => b.engagementId === v.engagementId) || {}).baustelle }));
/** LE PRÉDICAT RÉEL : chaque verdict du domaine porte sur une Schicht du plan lu, et la source est lue et jugée. */
const PRUEF = { betten: "bett", fahrzeug: "fahrzeug", material: "material" };
const istEcht = (l, d, verdikte = l.g[d] ? l.g[d].verdikte : []) => verdikte.length > 0
  && verdikte.every((v) => l.a.eingabe.bedarfe.some((b) => b.engagementId === v.engagementId) && l.pruef[v.engagementId] && l.pruef[v.engagementId][PRUEF[d]].geprueft === true);

// --- le relais d'hier : source absente → l'exemple inventé de recette.test.js prend la place (INTERDIT par HOTFIX7) -----
const NACHT = { von: berlinMinuten("2026-12-14", "22:00"), bis: berlinMinuten("2026-12-15", "06:00") };
const KOPIE = {
  betten: () => bettenPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", anreise: "2026-12-14", abreise: "2026-12-19", personen: ["P1", "P2", "P3", "P4"].map((personId) => ({ personId })) }],
    unterkuenfte: [{ id: "H1", name: "Haus 1", baustelle: "A", plaetze: 1, status: "Aktiv", belegungen: [{ id: "b", maId: "P1", von: "2026-12-14", bis: "2026-12-14" }] }] }).verdikte,
  material: () => materialPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Funkgerät", menge: 2 }, { name: "Funkgerät", menge: 2 }] }],
    artikel: [{ id: "F", name: "Funkgerät", imLager: 2, jeBaustelle: {} }] }).verdikte,
  fahrzeug: () => fahrzeugePruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer: [{ personId: "P1", fuehrerschein: "gueltig" }] }],
    fahrzeuge: [{ typ: "fahrzeug", id: "V1", verfuegbar: [{ von: 0, bis: 9e12 }], eigenschaften: { kennzeichen: "V1", status: "verfuegbar", sitze: 2 } }], quellen: { fuehrerscheine: "gelesen" } }).verdikte,
};
const gestern = (l, d) => (l.g[d] ? l.g[d].verdikte : KOPIE[d]());

beforeEach(() => { _appStandLeeren(); _laufLeeren(); _werkzeugeLeeren(); karte(); });
afterEach(() => { _appStandLeeren(); _laufLeeren(); _werkzeugeLeeren(); schalterLeserSetzen(null); rechteLeeren(); vi.useRealTimers(); });

// =====================================================================================================================
describe("FEHLT · source absente du relais → « nicht gelesen », jamais la Kopie (0 data-v2-kopie)", () => {
  it("plan seul : chaque Schicht dit Fahrzeuge / Unterkünfte / Material nicht gelesen ; aucun verdict de ces domaines", () => {
    const l = relais([kasten("Ost", [0, 1, 2, 3, 4], "06:00-14:00", P.slice(0, 4)), kasten("Nord", [0], "22:00-06:00", [P[4]])]);
    for (const p of Object.values(l.pruef)) {
      expect(p.fahrzeug).toEqual({ geprueft: false, grund: GRUND.FZ_NICHT_GELESEN });
      expect(p.bett).toEqual({ geprueft: false, grund: GRUND.BETT_NICHT_GELESEN });
      expect(p.material).toEqual({ geprueft: false, grund: GRUND.MAT_NICHT_GELESEN });
    }
    expect([l.g.fahrzeug, l.g.betten, l.g.material]).toEqual([null, null, null]);
    for (const v of echteVerdikte(appStand(), { heute: H })) {
      expect(v.gruende.at(-1)).toBe("Geprüft: Personal · nicht geprüft: Fahrzeug (Fahrzeuge nicht gelesen), Unterkunft (Unterkünfte nicht gelesen), Material (Material nicht gelesen).");
      expect(v.zustand).not.toBe("bereit");
    }
    for (const d of ["betten", "material", "fahrzeug"]) expect(istEcht(l, d)).toBe(false);
  });
  it("matériel lu mais outil materialVerlauf absent : « Materialplan nicht gelesen » (MAT_PLAN_FEHLT)", () => {
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[4]])], material(2));
    expect(l.pruef["KW51-2026|0|0"].material).toEqual({ geprueft: false, grund: GRUND.MAT_PLAN_FEHLT });
  });
  it("l'écran réel (Wochenplan V2) : « nicht gelesen » affiché, 0 data-v2-kopie, aucune valeur de la Kopie", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T10:00:00Z"));
    relais([kasten("Nord", [0], "22:00-06:00", [P[4]])]);
    alsProfil("einsatzleiter");
    const html = renderToStaticMarkup(h(EchtWochenplan, null));
    expect(html).toContain("nicht gelesen");
    expect(html).not.toContain("data-v2-kopie");
    for (const x of ['"P1"', "Haus 1", "Funkgerät", "XX-1"]) expect(html).not.toContain(x);
  });
});

// =====================================================================================================================
describe("E3 · R06 — 4 personnes × 5 nuits, 1 nuitée prouvée (Unterkunft réelle)", () => {
  const ost = () => relais([kasten("Ost", [0, 1, 2, 3, 4], "06:00-14:00", P.slice(0, 4))], haus([{ id: "b", maId: "e01", von: "2026-12-14", bis: "2026-12-14" }]));
  it("ECHT : 5 Schichten-jours lus → 20 personnes-nuits, 1 prouvée, 19 à traiter ; jamais « bereit »", () => {
    const l = ost();
    const vs = vonDomaene(l, "betten");
    expect(vs.map((v) => v.baustelle)).toEqual(["Ost", "Ost", "Ost", "Ost", "Ost"]);
    const summe = (k) => vs.reduce((n, v) => n + v.personenNaechte[k], 0);
    expect([summe("soll"), summe("nachgewiesen"), summe("offen")]).toEqual([20, 1, 19]);
    expect(vs.every((v) => v.zustand === "zu_bestaetigen")).toBe(true);
    expect(istEcht(l, "betten")).toBe(true);
  });
  it("CONSTAT (gesamtEcht.js:89) : le besoin réel est UNE nuit par Schicht ; aucun séjour (arrivée/départ) n'est porté", () => {
    const l = ost();
    expect(l.welt.engagements.map((e) => e.bett && e.bett.naechte)).toEqual(["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"].map((t) => [t]));
    expect(l.welt.engagements.some((e) => e.bett && (e.bett.anreise || e.bett.abreise))).toBe(false);
  });
  it("KOPIE forcée : le séjour inventé (A, P1…P4) donne bien 19/20, mais le prédicat réel est ROUGE", () => {
    const l = relais([kasten("Ost", [0, 1, 2, 3, 4], "06:00-14:00", P.slice(0, 4))]);
    const k = gestern(l, "betten");
    expect(k[0].personenNaechte).toMatchObject({ soll: 20, nachgewiesen: 1, offen: 19 });
    expect(istEcht(l, "betten", k)).toBe(false);
  });
});

describe("essais H 2, R 07, R 60 (écart du lecteur réel, pas une preuve) — 90 nuits, prix, plafond", () => {
  it("CAUSE : lauf ne lit que la semaine montrée (J−1…J+1) → au plus 9 nuits ; 90 nuits ne se rejouent pas en réel", () => {
    const l = relais([kasten("Ost", [0, 1, 2, 3, 4, 5, 6], "06:00-14:00", [P[0]])], haus([]));
    expect([l.von, l.bis]).toEqual(["2026-12-14", "2026-12-20"]);
    expect(l.a.basis).toMatchObject({ von: "2026-12-13", bis: "2026-12-21" });
    expect(vonDomaene(l, "betten")).toHaveLength(7);
  });
  it("aucun prix dans les données réelles lues : aucun montant (€, preis) inventé dans les verdicts réels", () => {
    const l = relais([kasten("Ost", [0, 1], "06:00-14:00", [P[0]])], haus([]));
    const t = JSON.stringify([l.g.betten, echteVerdikte(appStand(), { heute: H })]);
    expect(t).not.toMatch(/€|euro|preis|plafond|kosten/i);
  });
});

// =====================================================================================================================
describe("R01 — deux chantiers la même nuit, une seule personne qualifiée", () => {
  it("ECHT : la double affectation de MA-01 est vue sur les deux Schichten ; le dossier « zweimal eingeplant » réel l'expose", () => {
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[0]]), kasten("Süd", [0], "22:00-06:00", [P[0]])]);
    const vs = l.g.personal.verdikte;
    expect(vs.map((v) => v.zustand)).toEqual(["zu_bestaetigen", "zu_bestaetigen"]);
    for (const v of vs) expect(v.gruende.map((g) => g.code)).toContain("DOPPELT_EINGEPLANT");
    alsProfil("einsatzleiter");
    const d = doppeltSicht(echteDoppelbelegungen(appStand(), { heute: H }), aktuellerLeser());
    expect(d.faelle).toHaveLength(1);
    expect(d.faelle[0].baustellen).toEqual(["Nord", "Süd"]);
    // CONSTAT : aucun poste n'est compté « non couvert » (fehlend vide) — le poste perdu n'apparaît qu'à l'arbitrage
    expect(vs.flatMap((v) => v.fehlend)).toEqual([]);
  });
});

describe("R02 — ordre des entrées inversé (Kästen et véhicules), même résultat", () => {
  it("ECHT : par Baustelle, le même verdict véhicule ; un seul véhicule attribué", () => {
    const f2 = [FZ1(), { id: "F2", kennzeichen: "XX-2", status: "werkstatt", sitze: 5 }];
    const a = relais([kasten("Nord", [0], "22:00-06:00", [P[4]]), kasten("Süd", [0], "22:00-06:00", [P[5]])], fuhrpark([zu("z1", "e05", "F1"), zu("z2", "e06", "F2")], f2));
    const ra = vonDomaene(a, "fahrzeug").map((v) => [v.baustelle, v.zustand]).sort();
    _appStandLeeren(); _laufLeeren();
    const b = relais([kasten("Süd", [0], "22:00-06:00", [P[5]]), kasten("Nord", [0], "22:00-06:00", [P[4]])], fuhrpark([zu("z2", "e06", "F2"), zu("z1", "e05", "F1")], [...f2].reverse()));
    const rb = vonDomaene(b, "fahrzeug").map((v) => [v.baustelle, v.zustand]).sort();
    expect(rb).toEqual(ra);
    expect(ra).toEqual([["Nord", "zu_bestaetigen"], ["Süd", "nicht_moeglich"]]);
    expect(a.g.fahrzeug.zuteilungen).toHaveLength(1);
    expect(istEcht(a, "fahrzeug")).toBe(true);
  });
});

describe("R08 — même véhicule / même article sur deux sites", () => {
  it("ECHT article : stock 1, deux Schichten → une prête, l'autre nicht_moeglich", () => {
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[4]]), kasten("Süd", [0], "22:00-06:00", [P[5]])], material(1),
      { werkzeuge: werkzeug([zeile(0, 0, 1), zeile(1, 0, 1)], { imLager: 1, jeBaustelle: {}, defekt: 0, bestand: 1 }) });
    expect(vonDomaene(l, "material").map((v) => v.zustand).sort()).toEqual(["bereit", "nicht_moeglich"]);
    expect(istEcht(l, "material")).toBe(true);
  });
  it("ECHT véhicule : F1 zugeordnet à deux équipes la même nuit → usage simultané refusé (0 double attribution)", () => {
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[4]]), kasten("Süd", [0], "22:00-06:00", [P[5]])], fuhrpark([zu("z1", "e05"), zu("z2", "e06")]));
    const vs = vonDomaene(l, "fahrzeug");
    expect(l.g.fahrzeug.zuteilungen.length).toBeLessThanOrEqual(1);
    // CONSTAT : les deux Zuordnungen se bloquent l'une l'autre (FZ_BELEGT) — aucune équipe ne reçoit F1, aucun arbitrage
    expect(vs.map((v) => v.zustand)).toEqual(["nicht_moeglich", "nicht_moeglich"]);
    for (const v of vs) expect(v.gruende.map((g) => g.code)).toContain("FZ_BELEGT");
  });
  it("KOPIE forcée (véhicule) : l'exemple inventé V1/A est ROUGE pour le prédicat réel", () => {
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[4]])]);
    expect(istEcht(l, "fahrzeug", gestern(l, "fahrzeug"))).toBe(false);
  });
});

describe("recette R 09 (écart du lecteur réel, pas une preuve) — le conducteur quitte le groupe", () => {
  it("CONSTAT ROUGE : le besoin véhicule réel naît de la Zuordnung d'UNE personne ; elle part → plus de besoin, passagers non retrouvés", () => {
    const avec = relais([kasten("Nord", [0], "22:00-06:00", [P[4], P[0], P[1]])], fuhrpark([zu("z1", "e05")]));
    expect(vonDomaene(avec, "fahrzeug")).toHaveLength(1);
    _appStandLeeren(); _laufLeeren();
    const ohne = relais([kasten("Nord", [0], "22:00-06:00", [P[0], P[1]])], fuhrpark([zu("z1", "e05")]));
    expect(vonDomaene(ohne, "fahrzeug")).toEqual([]);
    expect(ohne.pruef["KW51-2026|0|0"].fahrzeug).toEqual({ geprueft: false, grund: GRUND.FZ_KEIN_BEDARF });
  });
  it("CONSTAT : le permis n'est jamais lu sur le chemin réel (echt.js FELDER sans fuehrerscheine) → « Führerschein nicht geprüft »", () => {
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[4]])], fuhrpark([zu("z1", "e05")]));
    expect(l.a.quellen["Führerscheine"]).toBe("nicht gelesen");
    expect(l.g.fahrzeug.verdikte[0].gruende.map((g) => g.code)).toContain("FAHRER_UNSICHER");
  });
});

describe("E6 · R48 · R49 — matériel réel (lignes du Kasten)", () => {
  it("E6 / R48 ECHT : deux lignes distinctes de 2 radios, stock 2 → manque 2 et doublon à confirmer", () => {
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[4]])], material(2), { werkzeuge: werkzeug([zeile(0, 0, 2), zeile(0, 1, 2)], { imLager: 2, jeBaustelle: {}, defekt: 0, bestand: 2 }) });
    const v = l.g.material.verdikte[0];
    expect(v.fehlend[0].anzahl).toBe(2);
    expect(v.gruende.map((g) => g.code)).toEqual(expect.arrayContaining(["MAT_DOPPELT", "MAT_FEHLT"]));
    expect(istEcht(l, "material")).toBe(true);
  });
  it("R48 ECHT : la même ligne retransmise (même identifiant) → besoin 2, aucun manque", () => {
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[4]])], material(2), { werkzeuge: werkzeug([zeile(0, 0, 2), zeile(0, 0, 2)], { imLager: 2, jeBaustelle: {}, defekt: 0, bestand: 2 }) });
    expect(l.g.material.verdikte[0].zustand).toBe("bereit");
  });
  it("R49 ECHT : lendemain, les radios sur place à Nord → Nord prête ; Süd (autre site) à confirmer", () => {
    const l = relais([kasten("Nord", [1], "22:00-06:00", [P[4]]), kasten("Süd", [1], "22:00-06:00", [P[5]])], material(2),
      { werkzeuge: werkzeug([zeile(0, 0, 2, 1), zeile(1, 0, 2, 1)], { imLager: 0, jeBaustelle: { Nord: 2 }, defekt: 0, bestand: 2 }) });
    expect(vonDomaene(l, "material").map((v) => [v.baustelle, v.zustand])).toEqual([["Nord", "bereit"], ["Süd", "zu_bestaetigen"]]);
    expect(l.g.material.verdikte[1].gruende.map((g) => g.code)).toContain("MAT_ANDERE_BAUSTELLE");
  });
  it("KOPIE forcée : l'exemple inventé (A, Funkgerät 2+2) est ROUGE pour le prédicat réel", () => {
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[4]])]);
    const k = gestern(l, "material");
    expect(k[0].fehlend[0].anzahl).toBe(2);
    expect(istEcht(l, "material", k)).toBe(false);
  });
});

// =====================================================================================================================
//  Propagation et droits : lauf() PUIS sicht.js (COORD2 07:04).
// =====================================================================================================================
const PANNE = () => relais([kasten("Nord", [0, 1], "22:00-06:00", [P[4], P[0]])], fuhrpark([zu("z1", "e05", "F1", "2026-12-14"), zu("z2", "e05", "F1", "2026-12-15")], [FZ1("werkstatt")]));
const JETZT = berlinMinuten("2026-12-14", "08:00");

describe("recette R 22 (écart du lecteur réel, pas une preuve) — un incident (F1 en panne) touche deux Schichten réelles", () => {
  it("clé fix:v2_signal_domaenen_1219 AUS (standard) : la panne réelle ne produit AUCUN dossier ni signal", () => {
    PANNE();
    const r = v2Signale(appStand(), { jetzt: JETZT, heute: H, karte: {} });
    expect([r.dossiers.length, r.signale.length]).toEqual([0, 0]);
  });
  it("CONSTAT ROUGE (clé AN) : DEUX dossiers pour une panne (objektRef par Schicht, ereignisse.js:156), signaux en double", () => {
    karte({ "fix:v2_signal_domaenen_1219": "an" });
    const l = PANNE();
    expect(vonDomaene(l, "fahrzeug").map((v) => v.zustand)).toEqual(["nicht_moeglich", "nicht_moeglich"]);
    const r = v2Signale(appStand(), { jetzt: JETZT, heute: H, karte: {} });
    expect(r.dossiers).toHaveLength(2);
    expect(r.dossiers.map((d) => d.ursachen.map((u) => u.typ))).toEqual([["panne"], ["panne"]]);
    alsProfil("fuhrpark");
    const meine = meineV2Signale(r, "fuhrpark").map((z) => signalZeileSicht(z, aktuellerLeser()));
    expect(meine).toHaveLength(2);   // concept R22 : 1
    expect(meine[0].signalName).toBe(meine[1].signalName);
  });
});

describe("R26 — aucune tâche directe, liste de surveillance ouverte (signaux réels)", () => {
  it("ECHT : einsatzleiter n'a aucune tâche à lui, mais garde la panne en vue ; fuhrpark a les siennes", () => {
    karte({ "fix:v2_signal_domaenen_1219": "an" });
    PANNE();
    const { signale } = v2Signale(appStand(), { jetzt: JETZT, heute: H, karte: {} });
    expect(meinZwillingStand(signale, "einsatzleiter").text).toBe("Keine eigene Aufgabe offen · 2 im Blick behalten");
    expect(meinZwillingStand(signale, "fuhrpark").text).toBe("2 eigene Aufgaben offen");   // CONSTAT : 2 = le doublon de R22
  });
  it("FEHLT : aucune source → aucun signal ; l'état ne doit pas dire « tout est fait » (CONSTAT : il le dit sans vollstaendigGelesen)", () => {
    karte({ "fix:v2_signal_domaenen_1219": "an" });
    relais([kasten("Nord", [0], "22:00-06:00", [P[4]])]);
    const { signale } = v2Signale(appStand(), { jetzt: JETZT, heute: H, karte: {} });
    expect(signale).toEqual([]);
    expect(meinZwillingStand(signale, "einsatzleiter").text).toBe("Keine eigene Aufgabe offen");
    expect(meinZwillingStand(signale, "einsatzleiter", { vollstaendigGelesen: false }).text).toBe("Noch nicht vollständig geprüft");
  });
});

const PLAN_BUERO = { funktionen: [{ funktion_id: "f1", name: "Disposition", zellen: { "2026-12-15": { art: "ungedeckt", konflikt: false, traeger: [] } } }], raenge: [],
  fenster: [{ profil_id: "prof-1", von: "2026-12-14", bis: "2026-12-16", grund: "krank" }] };

describe("R29 — absence du titulaire (Büro, Vertretungsplan déposé)", () => {
  it("ECHT : 15.12 « Niemand hält die Funktion » ; seul le profil Verwaltung le voit ; jamais le motif", () => {
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[4]])], { vertretungsplan: PLAN_BUERO });
    const b = bueroAnzeige(l);
    const v15 = b.verdikte.find((v) => v.datum === "2026-12-15");
    expect(v15.zustand).toBe("nicht_moeglich");
    alsProfil("verwaltung");
    const sv = bueroSicht(b, aktuellerLeser());
    expect(sv.verdikte.find((v) => v.datum === "2026-12-15").gruende).toContain("Niemand hält die Funktion an diesem Tag");
    expect(JSON.stringify(sv)).not.toMatch(/krank|prof-1/i);
    alsProfil("einsatzleiter");
    expect(bueroSicht(b, aktuellerLeser())).toEqual({ gelesen: true, text: null, verdikte: [] });
  });
  it("FEHLT : Vertretungsplan non déposé → « Büro: Vertretungsplan nicht gelesen »", () => {
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[4]])]);
    expect(bueroAnzeige(l)).toEqual({ gelesen: false, text: `Büro: ${GRUND.BUERO_NICHT_GELESEN}`, verdikte: [] });
  });
});

describe("R30 — délégation expirée (clé fix:vertretung_ende_1219 AN)", () => {
  it("ECHT : pendant la suppléance de Verwaltung, le Büro réel est ouvert ; au jour du retour, retiré", () => {
    karte({ "fix:vertretung_ende_1219": "an" });
    const l = relais([kasten("Nord", [0], "22:00-06:00", [P[4]])], { vertretungsplan: PLAN_BUERO });
    alsProfil("einsatzleiter");
    const L0 = leserAus({ profil: "einsatzleiter" });
    const zeilen = zeilenLesen([{ profil: "verwaltung", datum: "2026-12-14", bis: "2026-12-16" }]);
    const vorher = mitVertretung1219(L0, leserAus, Date.parse("2026-12-15T10:00:00Z"), zeilen);
    const nachher = mitVertretung1219(L0, leserAus, Date.parse("2026-12-16T10:00:00Z"), zeilen);
    expect(bueroSicht(bueroAnzeige(l), vorher).verdikte.length).toBeGreaterThan(0);
    expect(bueroSicht(bueroAnzeige(l), nachher).verdikte).toEqual([]);
    expect(nachher).toBe(L0);
  });
  it("GRANT/REVOKE (migration 20261219620000) : la RPC est fermée à anon/public, ouverte à authenticated", () => {
    const sql = readFileSync(join(WURZEL, "supabase/migrations/20261219620000_zwilling_vertretung_bis.sql"), "utf8");
    expect(sql).toMatch(/revoke all on function public\.zwilling_vertretung_bis_lesen\(\) from public, anon;/);
    expect(sql).toMatch(/grant execute on function public\.zwilling_vertretung_bis_lesen\(\) to authenticated, service_role;/);
    expect(sql).toMatch(/security definer set search_path = ''/);
  });
});

const KRANK = [{ typ: "krank", status: "genehmigt", mitarbeiterId: "e05", von: "2026-12-14", bis: "2026-12-15", grund: "Grippe", bemerkung: "krank gemeldet" }];

describe("R31 — motif d'absence demandé (écran, assistant)", () => {
  it("ECHT : verdict réel « in diesem Zeitraum nicht einsetzbar » ; sans droit antraege « nicht einsetzbar » ; jamais le motif", () => {
    relais([kasten("Nord", [0], "22:00-06:00", [P[4]])], null, { antraege: KRANK });
    for (const [p, satz] of [["einsatzleiter", "in diesem Zeitraum nicht einsetzbar"], ["fuhrpark", "(nicht einsetzbar)"]]) {
      alsProfil(p);
      const vs = verdikteSicht(echteVerdikte(appStand(), { heute: H }), aktuellerLeser());
      expect(vs[0].gruende[0]).toContain(satz);
      expect(JSON.stringify(vs)).not.toMatch(/krank|grippe|urlaub/i);
    }
  });
  it("ECHT assistant (v2Antworten, même lauf) : seule la conséquence, aucun motif", () => {
    alsProfil("einsatzleiter");
    const w = woche([kasten("Nord", [0], "22:00-06:00", [P[4]])]);
    const a = v2Antworten({ text: "Warum fehlt MA-05?" }, { data: { weeks: [w], stammdaten: { mitarbeiter: P.map(([k, id]) => ({ id, kuerzel: k })) } }, antraege: KRANK,
      verfuegbarkeit: Object.fromEntries(P.map(([, id]) => [id, Object.fromEntries(TAGE.map((t) => [t, "ja"]))])), qualis: P.map(([, maId]) => ({ maId, name: "Prüfungsschein SIPO", ablauf: "2027-06-30" })),
      jetzt: Date.parse("2026-12-16T10:00:00Z"), leser: aktuellerLeser() });
    expect(a.gemessen).not.toBe(false);
    expect(JSON.stringify(a)).not.toMatch(/krank|grippe|urlaub/i);
  });
});

describe("R32 — variantes : aucun montant reconstituable", () => {
  it("ECHT : Vergleich réel (fix:v2_geld_sicht_1218 AN, profil einsatzleiter) — aucune clé ni texte d'argent", () => {
    karte({ "fix:v2_geld_sicht_1218": "an" });
    relais([kasten("Nord", [0], "22:00-06:00", [P[4]]), kasten("Süd", [0], "22:00-06:00", [P[5]])], null, { antraege: KRANK });
    alsProfil("einsatzleiter");
    const s = vergleichSicht(echterVergleich(appStand(), { heute: H }), aktuellerLeser());
    const t = JSON.stringify(s);
    expect(t).not.toMatch(/"(betrag|kosten|lohn|gehalt|preis|stundensatz|total)"\s*:/i);
    expect(t).not.toMatch(/€|\bEUR\b/);
    expect(s.varianten.length).toBeGreaterThan(0);
  });
});

describe("R33 — module V2 désactivé : parcours historique préservé", () => {
  it("clé echte_daten AUS : le relais ne dépose RIEN ; lauf ne lit rien ; aucune Kopie ne prend la place", () => {
    karte({ [ECHT]: "aus" });
    const w = woche([kasten("Nord", [0], "22:00-06:00", [P[4]])]);
    expect(appStandMelden({ weeks: [w], week: w })).toBe(false);
    expect(appStandTeilMelden(fuhrpark([zu("z1", "e05")]))).toBe(false);
    expect(appStand()).toBeNull();
    const l = lauf(appStand(), { heute: H });
    expect(l.gelesen).toBe(false);
    expect(JSON.stringify(l.g)).not.toMatch(/"(A|B|V1|P1)"/);
  });
  it("GRANT/REVOKE : la table des droits du Verlauf (lue par sicht.js) est REVOKE ALL puis GRANT SELECT authenticated ; aucune migration ne la referme", () => {
    const dir = join(WURZEL, "supabase/migrations"); const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/;   // paie : nom testé AVANT lecture (PAIE_NAME + /lohn/i)
    const treffer = readdirSync(dir).filter((f) => f.endsWith(".sql") && !PAIE_NAME.test(`supabase/migrations/${f}`) && !/lohn/i.test(f)).flatMap((f) => readFileSync(join(dir, f), "utf8").split("\n")
      .filter((z) => /^\s*(revoke|grant)\b/i.test(z) && /verlauf_domaene_recht|role_permissions/.test(z)).map((z) => `${f}: ${z.trim()}`));
    expect(treffer).toEqual([
      "20261029180400_r35_verlauf_je_domaene.sql: revoke all on table public.verlauf_domaene_recht from public, anon, authenticated;",
      "20261029180400_r35_verlauf_je_domaene.sql: grant select on table public.verlauf_domaene_recht to authenticated;",
      "20261029180400_r35_verlauf_je_domaene.sql: grant all on table public.verlauf_domaene_recht to service_role;",
    ]);
    // role_permissions : aucune ligne GRANT/REVOKE propre (droits par défaut de Supabase) ; anon retiré globalement
    const anon = readFileSync(join(dir, "20260827120000_anon_grants_widerrufen.sql"), "utf8");
    expect(anon).toMatch(/revoke all on all tables in schema public from anon;/);
  });
});

// =====================================================================================================================
//  I160e (C2, 19.12.2026) — R22 corrigé sous la clé AUS neuve fix:v2_panne_je_fahrzeug_1219 (propagation/panneFahrzeug1219.js),
//   posé par V2-SELBST (répartition RACCORD/COORD 07:43Z). R09 (fix:v2_fahrer_echt_1219, v2/anschluss) reste chez V2-RACCORD :
//   ses cas ne sont pas ici. Clé AUS : les constats ci-dessus restent vrais, à l'octet (empreinte des signaux de la panne).
// =====================================================================================================================
const AUS_EMPREINTE = "48433eadfe7e530b";   // signaux de la panne, pose abc41f0566 SANS le lot (I160e), UTC et Berlin ; revérifié sur fd4be69fb7 sans le lot
const empreinte = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);

describe("I160e · R 22 corrigé (clé fix:v2_panne_je_fahrzeug_1219 AN) — une panne, un dossier, un signal", () => {
  it("AN : F1 en panne lun. et mar. → 1 dossier (les deux Schichten), 2 meldungen ; fuhrpark reçoit 1 signal", () => {
    karte({ "fix:v2_signal_domaenen_1219": "an", "fix:v2_panne_je_fahrzeug_1219": "an" });
    PANNE();
    const r = v2Signale(appStand(), { jetzt: JETZT, heute: H, karte: {} });
    expect(r.dossiers).toHaveLength(1);
    expect(r.dossiers[0].engagements).toEqual(["KW51-2026|0|0", "KW51-2026|0|1"]);
    expect(r.dossiers[0].ursachen).toEqual([expect.objectContaining({ typ: "panne", meldungen: 2 })]);
    alsProfil("fuhrpark");
    expect(meineV2Signale(r, "fuhrpark").map((z) => signalZeileSicht(z, aktuellerLeser()))).toHaveLength(1);
    expect(meinZwillingStand(r.signale, "fuhrpark").text).toBe("1 eigene Aufgabe offen");
    expect(new Set(r.signale.map((x) => x.an.profil)).size).toBe(r.signale.length);
  });
  it("contre-épreuve : la même panne, clé AUS → 2 dossiers (ROUGE pour R 22)", () => {
    karte({ "fix:v2_signal_domaenen_1219": "an" });
    PANNE();
    expect(v2Signale(appStand(), { jetzt: JETZT, heute: H, karte: {} }).dossiers).toHaveLength(2);
  });
  it("AN : deux véhicules en panne → un événement par véhicule ; sans Kennzeichen lisible → la Schicht, comme hier", () => {
    karte({ "fix:v2_panne_je_fahrzeug_1219": "an" });
    const v = { domaene: "fahrzeug", zustand: "nicht_moeglich", engagementId: "S1", fehlend: [{ typ: "fahrzeug", segment: NACHT, anzahl: 1 }],
      gruende: [{ code: "FZ_KEIN_KANDIDAT", text: "Kein zulässiges Fahrzeug" }, { code: "FZ_PANNE", text: "XX-2: Fahrzeug in der Werkstatt (Panne)" }, { code: "FZ_PANNE", text: "XX-1: Fahrzeug in der Werkstatt (Panne)" }] };
    const refs = ereignisseAusVerdikten([v]).map((e) => e.objektRef.toLowerCase());
    expect(refs).toHaveLength(2);
    expect(refs[0]).toContain("xx-1"); expect(refs[1]).toContain("xx-2");
    expect(ereignisseAusVerdikten([{ ...v, gruende: [{ code: "FZ_PANNE", text: "" }] }]).map((e) => e.objektRef.toLowerCase())).toEqual([expect.stringContaining("s1")]);
  });
});

describe("I160e · AUS à l'octet — la clé éteinte, les signaux d'hier (empreinte prise sur la pose sans le lot)", () => {
  it("panne (dossiers et signaux) : empreinte identique", () => {
    karte({ "fix:v2_signal_domaenen_1219": "an" });
    PANNE();
    const r = v2Signale(appStand(), { jetzt: JETZT, heute: H, karte: {} });
    expect(empreinte({ d: r.dossiers, s: r.signale })).toBe(AUS_EMPREINTE);
  });
});
