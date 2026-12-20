// Repris de C.aud-remontee (coord/audit-remontee ca2f3ee78, bancs/r4-paie-cas-de-saisie.test.js) par B.r1, 06.11.2026 ; le témoin « la fenêtre garde le doublon » est retourné par le correctif R4.
// ============================================================
//  AUDIT REMONTÉE (LAUF 4, 06.11.2026) · R4 — LA PAIE SUR LES CAS DE SAISIE.
//  Chemin réel : plan (weeks) → lib/woche.js allEinsaetze → dayDate (heure de
//  Berlin) → lohn/logic.js berechneLohnMonat ; Ist par `state:ist` (clé e.id).
//  Cas : N saisies (somme), correction de l'Ist, Ist rejoué hors ligne (même
//  clé), nuit à cheval sur le mois (31.10→01.11), nuit du changement d'heure
//  (24→25.10.2026), MA sorti des Stammdaten, semaine en double (synchro).
//  Données inventées. TZ=Europe/Berlin npx vitest run <ce fichier>
// ============================================================
import "../_tz-berlin.js";   // M9 (01.12) rouges-base-5 : fuseau de Berlin posé par le banc (hier : rouge sous TZ=UTC)
import "../_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import { normSd, netMinutes } from "../../lib/lohn.js";
import { allEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { ordneNachIndex, wochenFenster } from "../../lib/ladeplan.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";

const MA = (id, name) => ({ id, name, vertrag: "vollzeit_168" });
const SD = normSd({ mitarbeiter: [MA("x-f", "Testf Zeta"), MA("x-g", "Testg Eta")],
  loehne: { "x-f": { std: 20 }, "x-g": { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } });
const K = { nurBestaetigt: false };
/** Une semaine : lundi (Date locale), un Kasten, `tage` = { index: "hh:mm-hh:mm" }. */
const woche = (tag, lundi, tage, namen = ["Testf Zeta"]) => {
  const days = Array.from({ length: 7 }, (_, d) => (tage[d] ? { uhrzeit: tage[d], status: "Erfolgreich" } : {}));
  return { tag, monday: lundi.toISOString(), blocks: [{ titles: Array(7).fill("AUD-B4"), days,
    pers: namen.map((n) => ({ perDay: days.map((D) => (D.uhrzeit ? { gemeldet: n, status: "Erfolgreich" } : {})) })) }] };
};
const paie = (weeks, monat, { ist = {}, sd = SD } = {}) => {
  const einsaetze = allEinsaetze({ weeks }).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }));
  return berechneLohnMonat({ einsaetze, sd, konfig: K, ist, monat });
};
const W_SEP = woche("KW37-2026", new Date(2026, 8, 7), { 0: "07:00-15:00", 1: "07:00-15:00", 2: "07:00-15:00", 3: "07:00-15:00", 4: "07:00-15:00" });

describe("R4 · somme de N saisies", () => {
  it("5 journées 07–15 : netMin = 5 × netMinutes, brutto = heures × 20 €", () => {
    const r = paie([W_SEP], "2026-09");
    const n = netMinutes("07:00", "15:00", new Date(2026, 8, 7));
    expect(r.summe.netMin).toBe(5 * n);
    expect(r.summe.brutto).toBeCloseTo(5 * n / 60 * 20, 2);
  });
});

describe("R4 · correction et rejeu de l'Ist", () => {
  it("l'Ist corrigé remplace l'ancien (même clé) ; rejouer la même saisie hors ligne ne double rien", () => {
    const k = "KW37-2026_0_0_0";
    const avant = paie([W_SEP], "2026-09", { ist: { [k]: { von: "07:00", bis: "17:00", st: "ok", ts: "2026-09-07T17:00:00Z" } } }).summe.netMin;
    const corr = { [k]: { von: "07:00", bis: "16:00", st: "ok", ts: "2026-09-07T18:00:00Z" } };
    const apres = paie([W_SEP], "2026-09", { ist: corr }).summe.netMin;
    const rejeu = paie([W_SEP], "2026-09", { ist: { ...corr, ...corr } }).summe.netMin;
    expect(avant - apres, "l'écart = la différence des deux durées nettes (Pausenregel comprise)").toBe(netMinutes("07:00", "17:00", new Date(2026, 8, 7)) - netMinutes("07:00", "16:00", new Date(2026, 8, 7)));   // la Pausenregel est DATÉE : sans date, netMinutes applique la règle par défaut
    expect(rejeu).toBe(apres);
  });
});

