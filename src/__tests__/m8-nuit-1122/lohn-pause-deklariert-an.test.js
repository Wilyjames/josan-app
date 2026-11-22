// ============================================================
//  22.11.2026 · M8 nuit, LOT PAIE n°1012 (OUI CODER de M3, décision j3ot) — zeit:lohn_pause_deklariert_1122.
//  La paie appelée PAR LE CALCUL, par la même porte que le cmp de M6 (modules/lohn/lnAbgleichVergleich.js →
//  berechneLohnMonat), state:ist au format de la Zeiterfassung (clé eKey, { von, bis, st, pause }).
//  Minutes payées = stundenNeu × 60 ; pause retenue = brut − minutes payées.
//   ① AUS (absente, aus, ein, AN, true, "") = la paie d'aujourd'hui, À L'OCTET (empreinte md5 relevée sur 6fbf1afa6a) ;
//   ② AN, en DÉCEMBRE (borne du 01.12.2026, décision M3 dsqm) : Ist ok 21:00–09:45 pause 45 → 45 retenues
//      (12 h 00 payées) ; plancher légal : 15 sur 8 h → 30, 20 sur 12 h 45 → 45 ; 75 sur 12 h 45 → 75 ; = règle → inchangé ;
//   ③ témoins AN = AUS (décembre) : Ist « offen » / « abweichung », sans pause, pause illisible, Helfer, plan seul
//      (sans Ist) ; mois clos (octobre, Ist ok pause 45) ;
//   ⑤ NOVEMBRE (clos) : les mêmes cas 45 / 15 / 20 / 75 → AN = AUS, la règle ; le 30.11 aussi.
//   ④ allumage : les deux clés (paie + LNW) ensemble = la clé paie seule ; la clé LNW seule = AUS.
//  DONNÉES INVENTÉES. Aucun montant dans les messages (heures et minutes seulement).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { lnAbgleichVergleich } from "../../modules/lohn/lnAbgleichVergleich.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { pauseMinFor } from "../../lib/lohn.js";
import { eKey } from "../../modules/zeitbefund/adapter.js";

const SCHALTER = "zeit:lohn_pause_deklariert_1122";
const LNW_SCHALTER = "zeit:lnw_pause_deklariert_1122";
const MA = { id: "erf-ma-pause", name: "Erfunden Pause", vertrag: "vollzeit_168" };
const NOV = { tag: "ERF-2026-11-02", monday: Date.UTC(2026, 10, 2), monat: "2026-11", datum: "2026-11-02" };
const DEZ = { tag: "ERF-2026-12-07", monday: Date.UTC(2026, 11, 7), monat: "2026-12", datum: "2026-12-07" };
const NOV30 = { tag: "ERF-2026-11-30", monday: Date.UTC(2026, 10, 30), monat: "2026-11", datum: "2026-11-30" };
const OKT = { tag: "ERF-2026-10-19", monday: Date.UTC(2026, 9, 19), monat: "2026-10", datum: "2026-10-19" };
const NACHT = { plan: "21:00-09:45", von: "21:00", bis: "09:45", brutto: 765 };
const TAG8 = { plan: "07:00-15:00", von: "07:00", bis: "15:00", brutto: 480 };

function welt({ istRec, woche = NOV, schicht = NACHT, funktion = "100 SI", abschluss = false }) {
  const zelle = { funktion, gemeldet: MA.name, abgerechnet: "", auto: "", maId: MA.id };
  const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
  const b = { titles: Array(7).fill("ERF Musterbaustelle"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "", status: "" })), pers: [] };
  b.days[0] = { uhrzeit: schicht.plan, status: "Erfolgreich" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? { ...zelle } : { ...leer })) }];
  const K = {
    "plan:index": [woche.tag],
    ["plan:week:" + woche.tag]: { tag: woche.tag, monday: new Date(woche.monday).toISOString(), blocks: [b] },
    "app:stammdaten": { mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } },   // salaire horaire inventé
    "state:lohnkonfig": { nurBestaetigt: false },
    "state:buero": [],
  };
  if (abschluss) K["state:monatsabschluss"] = { "2026-10": { monat: "2026-10", status: "abgeschlossen", am: "2026-11-05T10:00:00Z" } };
  if (istRec !== undefined) K["state:ist"] = { [eKey(woche.tag, 0, 0, 0)]: istRec };
  return K;
}
function rechne(opts, karte = {}) {
  schalterLeserSetzen(() => ({ ...karte }));
  const woche = opts.woche || NOV;
  return lnAbgleichVergleich({ keys: welt(opts), monate: [woche.monat] });
}
function bezahlt(opts, karte = {}) {
  const woche = opts.woche || NOV;
  const r = rechne(opts, karte).zeilen.find((z) => z.monat === woche.monat && z.bereich === "baustelle" && z.name === MA.name);
  expect(r, "la ligne du MA inventé existe").toBeTruthy();
  return Math.round(r.stundenNeu * 60);
}
const AN = { [SCHALTER]: "an" };
const ist = (schicht, extra = {}) => ({ von: schicht.von, bis: schicht.bis, st: "ok", ...extra });
const hm = (m) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
const md5 = (s) => createHash("md5").update(s).digest("hex");

