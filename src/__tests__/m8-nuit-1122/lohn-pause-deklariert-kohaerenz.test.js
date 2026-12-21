// ============================================================
//  22.11.2026 · M8 nuit, LOT PAIE n°1012 — COHÉRENCE PAIE / LNW.
//  La paie (lib/lohnPauseDeklariert.js#lohnPauseEntscheid, clé zeit:lohn_pause_deklariert_1122) et le LNW
//  (lib/lnwPauseDeklariert.js#lnwPauseEntscheid, clé zeit:lnw_pause_deklariert_1122, lot frère n°723) décident la
//  MÊME pause pour les mêmes lignes : même plancher légal, même lecture de l'Ist « ok » et de sa pause.
//   ① le plancher : minute par minute de 0 à 24 h, les deux fonctions disent la même chose ;
//   ② la matrice : statut × pause déclarée × brut × règle × jour (borne du 01.12.2026) → même pause, même source, même écart ;
//   ③ par le calcul : la pause que la paie retient (berechneLohnMonat, clé AN) = celle que le LNW décide pour la
//      même Schicht, avec la règle de la paie en entrée ;
//   ④ la seule différence voulue : Helfer / Arbeiter → la paie garde sa règle (le LNW n'a pas de ligne pour eux).
//  Aucun montant (minutes seulement). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { lohnPauseEntscheid, lohnMindestPause, LOHN_PAUSE_DEKLARIERT_AB, lohnPauseAbGilt } from "../../lib/lohnPauseDeklariert.js";
import { lnwPauseEntscheid, arbzgMindestPause, LNW_PAUSE_DEKLARIERT_AB, lnwPauseAbGilt } from "../../lib/lnwPauseDeklariert.js";
import { lnAbgleichVergleich } from "../../modules/lohn/lnAbgleichVergleich.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { pauseMinFor } from "../../lib/lohn.js";
import { eKey } from "../../modules/zeitbefund/adapter.js";

const STATUS = [["ok", "st"], ["offen", "st"], ["abweichung", "st"], ["ok", "abgleich"], [null, null]];
const PAUSEN = [undefined, null, 0, 15, 20, 29, 30, 44, 45, 46, 60, 75, 120, "45", " 30 ", "", "x", "45min", 45.5, -5, 765, 2000];
const BRUTTO = [0, 240, 300, 360, 361, 480, 540, 541, 600, 601, 765, 840, null, "x"];
const REGEL = [null, 0, 30, 45, 60];
const DATEN = [null, "", "x", "2026-10-15", "2026-11-30", "2026-12-01", "2026-12-15", "2027-01-04", new Date(2026, 11, 7)];   // M3 dsqm : la borne du 01.12.2026

function istRec(st, feld, pause) {
  if (st == null) return null;
  const r = { von: "21:00", bis: "09:45", [feld]: st };
  if (pause !== undefined) r.pause = pause;
  return r;
}
const kern = (p) => (p == null ? null : { pauseMin: p.pauseMin, quelle: p.quelle, regel: p.regel, erklaert: p.erklaert, abweichung: p.abweichung });

afterEach(() => schalterLeserSetzen(null));

