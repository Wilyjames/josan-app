// ============================================================
//  EXT-09 · 28.10.2026 — URLAUB GENEHMIGT → DER LOHN-MONAT ZEIGT DIE BEZAHLTE
//  ABWESENHEIT GENAU EINMAL.
//
//  Die Kette über die echten Türen, auf dem Magasin im Speicher:
//  MA reicht ein (abwesenheitTor.erfassen) → Dispo entscheidet
//  (abwesenheitTor.entscheiden) → kategorienAusDaten (die einzige Brücke
//  Antrag → Lohn, wie LohnBereich.jsx sie baut) → berechneLohnMonat.
//  Gezählt wird der Lohn-Monat, nicht ein Zwischenwert.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor } from "../repository.js";
import { kategorienAusDaten } from "../../lohn/nachweis.js";
import { berechneLohnMonat } from "../../lohn/logic.js";
import { namensSchluessel } from "../../../lib/format.js";

const MA = { id: "P-E9", name: "Ext Neun", vertrag: "vollzeit_168" };
const SD = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } };
const schreibe = async (l) => { await sSet("state:antraege", l); return true; };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

/** Der Lohn-Monat, so gebaut wie LohnBereich.jsx#kategorienJeMaFuer. */
async function lohnMonat(monat) {
  const antraege = await sGet("state:antraege", []);
  const map = new Map();
  for (const ma of SD.mitarbeiter) {
    const kats = kategorienAusDaten({ monat, ma, antraege, schulungen: [], feiertage: [], einsaetze: [], sd: SD });
    if (kats.length) map.set(namensSchluessel(ma.name), kats);
  }
  const res = berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, ist: {}, monat, kategorienJeMa: map });
  const zeilen = res.rows.filter((r) => namensSchluessel(r.name) === namensSchluessel(MA.name));
  return { zeilen, urlaubTage: [...map.values()].flat().filter((k) => k.kuerzel === "Urlaub").map((k) => k.datum) };
}

async function einreichen(id, von, bis) {
  const neu = { id, typ: "urlaub", name: MA.name, maId: MA.id, status: "eingereicht",
    erstellt: "2026-05-20T08:00:00.000Z", von, bis };
  const r = await abwesenheitTor.erfassen({ neu, schreibe });
  expect(r.ok).toBe(true);
}
const entscheide = (id, status, grund = null) => abwesenheitTor.entscheiden({ id, status, grund, schreibe });

describe("EXT-09 · Urlaub genehmigt → Lohn-Monat genau einmal", () => {
  it("① eingereicht zahlt nichts; genehmigt (Di+Mi) zahlt 16 h × 15 € = 240 € auf EINER Zeile", async () => {
    await einreichen("U1", "2026-06-02", "2026-06-03");
    let l = await lohnMonat("2026-06");
    expect(l.zeilen.reduce((s, z) => s + (z.katStunden || 0), 0), "ein offener Antrag zahlt nichts").toBe(0);
    await entscheide("U1", "genehmigt");
    l = await lohnMonat("2026-06");
    expect(l.zeilen).toHaveLength(1);
    expect(l.urlaubTage).toEqual(["2026-06-02", "2026-06-03"]);
    expect(l.zeilen[0].katStunden).toBe(16);
    expect(l.zeilen[0].katBetrag).toBe(240);
  });

  it("② der zweite Klick auf „genehmigt“ ist keine zweite Abwesenheit", async () => {
    await einreichen("U2", "2026-06-02", "2026-06-03");
    await entscheide("U2", "genehmigt");
    const zweiter = await entscheide("U2", "genehmigt");
    expect(zweiter.unveraendert).toBe(true);
    expect((await sGet("state:antraege", [])).filter((a) => a.id === "U2")).toHaveLength(1);
    const l = await lohnMonat("2026-06");
    expect(l.zeilen[0].katStunden).toBe(16);
  });

  it("③ ein zweiter Antrag auf denselben Tagen wird an der Tür abgewiesen — der Monat zahlt weiter 16 h", async () => {
    await einreichen("U3", "2026-06-02", "2026-06-03");
    await entscheide("U3", "genehmigt");
    const neu = { id: "U3b", typ: "urlaub", name: MA.name, maId: MA.id, status: "eingereicht", von: "2026-06-03", bis: "2026-06-03" };
    const r = await abwesenheitTor.erfassen({ neu, schreibe });
    expect(r.ok).toBe(false);
    expect(r.konflikt).toBeTruthy();
    expect((await lohnMonat("2026-06")).zeilen[0].katStunden).toBe(16);
  });

  it("④ über den Monatswechsel: jeder Tag in SEINEM Monat, keiner doppelt (Di 30.06 + Mi 01.07)", async () => {
    await einreichen("U4", "2026-06-30", "2026-07-01");
    await entscheide("U4", "genehmigt");
    const juni = await lohnMonat("2026-06"), juli = await lohnMonat("2026-07");
    expect(juni.urlaubTage).toEqual(["2026-06-30"]);
    expect(juli.urlaubTage).toEqual(["2026-07-01"]);
    expect(juni.zeilen[0].katBetrag + juli.zeilen[0].katBetrag).toBe(240);
  });

  it("⑤ storniert zahlt nichts mehr; erneut genehmigt zahlt wieder genau einmal", async () => {
    await einreichen("U5", "2026-06-02", "2026-06-02");
    await entscheide("U5", "genehmigt");
    await entscheide("U5", "storniert", "Projekt verschoben");
    expect((await lohnMonat("2026-06")).urlaubTage).toEqual([]);
    await entscheide("U5", "genehmigt");
    const l = await lohnMonat("2026-06");
    expect(l.urlaubTage).toEqual(["2026-06-02"]);
    expect(l.zeilen[0].katStunden).toBe(8);
  });

  it("⑥ abgelehnt zahlt nichts", async () => {
    await einreichen("U6", "2026-06-02", "2026-06-02");
    await entscheide("U6", "abgelehnt", "Besetzung zu knapp");
    expect((await lohnMonat("2026-06")).urlaubTage).toEqual([]);
  });
});