// M3 dsqm : la pause déclarée n'entre qu'à partir du 01.12.2026 — les cas AN se jouent en décembre (une option `woche` l'emporte)
const bezahltD = (o, k) => bezahlt({ woche: DEZ, ...o }, k);
const rechneD = (o, k) => rechne({ woche: DEZ, ...o }, k);
afterEach(() => schalterLeserSetzen(null));

// les cas de l'empreinte AUS : nuit et jour, Ist ok avec et sans pause, non ok, illisible, Helfer, plan seul, octobre clos
const FAELLE = [
  { istRec: ist(NACHT, { pause: 45 }) },
  { istRec: ist(NACHT, { pause: 75 }) },
  { istRec: ist(NACHT, { pause: 20 }) },
  { istRec: ist(TAG8, { pause: 15 }), schicht: TAG8 },
  { istRec: ist(NACHT) },
  { istRec: { ...ist(NACHT, { pause: 45 }), st: "offen" } },
  { istRec: ist(NACHT, { pause: "x" }) },
  { istRec: ist(NACHT, { pause: 45 }), funktion: "200 HELFER" },
  { istRec: undefined },
  { istRec: ist(NACHT, { pause: 45 }), woche: OKT, abschluss: true },
];
const empreinte = (karte) => md5(FAELLE.map((f) => JSON.stringify(rechne(f, karte))).join("\n"));
// relevée sur 6fbf1afa6a (la prod, sans ce lot), carte vide
const EMPREINTE_AUS = "2f3aa92e35def313dd0186c45c2c72e1";

describe("n°1012 · ① AUS = la paie d'aujourd'hui, à l'octet", () => {
  it("carte vide : l'empreinte des 10 cas est celle de 6fbf1afa6a", () => {
    expect(empreinte({})).toBe(EMPREINTE_AUS);
  });
  it("clé absente / aus / ein / AN / true / \"\" : même empreinte", () => {
    for (const v of [undefined, "aus", "ein", "AN", true, ""]) {
      const karte = v === undefined ? { [LNW_SCHALTER]: "an" } : { [SCHALTER]: v };   // absente : seule la clé LNW posée
      expect(empreinte(karte), String(v)).toBe(EMPREINTE_AUS);
    }
  });
  it("AUS : 21:00–09:45 pause déclarée 45 → 60 retenues (la règle), comme aujourd'hui", () => {
    const m = bezahlt({ istRec: ist(NACHT, { pause: 45 }) });
    expect(NACHT.brutto - m).toBe(60);
    expect(hm(m)).toBe("11h45");
  });
});

describe("n°1012 · ② AN (décembre) : la pause déclarée de l'Ist « ok », jamais sous le plancher légal", () => {
  it("21:00–09:45 pause déclarée 45 → 45 retenues, 12h00 payées (le test ① du banc M3 sous AN)", () => {
    const m = bezahltD({ istRec: ist(NACHT, { pause: 45 }) }, AN);
    expect(NACHT.brutto - m, `minutes payées ${m}`).toBe(45);
    expect(hm(m)).toBe("12h00");
    expect(pauseMinFor(NACHT.brutto, NOV.datum)).toBe(60);   // la règle, elle, dit toujours 60
  });
  it("plancher : 15 déclarées sur 8 h → 30 ; 20 sur 12 h 45 → 45", () => {
    expect(TAG8.brutto - bezahltD({ istRec: ist(TAG8, { pause: 15 }), schicht: TAG8 }, AN)).toBe(30);
    expect(NACHT.brutto - bezahltD({ istRec: ist(NACHT, { pause: 20 }) }, AN)).toBe(45);
  });
  it("au-dessus de la règle : 75 sur 12 h 45 → 75 (11h30 payées)", () => {
    const m = bezahltD({ istRec: ist(NACHT, { pause: 75 }) }, AN);
    expect(NACHT.brutto - m).toBe(75); expect(hm(m)).toBe("11h30");
  });
  it("pause déclarée = règle (60 sur 12 h 45, 30 sur 8 h) → inchangé", () => {
    for (const [s, p] of [[NACHT, 60], [TAG8, 30]]) {
      const o = { istRec: ist(s, { pause: p }), schicht: s };
      expect(bezahltD(o, AN), `${s.plan} pause ${p}`).toBe(bezahltD(o));
      expect(s.brutto - bezahltD(o, AN)).toBe(p);
    }
  });
  it("« 45 » écrit en texte se lit comme 45 (même lecture que le LNW)", () => {
    expect(NACHT.brutto - bezahltD({ istRec: ist(NACHT, { pause: "45" }) }, AN)).toBe(45);
  });
});

