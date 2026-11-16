// ============================================================
//  30.10.2026 · AUDIT 15-H1 (W2-e) — BANK DER SAMMEL-FREIGABE.
//
//  ① DIESELBEN DATEN : n Einzel-Freigaben (`lohnRepository.freigeben`) und EINE
//    Sammel-Freigabe (`lohnSammelRepository.sammelFreigeben`) über dieselbe Welt
//    hinterlassen dieselbe Freigabe-Karte, dieselben Verlauf-Einträge und
//    dieselben Glocken. Wer gesperrt ist, bleibt draußen — mit DERSELBEN Phrase,
//    die die Einzel-Freigabe als Refus wirft.
//  ② Monat zu, fehlendes Recht, nicht bestätigte Person : nichts geschrieben.
//  ③ Dieselbe Schlange wie `lohnRepository` : gleichzeitig nichts verloren.
//  ④ MESSUNG bei 30 MA : Netz-Schritte (gezählte sGet/sSet/Glocke) und Dauer
//    mit 5 ms je Schritt, vorher (30 × Einzel) und nachher (1 × Sammel).
//
//  Vor dem Fix ROT (es gibt keine Sammel-Freigabe : das Modul fehlt).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { VERWALTUNG_KEY } from "../../verwaltung/repository.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { LOHN_KLAERUNG_KEY } from "../klaerung.js";
import { lohnRepository, LOHN_FREIGABE_KEY } from "../repository.js";
import { lohnSammelRepository } from "../sammelfreigabe.js";
import { sammelRueckfrage } from "../components/sammelRueckfrage.jsx";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SammelFreigabeKnopf from "../components/SammelFreigabeKnopf.jsx";

// ---------- Zähler an der Netz-Grenze ----------
globalThis.__sfNetz = { an: false, n: 0, verlauf: 0, rtt: 0 };
const schritt = async (key = "") => {
  const z = globalThis.__sfNetz;
  if (!z.an) return;
  z.n += 1;
  if (String(key).startsWith("state:eventlog")) z.verlauf += 1;
  if (z.rtt) await new Promise((r) => setTimeout(r, z.rtt));
};
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  const w = {
    sGet: async (...a) => { await schritt(a[0]); return echt.sGet(...a); },
    sSet: async (...a) => { await schritt(a[0]); return echt.sSet(...a); },
  };
  return new Proxy(echt, { get: (t, k) => (k in w ? w[k] : t[k]) });
});
globalThis.__sfGlocken = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { await schritt(); globalThis.__sfGlocken.push(n); return n; },
    sendeAlle: async (l) => { await schritt(); globalThis.__sfGlocken.push(...l); return l; },
    zurueckziehen: async () => {} } };
});

const MONAT = "2026-09";
const TYP = "typ-sf-buep";
const JETZT = new Date("2026-09-30T09:00:00.000Z");
const ma = (i) => ({ id: `ma-sf-${i}`, name: `SF-MA ${String(i).padStart(2, "0")}`, funktionen: [] });

/** Die Welt : n MA ; `gesperrt` bekommt einen abgelaufenen Pflicht-Schein,
 *  `ohneSatz` eine Schicht ohne Satz, `klaerung` einen offenen Fall. */
async function welt(n, { gesperrt = [], ohneSatz = [], klaerung = [] } = {}) {
  const alle = Array.from({ length: n }, (_, i) => ma(i + 1));
  await sSet(STAMMDATEN_KEY, { mitarbeiter: alle });
  await sSet(VERWALTUNG_KEY, {
    dokumentTypen: [{ id: TYP, name: "BÜP-Schein", pflicht: true }],
    maDokumente: alle.filter((m) => gesperrt.includes(m.id)).map((m) => ({ id: "dok-" + m.id,
      mitarbeiterId: m.id, typId: TYP, ablaufAm: "2026-09-14", createdAt: "2024-03-14T09:00:00.000Z",
      pruefung: { status: "geprueft" } })),
    maFunktionen: Object.fromEntries(alle.filter((m) => gesperrt.includes(m.id)).map((m) => [m.id, ["325 BÜP"]])),
  });
  if (klaerung.length) {
    await sSet(LOHN_KLAERUNG_KEY, klaerung.map((id, i) => ({ id: "kf-" + i, monat: MONAT,
      name: alle.find((m) => m.id === id).name, status: "offen", grund: "Prüfen" })));
  }
  const sd = await sGet(STAMMDATEN_KEY, null);
  const lohnRes = { rows: alle.map((m) => ({ maId: m.id, name: m.name, ohneSatz: ohneSatz.includes(m.id) ? 1 : 0,
    auszahlung: 100, rows: [] })) };
  return { alle, sd, lohnRes };
}

