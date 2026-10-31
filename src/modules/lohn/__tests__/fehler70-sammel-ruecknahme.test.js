// ============================================================
//  31.10.2026 · FEHLER 70 / B-02 (Entscheid K1E-13) — BANK DER SAMMEL-RÜCKNAHME.
//
//  DER BEFUND (`fix/rueckweg-sammelfreigabe` @ 55905ad2b, Register FEHLER 70) :
//  die Sammel-Freigabe `lohnSammelRepository.sammelFreigeben`
//  (`sammelfreigabe.js:145`) hatte KEINEN Rückweg — `gate-sweep --rot` nannte
//  genau diese Zeile (RÜCKWEG R1). Der Einzel-Rückweg existierte, nur im
//  Nachbarobjekt derselben Domäne : `lohnRepository.freigabeZuruecknehmen`
//  (`repository.js:620`), die genaue Umkehrung — dieselbe Karte
//  `LOHN_FREIGABE_KEY`, derselbe Schlüssel `freigabeSchluessel`, Pflichtgrund.
//  Eine `@rueckweg`-Marke allein hätte nicht gegriffen : `gate-sweep.mjs:2004`
//  verlangt die Schwester im SELBEN Korpus (`tor.geschwister`).
//
//  WAS DIESE BANK HÄLT :
//   ① SCHALTER AUS (Standard) : die Tür rührt nichts an — keine Karte, kein
//     Verlauf, keine Glocke. Der Zustand von Prod ändert sich nicht.
//   ② SCHALTER AN, OHNE GRUND : nichts geschrieben (Pflichtgrund, n°158).
//   ③ SCHALTER AN, MIT GRUND : je Mann DER BESTEHENDE Einzel-Rückweg — die
//     Sammel-Rücknahme hinterlässt Karte, Verlauf und Glocken MOT POUR MOT wie
//     n Einzel-Rücknahmen (dieselbe Schwester-Prüfung wie ① der Bank 15-H1).
//   ④ TEILERFOLG : ein Mann, der nicht freigegeben ist, wird ÜBERSPRUNGEN und
//     GENANNT ; die anderen gehen durch. Kein halbes Schreiben je Mann.
//   ⑤ MONAT ZU : jeder Mann wird genannt, nichts geschrieben.
//   ⑥ Der Schalter heisst `lohn:sammelruecknahme` und ist Standard AUS.
//
//  Vor dem Fix ROT : `sammelZuruecknehmen` gibt es nicht.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { VERWALTUNG_KEY } from "../../verwaltung/repository.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { lohnRepository, LOHN_FREIGABE_KEY, FREIGEGEBEN, ZURUECKGENOMMEN } from "../repository.js";
import { lohnSammelRepository, SAMMEL_RUECKNAHME_SCHALTER } from "../sammelfreigabe.js";

globalThis.__srGlocken = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__srGlocken.push(n); return n; },
    sendeAlle: async (l) => { globalThis.__srGlocken.push(...l); return l; },
    zurueckziehen: async () => {} } };
});

const MONAT = "2026-09";
const JETZT = new Date("2026-09-30T09:00:00.000Z");
const GRUND = "FEHLER 70, Bank : der Monat wird neu gerechnet";
const ma = (i) => ({ id: `ma-sr-${i}`, name: `SR-MA ${String(i).padStart(2, "0")}` });

/** Die Welt : n MA, keine Sperre — die Freigabe soll ja GELINGEN, damit es
 *  etwas zurückzunehmen gibt. */
async function welt(n) {
  const alle = Array.from({ length: n }, (_, i) => ma(i + 1));
  await sSet(STAMMDATEN_KEY, { mitarbeiter: alle });
  await sSet(VERWALTUNG_KEY, { dokumentTypen: [], maDokumente: [], maFunktionen: {} });
  const sd = await sGet(STAMMDATEN_KEY, null);
  const lohnRes = { rows: alle.map((m) => ({ maId: m.id, name: m.name, ohneSatz: 0, auszahlung: 100, rows: [] })) };
  return { alle, sd, lohnRes };
}

const leeren = () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__srGlocken.length = 0;
  queryClient.clear();
};

beforeEach(() => {
  vi.useRealTimers();
  setDemo(true);
  leeren();
  setActiveLang("de");
});

const kandidatenVon = (alle) => alle.map((m) => ({ name: m.name, mitarbeiterId: m.id }));

/** Freigeben, damit es einen Rückweg zu gehen gibt. */
const freigeben = ({ alle, sd, lohnRes }) => lohnSammelRepository.sammelFreigeben({ monat: MONAT,
  kandidaten: kandidatenVon(alle), akteur: "SR-LOHN", drole: "lohn", stammdaten: sd, lohnRes });

