// 30.10.2026 · Audit 07-B-01 (hoch) — der Handweg « Fahrten » erreicht den MA.
//   ① Einsteigen / Aussteigen von Hand senden die Glocke an den Betroffenen und
//     an den Fahrer (nicht an den, der den Geste selbst ist ; keine Dispo-Flut).
//   ② Die MA-Karte « Meine Fahrgemeinschaft » zeigt seine Hand-Fahrten, und der
//     Satz « in keiner bestätigten Fahrgemeinschaft » erscheint nur, wenn er
//     WEDER eine Fahrgemeinschaft NOCH eine Fahrt hat.
// Fixtures erfunden (« … Muster »).
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository, FAHRG_KEY } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";   // FZ-09 (T41) : ce banc joue le Schalter EIN ; le cas AUS est dans fz09-schalter-aus.test.js

const TAG = "2026-11-20";
const FAHRT = () => ({ id: "F-1", datum: TAG, baustelle: "Muster Süd", zielOrt: "Muster Süd", abfahrtOrt: "Hof Muster",
  abfahrtZeit: "05:30", fahrzeugId: "privat", fahrerId: "ma-f", fahrerName: "Fritz Muster", plaetze: 3,
  mitfahrer: [], ts: "2026-10-30T10:00:00Z" });
const glocken = async (id) => (await notificationsRepository.list({ art: "ma", id })).filter((n) => n.an === "ma:" + id);

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  _readFromFuerBank({ "fahrgemeinschaft:handfahrten_ma": "an" });
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  await sSet(FAHRG_KEY, { fahrten: [FAHRT()] });
});

describe("07-B-01 ① · der Handweg läutet die Glocke", () => {
  it("Einsteigen: der Mitfahrer und der Fahrer erfahren es", async () => {
    await fahrgemeinschaftRepository.einsteigen("F-1", { maId: "ma-m", name: "Mia Muster" }, "EL");
    const m = await glocken("ma-m"), f = await glocken("ma-f");
    expect(m.length, "Mitfahrer").toBe(1);
    expect(m[0].text).toMatch(/Muster Süd/);
    expect(m[0].text).toMatch(/05:30/);
    expect(f.length, "Fahrer").toBe(1);
  });

  it("Aussteigen: ebenso, und eine Glocke je Geste", async () => {
    await fahrgemeinschaftRepository.einsteigen("F-1", { maId: "ma-m", name: "Mia Muster" }, "EL");
    _resetDemo();
    await fahrgemeinschaftRepository.aussteigen("F-1", "ma-m", "EL");
    expect((await glocken("ma-m")).length).toBe(1);
    expect((await glocken("ma-f")).length).toBe(1);
  });

  it("ein, aus, WIEDER ein: das zweite « ein » läutet neu (K3-PRÜFER-H, Hinweis 3)", async () => {
    await fahrgemeinschaftRepository.einsteigen("F-1", { maId: "ma-m", name: "Mia Muster" }, "EL");
    await fahrgemeinschaftRepository.aussteigen("F-1", "ma-m", "EL");
    await fahrgemeinschaftRepository.einsteigen("F-1", { maId: "ma-m", name: "Mia Muster" }, "EL");
    const ein = (await glocken("ma-m")).filter((n) => /du fährst mit$/.test(n.titel));
    expect(ein.length, "zwei « ein »-Glocken, nicht eine wiederverwendete").toBe(2);
  });

  it("ohne maId (nur Name) keine Glocke an niemanden erfunden — der Fahrer erfährt es trotzdem", async () => {
    await fahrgemeinschaftRepository.einsteigen("F-1", { maId: null, name: "Gast Muster" }, "EL");
    expect((await glocken("ma-f")).length).toBe(1);
  });
});

describe("07-B-01 ② · die MA-Karte zeigt die Hand-Fahrten", () => {
  it("meineHandFahrten: eigene, kommende, als Fahrer oder Mitfahrer — ohne fremde Namen", async () => {
    const { meineHandFahrten } = await import("../meineFahrten.js");
    const fahrten = [FAHRT(), { ...FAHRT(), id: "F-2", datum: "2026-10-01" },
      { ...FAHRT(), id: "F-3", fahrerId: "ma-x", fahrerName: "X", mitfahrer: [{ maId: "ma-m", name: "Mia Muster" }] },
      { ...FAHRT(), id: "F-4", fahrerId: "ma-x", fahrerName: "X" }];
    const r = meineHandFahrten(fahrten, { maId: "ma-m", name: "Mia Muster" }, "2026-10-30");
    expect(r.map((x) => x.id)).toEqual(["F-3"]);
    expect(r[0]).toEqual({ id: "F-3", datum: TAG, baustelle: "Muster Süd", abfahrtZeit: "05:30", treffpunkt: "Hof Muster", binFahrer: false });
    expect(meineHandFahrten(fahrten, { maId: "ma-f" }, "2026-10-30").map((x) => [x.id, x.binFahrer])).toEqual([["F-1", true]]);
  });

  it("das Panel liest den Handweg und der « keiner »-Satz wartet auf beide Quellen", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    const i = app.indexOf("function MaFahrgemeinschaftPanel("), j = app.indexOf("function MaFahrzeugPanel(");
    const panel = app.slice(i, j);
    expect(panel).toMatch(/fahrgemeinschaftRepository\.liste\(\)/);
    expect(panel).toMatch(/meineHandFahrten\(/);
    expect(panel).toMatch(/data-testid="ma-fg-handfahrt"/);
    expect(panel).toMatch(/!meine\.length&&!hand\.length&&<div className="hint">\{tt\("Aktuell bist du in keiner bestätigten Fahrgemeinschaft\."\)\}/);
  });
});