const leeren = () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__sfGlocken.length = 0;
  queryClient.clear();
};

beforeEach(() => {
  vi.useRealTimers();
  setDemo(true);
  leeren();
  setActiveLang("de");
  Object.assign(globalThis.__sfNetz, { an: false, n: 0, verlauf: 0, rtt: 0 });
});

const kandidatenVon = (alle) => alle.map((m) => ({ name: m.name, mitarbeiterId: m.id, auszahlung: 100 }));

async function einzeln({ alle, sd, lohnRes }) {
  const fehler = {};
  for (const m of alle) {
    try {
      await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: m.id, name: m.name, akteur: "SF-LOHN",
        drole: "lohn", stammdaten: sd, lohnRes });
    } catch (e) { fehler[m.id] = e.message; }
  }
  return fehler;
}
const sammel = ({ alle, sd, lohnRes }, extra = {}) => lohnSammelRepository.sammelFreigeben({ monat: MONAT,
  kandidaten: kandidatenVon(alle), akteur: "SF-LOHN", drole: "lohn", stammdaten: sd, lohnRes, ...extra });

/** Was eine Freigabe hinterlässt, ohne Uhrzeit und zufällige ids. */
async function spuren() {
  const karte = await sGet(LOHN_FREIGABE_KEY, {});
  const ohneTs = Object.fromEntries(Object.entries(karte).map(([k, v]) => [k, { ...v, freigabeTs: "*" }]));
  const verlauf = (await verlaufListe()).filter((e) => e.aktion === "lohn_freigegeben")
    .map((e) => ({ aktion: e.aktion, domaene: e.domaene, akteur: e.akteur, ref: e.ref, vorher: e.vorher,
      nachher: e.nachher, grund: e.grund || null, details: e.details }))
    .sort((a, b) => a.ref.localeCompare(b.ref));
  const glocken = [...globalThis.__sfGlocken].sort((a, b) => a.id.localeCompare(b.id));
  return { karte: ohneTs, verlauf, glocken };
}