const zurueck = ({ alle }, extra = {}) => lohnSammelRepository.sammelZuruecknehmen({ monat: MONAT,
  kandidaten: kandidatenVon(alle), grund: GRUND, akteur: "SR-LOHN", drole: "lohn", schalter: true, ...extra });

/** Was eine Rücknahme hinterlässt, ohne Uhrzeit. */
async function spuren() {
  const karte = await sGet(LOHN_FREIGABE_KEY, {});
  const ohneTs = Object.fromEntries(Object.entries(karte)
    .map(([k, v]) => [k, { ...v, freigabeTs: "*", freigabeZurueckTs: v.freigabeZurueckTs ? "*" : null }]));
  const verlauf = (await verlaufListe()).filter((e) => e.aktion === "lohn_freigabe_zurueckgenommen")
    .map((e) => ({ aktion: e.aktion, domaene: e.domaene, akteur: e.akteur, ref: e.ref, vorher: e.vorher,
      nachher: e.nachher, grund: e.grund || null, details: e.details }))
    .sort((a, b) => a.ref.localeCompare(b.ref));
  const glocken = [...globalThis.__srGlocken].filter((g) => g.id.startsWith("lohn-freigabe-zurueck:"))
    .sort((a, b) => a.id.localeCompare(b.id));
  return { karte: ohneTs, verlauf, glocken };
}

describe("① Schalter AUS — die Tür rührt nichts an", () => {
  it("ohne `schalter` (Standard) : { aus: true }, Karte unverändert, kein Verlauf, keine Glocke", async () => {
    const w = await welt(3);
    await freigeben(w);
    const vorher = await sGet(LOHN_FREIGABE_KEY, {});
    globalThis.__srGlocken.length = 0;

    const r = await lohnSammelRepository.sammelZuruecknehmen({ monat: MONAT,
      kandidaten: kandidatenVon(w.alle), grund: GRUND, akteur: "SR-LOHN", drole: "lohn" });

    expect(r.aus, "Standard AUS").toBe(true);
    expect(r.zurueckgenommen).toEqual([]);
    expect(await sGet(LOHN_FREIGABE_KEY, {}), "nichts geschrieben").toEqual(vorher);
    const s = await spuren();
    expect(s.verlauf, "kein Verlauf").toEqual([]);
    expect(s.glocken, "keine Glocke").toEqual([]);
  });

  it("`schalter: false` ausdrücklich : dasselbe, und der Pflichtgrund wird nicht einmal gefordert", async () => {
    const w = await welt(2);
    await freigeben(w);
    const vorher = await sGet(LOHN_FREIGABE_KEY, {});
    const r = await zurueck(w, { schalter: false, grund: "" });
    expect(r.aus).toBe(true);
    expect(await sGet(LOHN_FREIGABE_KEY, {})).toEqual(vorher);
  });
});

describe("② Schalter AN, ohne Grund — nichts geschrieben", () => {
  it("leerer Grund : Refus mit Phrase, Karte unverändert", async () => {
    const w = await welt(3);
    await freigeben(w);
    const vorher = await sGet(LOHN_FREIGABE_KEY, {});
    globalThis.__srGlocken.length = 0;

    await expect(zurueck(w, { grund: "   " })).rejects.toThrow("Grund ist Pflicht");

    expect(await sGet(LOHN_FREIGABE_KEY, {}), "nichts geschrieben").toEqual(vorher);
    const s = await spuren();
    expect(s.verlauf).toEqual([]);
    expect(s.glocken).toEqual([]);
  });
});

describe("③ Schalter AN, mit Grund — je Mann DER BESTEHENDE Einzel-Rückweg", () => {
  it("4 MA : Sammel-Rücknahme = 4 Einzel-Rücknahmen, Karte / Verlauf / Glocken gleich", async () => {
    vi.useFakeTimers({ now: JETZT, toFake: ["Date"] });

    let w = await welt(4);
    await freigeben(w);
    globalThis.__srGlocken.length = 0;
    for (const m of w.alle) {
      await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: m.id,
        grund: GRUND, akteur: "SR-LOHN", drole: "lohn" });
    }
    const a = await spuren();
    expect(a.verlauf, "die Einzel-Rückwege haben gespurt").toHaveLength(4);

    leeren();
    w = await welt(4);
    await freigeben(w);
    globalThis.__srGlocken.length = 0;
    const r = await zurueck(w);
    const b = await spuren();

    expect(r.aus).toBe(false);
    expect(r.zurueckgenommen, "alle vier").toHaveLength(4);
    expect(r.uebersprungen).toEqual([]);
    expect(b, "dieselben Daten wie n Einzel-Rücknahmen").toEqual(a);
  });

  it("die Freigabe ist zurückgenommen, der Verlauf steht, und NICHTS ist gelöscht", async () => {
    const w = await welt(2);
    await freigeben(w);
    const r = await zurueck(w);

    const karte = await sGet(LOHN_FREIGABE_KEY, {});
    expect(Object.keys(karte), "die Zeilen bleiben — Markierung, keine Löschung").toHaveLength(2);
    for (const z of Object.values(karte)) {
      expect(z.status).toBe(ZURUECKGENOMMEN);
      expect(z.freigabeZurueckGrund).toBe(GRUND);
      expect(z.freigabeZurueckVon).toBe("SR-LOHN");
      expect(z.freigabeZurueckTs, "datiert").toBeTruthy();
      expect(z.freigegebenVon, "die Freigabe von vorher bleibt am Dossier").toBe("SR-LOHN");
    }
    expect(r.zurueckgenommen.map((z) => z.status)).toEqual([ZURUECKGENOMMEN, ZURUECKGENOMMEN]);
    const s = await spuren();
    expect(s.verlauf, "je Mann eine Zeile, mit Grund").toHaveLength(2);
    expect(s.verlauf.every((e) => e.grund === GRUND && e.vorher === FREIGEGEBEN)).toBe(true);
  });
});

