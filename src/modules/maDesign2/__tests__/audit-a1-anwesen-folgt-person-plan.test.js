// AUDIT A1 (30.11.2026) — SOUPÇON 6, mesuré : la présence (`state:anwesen`) est rangée sous la CASE
// (`${weekTag}_${bi}_${d}_${pi}`). Sous zeitbefund:anwesen_folgt_person_1121 (« an » en prod), le Zeitbefund ne rend
// une entrée qu'à la personne qu'elle nomme (`anwesenGehoertZu`, zeitbefund/adapter.js) ; le Plan MA de la palette,
// lui, lisait `anwesen[e.id]` tel quel (Plan.jsx:553, :684 ; planGesten.js:104). Un poste réattribué reprenait donc
// l'état de l'ancien occupant : « Vor Ort ✓ 07:12 », l'heure d'arrivée gardée au prochain appui, le motif d'absence
// reconduit dans la Sakra-Meldung. Données inventées.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const meldungen = [];
vi.mock("../../durchfuehrung/repository.js", () => ({ durchfuehrungRepository: { sakraMeldung: async (x) => { meldungen.push(x); return { ok: true }; } } }));
const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
const { ANWESEN_FOLGT_PERSON_SCHALTER } = await import("../../zeitbefund/adapter.js");
const { sakraMelden, anwesenVon } = await import("../plan/planGesten.js");

const AN = () => schalterLeserSetzen(() => ({ [ANWESEN_FOLGT_PERSON_SCHALTER]: "an" }));
afterEach(() => { schalterLeserSetzen(null); meldungen.length = 0; });

const WEEK = { tag: "30.11-06.12.26", monday: "2026-11-30T00:00:00.000Z" };
const K2 = { id: "30.11-06.12.26_0_2_1", name: "Neuer Kollege", maId: "ma-neu", pi: 1, block: 0, tag: 2 };
const ALT = { st: "abwesend", grund: "Krank (erfunden)", ts: "2026-12-02T06:10:00.000Z", name: "Alter Kollege" };

describe("AUDIT A1 · soupçon 6 — la présence suit la personne dans le Plan MA", () => {
  it("Sakra-Meldung (planGesten.js:104) : le motif et le « vorher » de l'ancien occupant ne passent pas au nouveau", async () => {
    AN();
    const gesetzt = [];
    sakraMelden({ e: { baustelle: "Baustelle Erfunden" }, k2: K2, s: "abwesend", d: 2, dd: new Date("2026-12-02"), week: WEEK, name: "Sakra Erfunden",
      anwesen: { [K2.id]: ALT }, mutiereAnwesen: async (id, wert) => { gesetzt.push(wert); } });
    await Promise.resolve();
    expect(gesetzt[0].grund).toBe(null);            // ROUGE avant correctif : « Krank (erfunden) » de l'ancien occupant
    expect(meldungen[0].vorher).toBeFalsy();        // ROUGE avant correctif : l'entrée de l'ancien occupant
  });

  it("témoin : la même entrée, à son occupant (ou clé AUS), est reconduite comme avant", async () => {
    AN();
    const gesetzt = [];
    sakraMelden({ e: { baustelle: "Baustelle Erfunden" }, k2: { ...K2, name: "Alter Kollege", maId: "ma-alt" }, s: "abwesend", d: 2, dd: null, week: WEEK,
      name: "Sakra Erfunden", anwesen: { [K2.id]: ALT }, mutiereAnwesen: async (id, wert) => { gesetzt.push(wert); } });
    schalterLeserSetzen(null);
    sakraMelden({ e: { baustelle: "Baustelle Erfunden" }, k2: K2, s: "abwesend", d: 2, dd: null, week: WEEK,
      name: "Sakra Erfunden", anwesen: { [K2.id]: ALT }, mutiereAnwesen: async (id, wert) => { gesetzt.push(wert); } });
    expect(gesetzt.map((w) => w.grund)).toEqual(["Krank (erfunden)", "Krank (erfunden)"]);
  });

  it("anwesenVon : l'entrée d'un autre est tue sous la clé ; l'écho local d'une Meldung Sakra (von: sakra) reste lu", () => {
    AN();
    expect(anwesenVon({ [K2.id]: ALT }, K2)).toBeUndefined();
    expect(anwesenVon({ [K2.id]: { ...ALT, name: "Neuer Kollege" } }, K2)).toEqual({ ...ALT, name: "Neuer Kollege" });
    expect(anwesenVon({ [K2.id]: "anwesend" }, K2)).toBe("anwesend");   // ancienne forme, sans nom
    const echo = { st: "anwesend", ts: "x", name: "Sakra Erfunden", von: "sakra" };
    expect(anwesenVon({ [K2.id]: echo }, K2)).toBe(echo);
    schalterLeserSetzen(null);
    expect(anwesenVon({ [K2.id]: ALT }, K2)).toBe(ALT);
    expect(anwesenVon(null, K2)).toBeUndefined();
  });

  it("Plan.jsx (l.553 « Unterwegs / Vor Ort / Feierabend », l.684 « Team melden ») lit par la même porte", () => {
    const src = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/anwesen\[e\.id\]/);     // ROUGE avant correctif
    expect(src).not.toMatch(/anwesen\[k2\.id\]/);    // ROUGE avant correctif
    expect(src).toMatch(/const anw = anwesenVon\(anwesen, e\);/);
    expect(src).toMatch(/const a2 = anwesenVon\(anwesen, k2\);/);
  });
});