describe("① Sammel = n Einzel — dieselben Daten, dieselben Refus", () => {
  it("6 MA, einer mit abgelaufenem Schein, einer ohne Satz : gleiche Karte, Verlauf, Glocken, Gründe", async () => {
    vi.useFakeTimers({ now: JETZT, toFake: ["Date"] });
    const opt = { gesperrt: ["ma-sf-2"], ohneSatz: ["ma-sf-5"] };
    let w = await welt(6, opt);
    const fehler = await einzeln(w);
    const a = await spuren();
    expect(Object.keys(fehler).sort()).toEqual(["ma-sf-2", "ma-sf-5"]);

    leeren();
    w = await welt(6, opt);
    const r = await sammel(w);
    const b = await spuren();
    expect(b).toEqual(a);
    expect(r.freigegeben).toHaveLength(4);
    expect(Object.fromEntries(r.draussen.map((z) => [z.mitarbeiterId, z.grund])),
      "draußen, genannt, mit der Phrase der Einzel-Freigabe").toEqual(fehler);
  });

  it("ein offener Klärungsfall : je Person derselbe Ausgang wie die Einzel-Freigabe", async () => {
    vi.useFakeTimers({ now: JETZT, toFake: ["Date"] });
    let w = await welt(4, { klaerung: ["ma-sf-3"] });
    const fehler = await einzeln(w);
    const a = await spuren();
    expect(fehler["ma-sf-3"], "der Fall hält seine Person").toBeTruthy();
    leeren();
    w = await welt(4, { klaerung: ["ma-sf-3"] });
    const r = await sammel(w);
    expect(await spuren()).toEqual(a);
    expect(Object.fromEntries(r.draussen.map((z) => [z.mitarbeiterId, z.grund]))).toEqual(fehler);
  });

  it("die Vorschau zeigt vorher dieselbe Liste, und die eine Rückfrage nennt beide Seiten", async () => {
    vi.useFakeTimers({ now: JETZT, toFake: ["Date"] });
    const w = await welt(3, { gesperrt: ["ma-sf-1"] });
    const plan = await lohnSammelRepository.sammelPruefen({ monat: MONAT, kandidaten: kandidatenVon(w.alle),
      stammdaten: w.sd, lohnRes: w.lohnRes });
    expect(plan.frei.map((z) => z.mitarbeiterId)).toEqual(["ma-sf-2", "ma-sf-3"]);
    expect(plan.draussen.map((z) => z.mitarbeiterId)).toEqual(["ma-sf-1"]);
    expect(plan.draussen[0].grund).toContain("BÜP-Schein");
    expect(Object.keys(await sGet(LOHN_FREIGABE_KEY, {})), "die Vorschau schreibt nichts").toHaveLength(0);
    const q = sammelRueckfrage(plan, MONAT);
    expect(q.titel).toContain("2");
    expect(q.okLabel).toBe("2 freigeben");
  });

  it("schon freigegeben : bleibt unberührt und wird nicht doppelt geschrieben", async () => {
    vi.useFakeTimers({ now: JETZT, toFake: ["Date"] });
    const w = await welt(3);
    await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: "ma-sf-1", name: "SF-MA 01", akteur: "SF-LOHN", drole: "lohn" });
    const vorher = (await sGet(LOHN_FREIGABE_KEY, {}))[`${MONAT}|ma-sf-1`];
    const r = await sammel(w);
    expect(r.schon.map((z) => z.mitarbeiterId)).toEqual(["ma-sf-1"]);
    expect(r.freigegeben).toHaveLength(2);
    expect((await sGet(LOHN_FREIGABE_KEY, {}))[`${MONAT}|ma-sf-1`]).toEqual(vorher);
  });
});

describe("⓪ der Knopf — nur mit dem bestehenden Recht `lohn`", () => {
  const zeilen = [{ name: "SF-MA 01", auszahlung: 100 }, { name: "SF-MA 02", auszahlung: 100 }];
  const knopf = (darf, freigaben = {}) => renderToStaticMarkup(createElement(SammelFreigabeKnopf, { monat: MONAT, zeilen,
    darf, freigaben, maIdVon: (n) => "ma-sf-" + Number(n.slice(-2)) }));
  it("mit Recht : ein Knopf mit der Zahl der offenen Zeilen", () => {
    const html = knopf(true);
    expect(html).toContain('data-anker="lohn.sammelfreigabe"');
    expect(html).toContain("(2)");
  });
  it("ohne Recht, oder nur noch eine offene Zeile : kein Knopf", () => {
    expect(knopf(false)).toBe("");
    expect(knopf(true, { [`${MONAT}|ma-sf-1`]: { status: "freigegeben" } })).toBe("");
  });
});