describe("n°1012 · cohérence paie / LNW de la pause déclarée", () => {
  it("① le plancher légal : mêmes minutes de 0 à 1440 (et 30 / 45 aux seuils 361 / 541)", () => {
    for (let b = -5; b <= 1440; b++) expect(lohnMindestPause(b), `brut ${b}`).toBe(arbzgMindestPause(b));
    expect([360, 361, 540, 541].map(lohnMindestPause)).toEqual([0, 30, 30, 45]);
  });

  it("② la matrice : même pause, même source, même écart (hors Helfer)", () => {
    let n = 0, erklaert = 0, mindest = 0;
    for (const [st, feld] of STATUS) for (const p of PAUSEN) for (const b of BRUTTO) for (const regel of REGEL) for (const datum of DATEN) {
      const rec = istRec(st, feld, p);
      const lohn = lohnPauseEntscheid({ istRec: rec, brutto: b, regelMin: regel, funktion: "100 SI", datum });
      const lnw = lnwPauseEntscheid({ istRec: rec, brutto: b, regelMin: regel, datum });
      expect(kern(lohn), `st ${st}/${feld} · pause ${JSON.stringify(p)} · brut ${b} · règle ${regel} · jour ${String(datum)}`).toEqual(kern(lnw));
      n++; if (lohn && lohn.quelle === "erklaert") erklaert++; if (lohn && lohn.quelle === "mindest") mindest++;
    }
    expect(n).toBe(STATUS.length * PAUSEN.length * BRUTTO.length * REGEL.length * DATEN.length);
    expect(erklaert).toBeGreaterThan(50); expect(mindest).toBeGreaterThan(20);   // la matrice traverse bien les trois sources
  });

  it("③ par le calcul : la pause retenue par la paie (clé AN) = la décision du LNW pour la même Schicht", () => {
    const MA = { id: "erf-ma-koh", name: "Erfunden Kohaerenz", vertrag: "vollzeit_168" };
    const TAG = "ERF-2026-12-07", DATUM = "2026-12-07";   // décembre : à partir de la borne
    const lauf = (plan, rec) => {
      const zelle = { funktion: "100 SI", gemeldet: MA.name, abgerechnet: "", auto: "", maId: MA.id };
      const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
      const b = { titles: Array(7).fill("ERF Musterbaustelle"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "", status: "" })), pers: [] };
      b.days[0] = { uhrzeit: plan, status: "Erfolgreich" };
      b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? { ...zelle } : { ...leer })) }];
      const K = { "plan:index": [TAG], ["plan:week:" + TAG]: { tag: TAG, monday: new Date(Date.UTC(2026, 11, 7)).toISOString(), blocks: [b] },
        "app:stammdaten": { mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } }, "state:lohnkonfig": { nurBestaetigt: false }, "state:buero": [],
        "state:ist": { [eKey(TAG, 0, 0, 0)]: rec } };
      schalterLeserSetzen(() => ({ "zeit:lohn_pause_deklariert_1122": "an", "zeit:lnw_pause_deklariert_1122": "an" }));
      const z = lnAbgleichVergleich({ keys: K, monate: ["2026-12"] }).zeilen.find((x) => x.name === MA.name && x.bereich === "baustelle");
      return Math.round(z.stundenNeu * 60);
    };
    const SCHICHTEN = [["21:00", "09:45", 765], ["07:00", "15:00", 480], ["06:00", "16:00", 600], ["07:00", "16:30", 570], ["22:00", "06:00", 480]];
    let geprueft = 0;
    for (const [von, bis, brutto] of SCHICHTEN) for (const p of [undefined, 0, 15, 20, 30, 45, 60, 75, "x"]) for (const st of ["ok", "offen"]) {
      const rec = { von, bis, st, ...(p === undefined ? {} : { pause: p }) };
      const retenue = brutto - lauf(`${von}-${bis}`, rec);
      const lnw = lnwPauseEntscheid({ istRec: rec, brutto, regelMin: pauseMinFor(brutto, DATUM), datum: DATUM });
      if (st === "ok") expect(retenue, `${von}–${bis} ${st} pause ${JSON.stringify(p)}`).toBe(lnw.pauseMin);
      else expect(retenue, `${von}–${bis} offen : le plan, sa règle`).toBe(pauseMinFor(brutto, DATUM));
      geprueft++;
    }
    expect(geprueft).toBe(90);
  }, 600000);

  it("la borne : les deux disent 01.12.2026 et jugent les jours de la même façon", () => {
    expect(LOHN_PAUSE_DEKLARIERT_AB).toBe("2026-12-01"); expect(LNW_PAUSE_DEKLARIERT_AB).toBe(LOHN_PAUSE_DEKLARIERT_AB);
    for (const d of DATEN) expect(lohnPauseAbGilt(d), String(d)).toBe(lnwPauseAbGilt(d));
    expect(["2026-11-30", "2026-12-01"].map(lohnPauseAbGilt)).toEqual([false, true]);
  });

  it("④ seule différence voulue : Helfer / Arbeiter (200, 225) → la paie garde sa règle (aucune ligne LNW pour eux)", () => {
    const rec = { von: "21:00", bis: "09:45", st: "ok", pause: 45 };
    const datum = "2026-12-07";
    for (const f of ["200 HELFER", "225 ARB W"]) expect(lohnPauseEntscheid({ istRec: rec, brutto: 765, regelMin: 60, funktion: f, datum }).pauseMin, f).toBe(60);
    expect(lohnPauseEntscheid({ istRec: rec, brutto: 765, regelMin: 60, funktion: "100 SI", datum }).pauseMin).toBe(45);
    expect(lnwPauseEntscheid({ istRec: rec, brutto: 765, regelMin: 60, datum }).pauseMin).toBe(45);
  });
});
