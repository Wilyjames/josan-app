// ============================================================
//  ZWILLING · SIMULATIONSBERICHT (M9, 01.12 ; netz-simulationsbericht) — `rejoue(…).bericht` et
//  `simuliereEinstellung(…).bericht` : les cloches par jour de Berlin × destinataire-RÔLE, banc PUR.
//   ① réel : comptes jour × rôle justes (recalculés depuis les gestes), plafond par destinataire et par jour (3) ;
//   ② GF : la GF entière = UNE cloche par geste (gf_anzahl 2 : gelaeutet 5, rapport 4) ;
//   ③ test vs réel : en test la carte « würde läuten » (niveau ≥ 2), mêmes nombres ; niveau 1 : 0 ; décision écrite
//      absente (echtbetrieb_freigabe false) : test ;
//   ④ simuliereEinstellung : en vigueur et proposé côte à côte, différence par jour et par rôle ;
//   ⑤ aucun uuid dans le rapport (un uuid égaré devient « ? »), jetons pt_… gardés ;
//   ⑥ summe / aktionen IDENTIQUES au jumeau d'avant (empreintes épinglées avec le module de 0ad87e2222).
//  DONNÉES INVENTÉES.
// ============================================================
import { createHash } from "node:crypto";
import { describe, it, expect } from "vitest";
import { rejoue, simuliereEinstellung, STANDARD, berlinTag } from "../reglerSimulation.js";

const STICHTAG = "2026-11-30";
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const basis = (extra = {}) => ({ format: 1, stichtag: STICHTAG, von: "2026-11-02", tage: 28, einstellungen: { version: 1, werte: { ...STANDARD, testmodus: false } }, stufen: [],
  ablaeufe: [{ id: "arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", frist_werktage: 0 }, { nr: 2, funktion_id: "verwaltung", frist_werktage: 1 }] }],
  schutz: { "ablauf:arbeitsunfall": null, "schritt:arbeitsunfall#1": null, "schritt:arbeitsunfall#2": null }, feiertage: [],
  funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }, { id: "verwaltung", ohne_traeger: [], ohne_vertretung: [] }], gf_anzahl: 2, vorschlaege: [], vorgaenge: [], aktionen: [], dossiers: [], ...extra });
const ue = (n, funktion = "verwaltung") => Array.from({ length: n }, (_, i) => ({ id: uid(300 + i), ablauf_id: "arbeitsunfall", nr: 2, anlass: `u${i}`, signal: null, herkunft: "dossier", funktion_id: funktion, traeger_da: true, frist: "2026-11-09", eroeffnet_am: "2026-11-05T08:00:00Z", stand: "offen", geschlossen_am: null, durch_motor: false, grund: null, vorschlag_id: null }));
const E = (w = {}, st = []) => ({ werte: { ...STANDARD, testmodus: false, ...w }, stufen: st });
const S = [{ art: "ablauf", element: "arbeitsunfall", aktion: "erinnern", stufe: 3 }];
const O = { stichtag: STICHTAG };
const h = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);
const mitGlocken = (b) => Object.fromEntries(b.glockenProTag.filter((t) => t.summe).map((t) => [t.tag, t.pro_empfaenger]));
/** le compte indépendant : depuis les gestes rendus (réel : ausgefuehrt, jour d'exécution ; test : simuliert de niveau ≥ 2, jour de création) */
function nachGesten(aktionen, test) {
  const m = {};
  for (const a of aktionen) {
    const ja = test ? a.zustand === "simuliert" && a.stufe >= 2 && a.empfaenger > 0 : a.zustand === "ausgefuehrt" && a.empfaenger > 0;
    if (!ja || !a.rolle) continue;
    const tag = berlinTag(Date.parse(test ? a.erstellt_am : a.erledigt_am));
    m[tag] = m[tag] || {}; m[tag][a.rolle] = (m[tag][a.rolle] || 0) + 1;
  }
  return m;
}
const ohneReihenfolge = (m) => Object.fromEntries(Object.entries(m).map(([t, x]) => [t, { ...x }]));

const ERWARTET = {   // 4 étapes en retard (verwaltung), erinnern 3 : le plafond 3 par rôle et par jour étale chaque palier sur deux jours
  "2026-11-09": { "traeger:verwaltung": 3 },
  "2026-11-10": { "traeger:verwaltung": 1, "vertretung:verwaltung": 3 },
  "2026-11-11": { "vertretung:verwaltung": 1, "traeger:einsatzleitung": 3 },
  "2026-11-12": { "traeger:einsatzleitung": 1 },
  "2026-11-13": { gf: 3 },
  "2026-11-14": { gf: 1 },
};

