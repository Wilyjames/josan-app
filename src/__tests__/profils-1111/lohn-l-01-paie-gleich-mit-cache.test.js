// ============================================================
//  PR-lohn-l-01 (12.11.2026) — ÉGALITÉ DE PAIE AVEC ET SANS LE CACHE DES SEMAINES.
//  Condition d'A.chef-lib (bus …1hrj) pour la correction de src/modules/lohn/lohnMonatQuelle.js:52
//  (`lohnEinsaetzeAus` lit `allEinsaetze(data)` UNE fois par `data`, cache invalidé si une semaine, ses
//  `blocks`, leur nombre ou les réglages bougent ; brouillon → pas de cache) : « prouve que la paie sort
//  IDENTIQUE avec et sans le cache ; si le moindre chiffre de paie peut bouger → derrière AUS ».
//
//  SANS cache = le corps d'avant, recopié ici mot pour mot (allEinsaetze nu).
//  AVEC cache = `lohnEinsaetzeAus` de la branche (cache par `data` au-dessus d'allEinsaetze).
//  Les deux listes passent par LA MÊME recette (`lohnMonatRechner`, celle du Lohn-Monat), mêmes
//  entrées par ailleurs. On compare le résultat ENTIER du mois (lignes, montants, heures, catégories,
//  AZK, Ausgleich) par égalité profonde, pour chaque mois et chaque profil.
//
//  Monde inventé (noms fictifs) : 5 profils — Vollzeit (vollzeit_168), Teilzeit (teilzeit_80),
//  Minijob (geringfuegig_36), Werkstudent (werkstudent_80), et un Vollzeit avec Krank + Urlaub ;
//  13 semaines (septembre → novembre 2026), nuits, week-ends ; septembre CLOS (geschlossen),
//  octobre clos puis ROUVERT (photo payée), novembre ouvert.
//  Cas couverts : 1er appel (cache froid), 2e appel (cache chaud), une semaine remplacée
//  (immuable, comme l'app), réglages identiques. Aucun réseau, aucune horloge.
// ============================================================
import { describe, it, expect } from "vitest";
import { allEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";
import { normSd, ZUSCHLAG_DEF } from "../../lib/lohn.js";
import { demoData } from "../../lib/demoData.js";
import { lohnEinsaetzeAus } from "../../modules/lohn/lohnMonatQuelle.js";
import { lohnMonatRechner } from "../../modules/lohn/lohnMonatRezept.js";

/** Le corps d'AVANT la correction (lohnMonatQuelle.js:52-55, prod 33b @ed6b4c7ad0), sans cache. */
const ohneCache = (data) => allEinsaetze(data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }))
  .filter((e) => e.date && !istKeinName(e.name));

const LEUTE = [
  { id: "pg-vz", name: "Probe Vollzeit", vertrag: "vollzeit_168", std: 15 },
  { id: "pg-tz", name: "Probe Teilzeit", vertrag: "teilzeit_80", std: 14 },
  { id: "pg-mj", name: "Probe Minijob", vertrag: "geringfuegig_36", std: 13.5 },
  { id: "pg-ws", name: "Probe Werkstudent", vertrag: "werkstudent_80", std: 14 },
  { id: "pg-kr", name: "Probe Krankurlaub", vertrag: "vollzeit_168", std: 16 },
];
const MONATE = ["2026-09", "2026-10", "2026-11"];

function welt() {
  const d = demoData();
  const vorlage = d.weeks[0].blocks[0];
  const sd = normSd({ ...d.stammdaten, mitarbeiter: LEUTE.map((e) => { const m = { ...e }; delete m.std; return m; }),
    loehne: Object.fromEntries(LEUTE.map((m) => [m.id, { std: m.std }])), zuschlaege: { ...ZUSCHLAG_DEF } });
  const pad = (n) => String(n).padStart(2, "0");
  const weeks = [];
  for (let w = 0; w < 13; w++) {
    const mo = new Date(Date.UTC(2026, 7, 31) + w * 7 * 864e5); const so = new Date(mo.getTime() + 6 * 864e5);
    const tag = `${pad(mo.getUTCDate())}.${pad(mo.getUTCMonth() + 1)}-${pad(so.getUTCDate())}.${pad(so.getUTCMonth() + 1)}.${String(so.getUTCFullYear()).slice(2)}`;
    const blocks = [0, 1].map((i) => {
      const b = JSON.parse(JSON.stringify(vorlage));
      b.addr = `Probe-Baustelle ${i + 1}`; b.rechnr = `PG${2600 + i}`; b.titles = b.titles.map((t) => (t ? `Probe ${i + 1}` : t));
      // nuits sur la 2e Baustelle, jours sur la 1re ; samedi/dimanche gardés tels que la Vorlage les porte
      b.days = b.days.map((t, j) => ({ ...t, ...(t.uhrzeit ? { status: "Erfolgreich", ln: "X", ...(i === 1 ? { uhrzeit: "22:00-06:00" } : {}) } : {}), sid: `pg-${w}-${i}-${j}` }));
      const leute = i === 0 ? LEUTE.slice(0, 3) : LEUTE.slice(3);
      b.pers = leute.map((m, k) => ({ perDay: b.days.map((t, j) => (t.uhrzeit && (j + k + w) % 4 !== 3
        ? { funktion: "100 SI", gemeldet: m.name, abgerechnet: m.name, auto: "X", maId: m.id, abMaId: m.id, zweitfunktion: "" }
        : { funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "" })) }));
      return b;
    });
    weeks.push({ tag, monday: mo.toISOString(), blocks });
  }
  return { data: { weeks, stammdaten: sd }, sd };
}

