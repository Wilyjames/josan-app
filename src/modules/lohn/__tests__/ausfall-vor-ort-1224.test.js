// Z4 · 24.12.2026 — lohn:ausfall_vor_ort_1224. Inventé, montants à la main : 07:00-15:30 = 8 h nettes, VMA 8 € dès 8 h.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { emptyBlock, packWeek, unpackWeek, weekEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { normSd } from "../../../lib/lohn.js";
import { leereZeile } from "../../einsatzsteuerung/logic.js";
import { ortSchreiben } from "../../einsatzsteuerung/ausfallOrtSchreiben.js";
import { AUSFALL_ORT_SCHALTER } from "../../../lib/ausfallVorOrt1224.js";
import { berechneLohnMonat } from "../logic.js";

const LEUTE = [["m1", "Hanna Beispiel"], ["m2", "Ivo Muster"]].map(([id, name]) => ({ id, name, vertrag: "vollzeit_168", eintritt: "2024-01-01" }));
const sd = normSd({ mitarbeiter: LEUTE, loehne: { m1: { std: 15 }, m2: { std: 15 } }, vma: { modus: "auszahlung", satz: 8, schwelle: 8 } });
const woche = (je = null, status = "Ausfallschicht bezahlt") => {
  const b = emptyBlock(); b.pers = LEUTE.map((p) => { const z = leereZeile(); z.perDay[0] = { ...z.perDay[0], funktion: "100 SI", gemeldet: p.name, maId: p.id }; return z; });
  Object.assign(b.days[0], { uhrzeit: "07:00-15:30", sid: "s1", status }); b.titles[0] = "Musterstadt Gbf";
  if (je) ortSchreiben(b.days[0], je);
  return unpackWeek(packWeek({ tag: "04.01-10.01.27", monday: "2027-01-03T23:00:00.000Z", blocks: [b] }));
};
const lohn = (w) => { const e = weekEinsaetze(w, sd).map((x) => ({ ...x, date: dayDate(w.monday, x.tag) })); return berechneLohnMonat({ einsaetze: e, sd, konfig: { nurBestaetigt: false }, monat: "2027-01" }).rows; };
const vma = (w) => lohn(w).map((A) => A.vma);

describe("Ausfall payé : le VMA dépend de « War vor Ort »", () => {
  beforeEach(() => schalterLeserSetzen(() => ({ [AUSFALL_ORT_SCHALTER]: "an" }))); afterEach(() => schalterLeserSetzen(null));
  it("sans réponse : 8 € comme avant, et la ligne dit que la réponse manque", () => { const r = lohn(woche()); expect(r.map((A) => A.vma)).toEqual([8, 8]); expect(r[0].vmaAusfall[0]).toMatchObject({ tag: "2027-01-04", vorher: 8, nachher: 8, offen: true }); });
  it("pas venue : 0 € ; l'autre personne garde 8 € ; le Brutto ne bouge pas (8 × 15 = 120 €)", () => { const r = lohn(woche({ m1: "nein" })); expect(r.map((A) => A.vma)).toEqual([0, 8]); expect(r.map((A) => A.brutto)).toEqual([120, 120]); expect(r[0].vmaAusfall[0]).toMatchObject({ vorher: 8, nachher: 0, offen: false }); });
  it("sur place de 06:30 à 15:00 (8 h nettes) : 8 € ; de 06:30 à 10:00 : 0 €", () => expect(vma(woche({ m1: "06:30-15:00", m2: "06:30-10:00" }))).toEqual([8, 0]));
  it("la réponse survit à l'écriture de la semaine, et ne suit pas une autre Schicht", () => { const w = woche({ m1: "nein" }); w.blocks[0].days[0].sid = "s2"; expect(vma(w)).toEqual([8, 8]); });
  it("un jour normal ne pose pas la question", () => expect(lohn(woche({ m1: "nein" }, "Erfolgreich"))[0]).toMatchObject({ vma: 8 }));
  it("AUS : comme avant, même avec une réponse gardée", () => { schalterLeserSetzen(null); const r = lohn(woche({ m1: "nein" })); expect(r[0].vma).toBe(8); expect(r[0]).not.toHaveProperty("vmaAusfall"); });
});