describe("② die Sperren des Laufs — nichts geschrieben", () => {
  it("Monat geschlossen : dieselbe Phrase wie die Einzel-Freigabe", async () => {
    const w = await welt(3);
    await sSet(ABSCHLUSS_KEY, { [MONAT]: { status: "geschlossen" } });
    let einzel = null;
    try { await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: "ma-sf-1", akteur: "x", drole: "lohn" }); }
    catch (e) { einzel = e.message; }
    await expect(sammel(w)).rejects.toThrow(einzel);
    expect(Object.keys(await sGet(LOHN_FREIGABE_KEY, {}))).toHaveLength(0);
    expect(globalThis.__sfGlocken).toHaveLength(0);
  });

  it("dasselbe Recht `lohn` : ohne Recht und ohne Profil abgewiesen", async () => {
    const w = await welt(3);
    for (const drole of ["einsatzleiter", "verwaltung", "mitarbeiter"]) {
      await expect(sammel(w, { drole })).rejects.toThrow(/Nur/);
    }
    await expect(sammel(w, { drole: null })).rejects.toThrow(/Rolle/);
    expect(Object.keys(await sGet(LOHN_FREIGABE_KEY, {}))).toHaveLength(0);
  });

  it("`nur` : wer nicht in der bestätigten Liste stand, geht nicht mit und wird genannt", async () => {
    const w = await welt(3);
    const r = await sammel(w, { nur: ["ma-sf-1", "ma-sf-3"] });
    expect(r.freigegeben.map((x) => x.mitarbeiterId)).toEqual(["ma-sf-1", "ma-sf-3"]);
    expect(r.draussen.map((z) => z.mitarbeiterId)).toEqual(["ma-sf-2"]);
    expect(r.draussen[0].grund).toMatch(/bestätigten Liste/);
  });
});

describe("③ dieselbe Schlange wie die Einzel-Freigabe", () => {
  it("Einzel und Sammel gleichzeitig : keine Freigabe geht verloren", async () => {
    const w = await welt(4);
    await Promise.all([
      lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: "ma-sf-1", name: "SF-MA 01", akteur: "a", drole: "lohn" }),
      sammel({ ...w, alle: w.alle.slice(1) }),
    ]);
    expect(Object.keys(await sGet(LOHN_FREIGABE_KEY, {})).sort())
      .toEqual(w.alle.map((m) => `${MONAT}|${m.id}`).sort());
  });
});

describe("④ Messung bei 30 MA — Netz-Schritte und Dauer (5 ms je Schritt)", () => {
  it("vorher 30 × Einzel, nachher 1 × Sammel", async () => {
    const rtt = 5;
    let w = await welt(30);
    Object.assign(globalThis.__sfNetz, { an: true, n: 0, verlauf: 0, rtt });
    let t0 = performance.now();
    await einzeln(w);
    const vorher = { schritte: globalThis.__sfNetz.n, verlauf: globalThis.__sfNetz.verlauf, ms: Math.round(performance.now() - t0) };
    const datenVorher = await (async () => { globalThis.__sfNetz.an = false; return spuren(); })();

    globalThis.__sfNetz.an = false;
    leeren();
    w = await welt(30);
    Object.assign(globalThis.__sfNetz, { an: true, n: 0, verlauf: 0, rtt });
    t0 = performance.now();
    const r = await sammel(w);
    const nachher = { schritte: globalThis.__sfNetz.n, verlauf: globalThis.__sfNetz.verlauf, ms: Math.round(performance.now() - t0) };
    globalThis.__sfNetz.an = false;

    globalThis.process.stdout.write(`\n[15-H1 Messung] 30 MA · vorher ${vorher.schritte} Schritte (davon Verlauf ${vorher.verlauf}) / ${vorher.ms} ms, 30 Rückfragen`
      + ` · nachher ${nachher.schritte} Schritte (davon Verlauf ${nachher.verlauf}) / ${nachher.ms} ms, 1 Rückfrage\n`);
    expect(r.freigegeben).toHaveLength(30);
    expect(Object.keys((await spuren()).karte)).toEqual(Object.keys(datenVorher.karte));
    expect(vorher.schritte, "heute mindestens 7 Schritte je Person").toBeGreaterThanOrEqual(30 * 7);
    expect(nachher.verlauf, "derselbe Verlauf : ein Eintrag je Person, wie n Einzel").toBe(vorher.verlauf);
    expect(nachher.schritte - nachher.verlauf, "ohne Verlauf : die gemeinsamen Lesungen einmal, ein sSet, eine Glocke")
      .toBeLessThanOrEqual(10);
    expect(nachher.schritte).toBeLessThan(vorher.schritte / 2);
    expect(nachher.ms).toBeLessThan(vorher.ms / 2);
  }, 60000);
});