describe("ZWILLING · Simulationsbericht — jours × rôles", () => {
  it("① réel : comptes jour × rôle, plafond par destinataire et par jour, tous les jours de la fenêtre", () => {
    const r = rejoue(basis({ vorgaenge: ue(4) }), E({ max_glocken_pro_lauf: 25 }, S), O);
    const b = r.bericht;
    expect(b).toMatchObject({ modus: "echt", zaehlt: "gelaeutet", einheit: "glocke_je_rolle", limit: 3, von: "2026-11-02", bis: STICHTAG, gesamt: 16 });
    expect(b.glockenProTag.map((t) => t.tag)).toHaveLength(29);   // 02.11 … 30.11, chaque jour calendaire
    expect(b.glockenProTag.find((t) => t.tag === "2026-11-07").werktag).toBe(false);   // samedi
    expect(b.glockenProTag.find((t) => t.tag === "2026-11-09").werktag).toBe(true);
    expect(ohneReihenfolge(mitGlocken(b))).toEqual(ERWARTET);
    expect(ohneReihenfolge(mitGlocken(b))).toEqual(nachGesten(r.aktionen, false));
    expect(b.empfaenger).toEqual([
      { rolle: "traeger:verwaltung", art: "traeger", funktion: "verwaltung", summe: 4, max_pro_tag: 3, tage_am_limit: 1 },
      { rolle: "vertretung:verwaltung", art: "vertretung", funktion: "verwaltung", summe: 4, max_pro_tag: 3, tage_am_limit: 1 },
      { rolle: "traeger:einsatzleitung", art: "leitung", funktion: "einsatzleitung", summe: 4, max_pro_tag: 3, tage_am_limit: 1 },
      { rolle: "gf", art: "gf", funktion: null, summe: 4, max_pro_tag: 3, tage_am_limit: 1 }]);
    for (const t of b.glockenProTag) expect(t.summe).toBe(Object.values(t.pro_empfaenger).reduce((s, n) => s + n, 0));
    expect(Math.max(...b.glockenProTag.flatMap((t) => Object.values(t.pro_empfaenger)))).toBeLessThanOrEqual(b.limit);
    // plafond 1 : chaque rôle une cloche par jour au plus, les 16 cloches s'étalent
    const eins = rejoue(basis({ vorgaenge: ue(4) }), E({ max_glocken_pro_lauf: 25, max_glocken_pro_empfaenger_tag: 1 }, S), O).bericht;
    expect(Math.max(...eins.glockenProTag.flatMap((t) => Object.values(t.pro_empfaenger)))).toBe(1);
    expect(eins.limit).toBe(1);
  });

  it("② GF : la GF entière = une cloche par geste (gf_anzahl 2) ; rôle « gf », sans fonction", () => {
    const r = rejoue(basis({ vorgaenge: ue(1) }), E({}, S), O);
    expect(r.summe.gelaeutet).toBe(5);   // destinataires : la GF compte 2
    expect(r.bericht.gesamt).toBe(4);   // le rapport : une cloche par rôle
    expect(r.bericht.empfaenger.find((e) => e.rolle === "gf")).toEqual({ rolle: "gf", art: "gf", funktion: null, summe: 1, max_pro_tag: 1, tage_am_limit: 0 });
    expect(ohneReihenfolge(mitGlocken(r.bericht))).toEqual(nachGesten(r.aktionen, false));
  });

  it("③ test vs réel : « würde läuten » en test (mêmes nombres) ; niveau 1 : rien ; décision écrite absente : test", () => {
    const t = rejoue(basis({ vorgaenge: ue(4) }), E({ testmodus: true, max_glocken_pro_lauf: 25 }, S), O);
    expect(t.bericht).toMatchObject({ modus: "test", zaehlt: "wuerde_laeuten", gesamt: 16 });
    expect(t.summe).toMatchObject({ gelaeutet: 0, wuerde_laeuten: 20 });   // destinataires (GF 2) ; le rapport compte les rôles
    expect(ohneReihenfolge(mitGlocken(t.bericht))).toEqual(ERWARTET);
    expect(ohneReihenfolge(mitGlocken(t.bericht))).toEqual(nachGesten(t.aktionen, true));
    const eins = rejoue(basis({ vorgaenge: ue(4) }), E({ testmodus: true }), O);   // niveau 1 : « würde vorgeschlagen », aucune cloche
    expect(eins.bericht).toMatchObject({ modus: "test", gesamt: 0, empfaenger: [] });
    expect(eins.summe.wuerde_vorgeschlagen).toBeGreaterThan(0);
    const f = rejoue(basis({ vorgaenge: ue(4), schalter: { echtbetrieb_freigabe: false } }), E({ max_glocken_pro_lauf: 25 }, S), O);
    expect(f.bericht.modus).toBe("test");
    expect(ohneReihenfolge(mitGlocken(f.bericht))).toEqual(ERWARTET);
  });

  it("④ simuliereEinstellung : en vigueur (niveau 1 : 0) et proposé (erinnern 3) côte à côte", () => {
    const s = simuliereEinstellung(basis({ vorgaenge: ue(4) }), E(), E({ max_glocken_pro_lauf: 25 }, S), O);
    const b = s.bericht;
    expect(b).toMatchObject({ von: "2026-11-02", bis: STICHTAG, einheit: "glocke_je_rolle", alt: { modus: "echt", gesamt: 0 }, neu: { modus: "echt", gesamt: 16 },
      gesamt: { alt: 0, neu: 16, diff: 16 } });
    expect(b.glockenProTag).toHaveLength(29);
    expect(b.glockenProTag.find((t) => t.tag === "2026-11-10")).toEqual({ tag: "2026-11-10", werktag: true, alt: {},
      neu: { "traeger:verwaltung": 1, "vertretung:verwaltung": 3 }, summe: { alt: 0, neu: 4, diff: 4 } });
    expect(b.empfaenger.map((e) => [e.rolle, e.alt, e.neu, e.diff])).toEqual([["traeger:verwaltung", 0, 4, 4], ["vertretung:verwaltung", 0, 4, 4],
      ["traeger:einsatzleitung", 0, 4, 4], ["gf", 0, 4, 4]]);
    const umgekehrt = simuliereEinstellung(basis({ vorgaenge: ue(4) }), E({ max_glocken_pro_lauf: 25 }, S), E(), O).bericht;
    expect(umgekehrt.gesamt).toEqual({ alt: 16, neu: 0, diff: -16 });
  });

  it("⑤ aucun uuid ; un uuid égaré devient « ? » ; jeton pt_… gardé", () => {
    for (const r of [rejoue(basis({ vorgaenge: ue(4) }), E({ max_glocken_pro_lauf: 25 }, S), O),
      rejoue(basis({ vorgaenge: ue(4) }), E({ testmodus: true, max_glocken_pro_lauf: 25 }, S), O)]) expect(JSON.stringify(r.bericht)).not.toMatch(UUID);
    expect(JSON.stringify(simuliereEinstellung(basis({ vorgaenge: ue(4) }), E(), E({}, S), O).bericht)).not.toMatch(UUID);
    const pt = "pt_0123456789ab";
    const v = basis({ vorgaenge: ue(2, pt), ablaeufe: [{ id: "arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", frist_werktage: 0 }, { nr: 2, funktion_id: pt, frist_werktage: 1 }] }],
      funktionen: [{ id: uid(7), ohne_traeger: [], ohne_vertretung: [] }, { id: pt, ohne_traeger: [], ohne_vertretung: [] }] });
    const b = rejoue(v, E({ leitung_funktion: uid(7) }, S), O).bericht;
    const s = JSON.stringify(b);
    expect(s).not.toMatch(UUID);
    expect(b.empfaenger.map((e) => [e.rolle, e.art, e.funktion])).toEqual([[`traeger:${pt}`, "traeger", pt], [`vertretung:${pt}`, "vertretung", pt],
      ["traeger:?", "leitung", "?"], ["gf", "gf", null]]);
  });

  it("⑥ summe / aktionen identiques au jumeau d'avant (empreintes du module de 0ad87e2222)", () => {
    const fall = (r) => h({ summe: r.summe, aktionen: r.aktionen });
    expect(fall(rejoue(basis({ vorgaenge: ue(4) }), E({ max_glocken_pro_lauf: 25 }, S), O))).toBe("24cf783463c359ef");
    expect(fall(rejoue(basis({ vorgaenge: ue(4) }), E({ testmodus: true, max_glocken_pro_lauf: 25 }, S), O))).toBe("2a5e010d6448c216");
    expect(fall(rejoue(basis({ vorgaenge: ue(1) }), E({}, S), O))).toBe("20f107b20d55955c");
    expect(fall(rejoue(basis({ vorgaenge: ue(4), schalter: { echtbetrieb_freigabe: false } }), E({ max_glocken_pro_lauf: 25 }, S), O))).toBe("2a5e010d6448c216");
    const { bericht, ...rest } = simuliereEinstellung(basis({ vorgaenge: ue(4) }), E(), E({ max_glocken_pro_lauf: 25 }, S), O);
    expect(bericht).toBeTruthy();
    expect(h(rest)).toBe("38531d90b5459d49");
  });
});