describe("④ Teilerfolg — je Mann einzeln, der gescheiterte wird GENANNT", () => {
  it("3 freigegeben, 1 nie freigegeben : 3 zurückgenommen, 1 übersprungen mit Grund", async () => {
    const w = await welt(4);
    const nur = w.alle.slice(0, 3);
    await lohnSammelRepository.sammelFreigeben({ monat: MONAT, kandidaten: kandidatenVon(nur),
      akteur: "SR-LOHN", drole: "lohn", stammdaten: w.sd, lohnRes: w.lohnRes });
    globalThis.__srGlocken.length = 0;

    const r = await zurueck(w);

    expect(r.zurueckgenommen.map((z) => z.mitarbeiterId).sort()).toEqual(nur.map((m) => m.id).sort());
    expect(r.uebersprungen, "einer, und er wird genannt").toHaveLength(1);
    expect(r.uebersprungen[0].mitarbeiterId).toBe("ma-sr-4");
    expect(r.uebersprungen[0].grund, "mit der Phrase des Einzel-Rückwegs").toContain("nicht freigegeben");

    const karte = await sGet(LOHN_FREIGABE_KEY, {});
    expect(Object.values(karte).filter((z) => z.status === ZURUECKGENOMMEN),
      "die drei sind zurückgenommen").toHaveLength(3);
    const s = await spuren();
    expect(s.verlauf, "drei Zeilen, nicht vier").toHaveLength(3);
  });

  it("zweimal gefahren : der zweite Lauf nimmt nichts zweites zurück und schreibt nicht", async () => {
    const w = await welt(3);
    await freigeben(w);
    await zurueck(w);
    const nach1 = await sGet(LOHN_FREIGABE_KEY, {});
    globalThis.__srGlocken.length = 0;

    const r = await zurueck(w);

    expect(r.zurueckgenommen, "nichts mehr zurückzunehmen").toEqual([]);
    expect(r.uebersprungen, "alle drei genannt").toHaveLength(3);
    expect(await sGet(LOHN_FREIGABE_KEY, {}), "Karte unverändert").toEqual(nach1);
    expect(globalThis.__srGlocken.filter((g) => g.id.startsWith("lohn-freigabe-zurueck:")),
      "keine zweite Glocke").toEqual([]);
  });
});

describe("⑤ Monat zu — jeder wird genannt, nichts geschrieben", () => {
  it("geschlossener Monat : 0 zurückgenommen, 3 übersprungen, Karte unverändert", async () => {
    const w = await welt(3);
    await freigeben(w);
    const vorher = await sGet(LOHN_FREIGABE_KEY, {});
    globalThis.__srGlocken.length = 0;
    await sSet(ABSCHLUSS_KEY, { [MONAT]: { monat: MONAT, status: "geschlossen", geschlossenAm: "2026-10-01T00:00:00.000Z" } });

    const r = await zurueck(w);

    expect(r.zurueckgenommen).toEqual([]);
    expect(r.uebersprungen, "jeder Mann mit seiner Phrase").toHaveLength(3);
    expect(await sGet(LOHN_FREIGABE_KEY, {}), "nichts geschrieben").toEqual(vorher);
    const s = await spuren();
    expect(s.verlauf).toEqual([]);
    expect(s.glocken).toEqual([]);
  });
});

describe("⑥ Der Schalter", () => {
  it("heisst `lohn:sammelruecknahme`", () => {
    expect(SAMMEL_RUECKNAHME_SCHALTER).toBe("lohn:sammelruecknahme");
  });
});