const ANTRAEGE = [
  { id: "pg-k1", typ: "krank", status: "genehmigt", name: "Probe Krankurlaub", von: "2026-09-14", bis: "2026-09-16" },
  { id: "pg-u1", typ: "urlaub", status: "genehmigt", name: "Probe Krankurlaub", von: "2026-10-19", bis: "2026-10-23" },
  { id: "pg-k2", typ: "krank", status: "genehmigt", name: "Probe Minijob", von: "2026-11-03", bis: "2026-11-04" },
  { id: "pg-u2", typ: "urlaub", status: "genehmigt", name: "Probe Teilzeit", von: "2026-11-09", bis: "2026-11-10" },
];
const KONFIG = { nurBestaetigt: false };
const lager = (abschluesse) => ({ ist: {}, anwesen: {}, durchfuehrung: {}, antraege: ANTRAEGE, conf2: {}, zeitbefunde: null, verwaltung: {},
  azkEinstellungen: [], merk: {}, azkKorrekturen: [], abschluesse });

/** Les trois mois, par la recette du Lohn-Monat, pour une liste d'Einsätze donnée. */
function paie(einsaetze, sd, abschluesse = {}) {
  const r = lohnMonatRechner({ einsaetze, sd, konfig: KONFIG, statusMap: null, lager: lager(abschluesse) });
  return Object.fromEntries(MONATE.map((m) => [m, r(m)]));
}
/** Septembre clos ; octobre clos puis rouvert, la photo payée 100,00 € de moins au Teilzeit. */
function abschluesseAus(ref) {
  const okt = ref["2026-10"]; const jeMitarbeiter = ((okt && okt.rows) || []).map((z) => ({ maId: (LEUTE.find((m) => m.name === z.name) || {}).id, name: z.name,
    brutto: z.name === "Probe Teilzeit" ? Math.round((z.brutto - 100) * 100) / 100 : z.brutto, ausgleich: 0, azkEinbehalten: 0, azkEinbehaltenStunden: 0 }));
  return {
    "2026-09": { monat: "2026-09", status: "geschlossen", von: "Probe Lohnbüro", ts: "2026-10-05T09:00:00Z" },
    "2026-10": { monat: "2026-10", status: "offen", wiedergeoeffnetAm: "2026-11-09T08:00:00Z", schnappschuss: { monat: "2026-10",
      bereitsAusgezahlt: { erstelltAm: "2026-11-03T09:00:00Z", brutto: Math.round(jeMitarbeiter.reduce((s, j) => s + j.brutto, 0) * 100) / 100, jeMitarbeiter } } },
  };
}
const zeilen = (res) => MONATE.flatMap((m) => ((res[m] && res[m].rows) || []).map((z) => `${m}|${z.name}`)).sort();

describe("PR-lohn-l-01 — la paie sort IDENTIQUE avec et sans le cache des semaines", () => {
  const { data, sd } = welt();
  const sans = ohneCache(data);
  const ab = abschluesseAus(paie(sans, sd));

  it("témoin : le monde porte les 5 profils sur les 3 mois, avec des montants, des heures et des absences", () => {
    const ref = paie(sans, sd, ab);
    expect(sans.length).toBeGreaterThan(150);
    for (const m of MONATE) {
      const namen = (ref[m].rows || []).map((z) => z.name);
      for (const p of LEUTE) expect(namen, `${m} ${p.name}`).toContain(p.name);
      expect((ref[m].rows || []).every((z) => Number.isFinite(+z.brutto))).toBe(true);
    }
    expect((ref["2026-10"].rows || []).some((z) => +z.brutto > 0)).toBe(true);
  });

  it("même liste d'Einsätze, même ordre, mêmes champs (cache froid puis chaud)", () => {
    const froid = lohnEinsaetzeAus(data); const chaud = lohnEinsaetzeAus(data);
    expect(froid).toEqual(sans);
    expect(chaud).toEqual(sans);
  });

  it("même paie, mois par mois et profil par profil : montants, heures, lignes (cache froid puis chaud)", () => {
    const ref = paie(sans, sd, ab);
    for (const mit of [paie(lohnEinsaetzeAus(data), sd, ab), paie(lohnEinsaetzeAus(data), sd, ab)]) {
      expect(zeilen(mit)).toEqual(zeilen(ref));
      for (const m of MONATE) expect(mit[m], m).toEqual(ref[m]);
    }
  });

  it("une semaine REMPLACÉE (geste de l'app, immuable) : le cache la relit, la paie suit exactement", () => {
    lohnEinsaetzeAus(data);   // cache chaud
    const w = 6; const neu = JSON.parse(JSON.stringify(data.weeks[w]));
    neu.blocks[0].pers[0].perDay = neu.blocks[0].pers[0].perDay.map((p) => ({ ...p, gemeldet: "", abgerechnet: "", maId: "", abMaId: "", funktion: "" }));
    const data2 = { ...data, weeks: data.weeks.map((x, i) => (i === w ? neu : x)) };
    const ref2 = paie(ohneCache(data2), sd, ab);
    expect(lohnEinsaetzeAus(data2)).toEqual(ohneCache(data2));
    const mit2 = paie(lohnEinsaetzeAus(data2), sd, ab);
    for (const m of MONATE) expect(mit2[m], m).toEqual(ref2[m]);
    expect(ref2["2026-10"]).not.toEqual(paie(sans, sd, ab)["2026-10"]);   // le geste change bien la paie : le témoin n'est pas vide
  });
});