describe("R4 · bornes de temps (Berlin)", () => {
  it("nuit 31.10 22:00 → 01.11 06:00 : comptée une fois, dans le mois de son DÉBUT", () => {
    // semaine du lundi 26.10.2026 ; samedi 31.10 = index 5
    const w = woche("KW44-2026", new Date(2026, 9, 26), { 5: "22:00-06:00" });
    const okt = paie([w], "2026-10").summe.netMin;
    const nov = paie([w], "2026-11").summe.netMin;
    expect(okt + nov, "ni perdue ni doublée").toBe(netMinutes("22:00", "06:00", new Date(2026, 9, 31)));
    expect(okt).toBeGreaterThan(0);
  });
  it("nuit du changement d'heure (samedi 24.10 22:00 → dimanche 25.10 06:00) : 9 h vécues, pas 8", () => {
    const w = woche("KW43-2026", new Date(2026, 9, 19), { 5: "22:00-06:00" });
    const r = paie([w], "2026-10");
    const normal = netMinutes("22:00", "06:00", new Date(2026, 9, 17));
    expect(r.summe.netMin - normal, "une heure vécue de plus").toBe(60);
  });
});

describe("R4 · MA sorti des Stammdaten", () => {
  it("les heures d'un MA retiré de la liste restent payées au même taux (registre)", () => {
    const avant = paie([W_SEP], "2026-09").summe.brutto;
    // forme du départ (lib/stammdaten.js:172 `sd.austritte[id]` = { name, datum, vertrag, satz })
    const { "x-f": satz, ...loehne } = SD.loehne;
    const sdSans = normSd({ ...SD, mitarbeiter: SD.mitarbeiter.filter((m) => m.id !== "x-f"), loehne,
      austritte: { "x-f": { name: "Testf Zeta", datum: "2026-10-01", vertrag: "vollzeit_168", satz } } });
    const apres = paie([W_SEP], "2026-09", { sd: sdSans }).summe.brutto;
    expect(apres).toBe(avant);
  });
});

describe("R4 · doublon de synchro", () => {
  it("un tag présent deux fois dans plan:index ne doit pas doubler la paie (chemin du boot : wochenFenster → ordneNachIndex)", () => {
    const idx = ["KW37-2026", "KW37-2026"];
    expect(wochenFenster(idx, new Date(2026, 8, 20)).sofort, "R4 : la fenêtre ne garde qu'une fois le tag").toEqual(["KW37-2026"]);
    expect(ordneNachIndex(idx, [W_SEP, W_SEP])).toHaveLength(1);
    expect(ordneNachIndex(["KW38-2026", "KW37-2026", "KW38-2026"], [{ ...W_SEP, tag: "KW38-2026" }, W_SEP]).map((w) => w.tag), "l'ordre de la 1re occurrence").toEqual(["KW38-2026", "KW37-2026"]);
    const vivant = { ...W_SEP, vivant: true };
    expect(ordneNachIndex(idx, [vivant, W_SEP])[0], "la 1re semaine (l'état vivant) gagne sur l'hydratation").toBe(vivant);
    const weeks = ordneNachIndex(idx, [W_SEP, W_SEP]);
    const r = paie(weeks, "2026-09");
    expect(r.summe.netMin, "paie doublée ?").toBe(paie([W_SEP], "2026-09").summe.netMin);
  });
});