describe("n°1012 · ③ témoins (décembre) : AN = AUS", () => {
  const gleich = (o, wie) => expect(JSON.stringify(rechneD(o, AN)), wie).toBe(JSON.stringify(rechneD(o, {})));
  it("Ist « offen » et « abweichung » à pause déclarée 45", () => {
    gleich({ istRec: { ...ist(NACHT, { pause: 45 }), st: "offen" } }, "offen");
    gleich({ istRec: { ...ist(NACHT, { pause: 45 }), st: "abweichung" } }, "abweichung");
  });
  it("Ist ok sans pause déclarée (absente, null)", () => {
    gleich({ istRec: ist(NACHT) }, "absente");
    gleich({ istRec: ist(NACHT, { pause: null }) }, "null");
  });
  it("pause illisible : « x », « 45min », 45,5, −5, \"\", plus longue que la Schicht", () => {
    for (const p of ["x", "45min", 45.5, -5, "", 800]) gleich({ istRec: ist(NACHT, { pause: p }) }, String(p));
  });
  it("Helfer / Arbeiter (200, 225) : la règle", () => {
    gleich({ istRec: ist(NACHT, { pause: 45 }), funktion: "200 HELFER" }, "200");
    gleich({ istRec: ist(NACHT, { pause: 45 }), funktion: "225 ARB W" }, "225");
  });
  it("plan seul (aucun Ist) : le plan", () => {
    gleich({ istRec: undefined }, "plan seul");
  });
  it("mois clos (octobre) : Ist ok pause 45 → la règle (60), AN = AUS", () => {
    const o = { istRec: ist(NACHT, { pause: 45 }), woche: OKT, abschluss: true };
    gleich(o, "octobre clos");
    expect(NACHT.brutto - bezahltD(o, AN)).toBe(60);
    gleich({ ...o, abschluss: false }, "octobre (avant le premier jour du lot)");
  });
});

describe("n°1012 · ④ allumage : les deux clés ensemble", () => {
  it("paie + LNW = paie seule ; LNW seule = AUS (la clé LNW ne touche pas la paie)", () => {
    const o = { istRec: ist(NACHT, { pause: 45 }) };
    expect(JSON.stringify(rechneD(o, { ...AN, [LNW_SCHALTER]: "an" }))).toBe(JSON.stringify(rechneD(o, AN)));
    expect(JSON.stringify(rechneD(o, { [LNW_SCHALTER]: "an" }))).toBe(JSON.stringify(rechneD(o, {})));
  });
});

describe("n°1012 · ⑤ M3 dsqm : NOVEMBRE est clos → AN = AUS, la règle", () => {
  it("novembre (semaine du 02.11) : 45 / 15 / 20 / 75 déclarées → la ligne entière AN = AUS, pause retenue = la règle", () => {
    for (const [s, p] of [[NACHT, 45], [TAG8, 15], [NACHT, 20], [NACHT, 75]]) {
      const o = { istRec: ist(s, { pause: p }), schicht: s, woche: NOV };
      expect(JSON.stringify(rechne(o, AN)), `${s.plan} pause ${p}`).toBe(JSON.stringify(rechne(o, {})));
      expect(s.brutto - bezahlt(o, AN)).toBe(pauseMinFor(s.brutto, NOV.datum));
    }
  });
  it("le dernier jour de novembre (30.11) : 45 déclarées → 60 (la règle) ; le 07.12 : 45", () => {
    expect(NACHT.brutto - bezahlt({ istRec: ist(NACHT, { pause: 45 }), woche: NOV30 }, AN)).toBe(60);
    expect(NACHT.brutto - bezahlt({ istRec: ist(NACHT, { pause: 45 }), woche: DEZ }, AN)).toBe(45);
  });
});
