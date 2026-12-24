// MA-2 · 24.12.2026 — eine Person geht, eine andere mit demselben Namen bleibt : der Mitarbeiter-Verlauf und die Firmenkosten.
// Die Wahrheit ist dieselbe Welt mit zwei verschiedenen Namen. Alle Namen und Beträge sind erfunden.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { mitarbeiterEntfernen } from "../../../lib/stammdaten.js";
import { lohnMonatKonfig } from "../lohnMonatQuelle.js";
import { lohnMonatZeileRechner } from "../lohnMonatRezept.js";
import { maVerlauf, maMonatDetail } from "../logic.js";
import { lohnVerlaufOptionen, lohnVerlaufSicht, lohnVerlaufTrifft } from "../lohnGruppeZeile.js";
import { firmenSeaue } from "../../statistik/firmenkosten.js";

const AN = { "lohn:gruppe_maid_1122": "an", "lohn:austritt_abwesenheit_1223": "an", "lohn:nach_austritt_unbezahlt_1223": "an" };
beforeAll(() => _readFromFuerBank(AN)); afterAll(() => _readFromFuerBank({}));
const M = "2026-12", G = "Erfunden Gleich", konfig = lohnMonatKonfig({ nurBestaetigt: false }, null);
const einsatz = (name, maId, iso, bis) => { const d = new Date(iso + "T00:00:00"), wd = (d.getDay() + 6) % 7, mo = new Date(d); mo.setDate(d.getDate() - wd);
  return { id: `${maId || "ohne"}-${iso}`, name, maId, funktion: "100 SI", von: "08:00", bis, net: netMinutes("08:00", bis, d), date: d, monday: new Date(Date.UTC(mo.getFullYear(), mo.getMonth(), mo.getDate())).toISOString(), tag: wd, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "B" }; };
/** p-1 geht am 18.12., p-2 bleibt. `nummern: false` : die Einträge von p-2 tragen keine Nummer. */
function welt(nameGeht, nameBleibt, { nummern = true } = {}) {
  let sd = normSd({ mitarbeiter: [{ id: "p-1", name: nameGeht, vertrag: "vollzeit_168", eintritt: "2024-01-01" }, { id: "p-2", name: nameBleibt, vertrag: "vollzeit_168", eintritt: "2024-01-01" }], loehne: { "p-1": { std: 16 }, "p-2": { std: 21 } }, funktionsZusaetze: {}, zuschlaege: { feiertage: ["2026-12-25"] } });
  sd = mitarbeiterEntfernen(sd, sd.mitarbeiter.findIndex((m) => m.id === "p-1"), "2026-12-18");
  const id2 = nummern ? "p-2" : "";
  return { sd, einsaetze: [einsatz(nameGeht, "p-1", "2026-12-01", "18:00"), einsatz(nameGeht, "p-1", "2026-12-02", "18:00"), einsatz(nameBleibt, id2, "2026-12-03", "16:00")],
    antraege: [{ id: "u1", typ: "urlaub", status: "genehmigt", name: nameGeht, maId: "p-1", von: "2026-12-14", bis: "2026-12-16" }, { id: "u2", typ: "urlaub", status: "genehmigt", name: nameBleibt, ...(nummern ? { maId: "p-2" } : {}), von: "2026-12-07", bis: "2026-12-08" }] };
}
function verlauf({ sd, einsaetze }) {
  const wahl = lohnVerlaufOptionen(sd, sd.mitarbeiter)[0], S = lohnVerlaufSicht({ sd, einsaetze, wahl }), q = { einsaetze: S.einsaetze, sd: S.sd, konfig, ist: {}, name: wahl.name };
  const det = maMonatDetail({ ...q, monat: M }), z = lohnMonatZeileRechner({ ma: S.ma, einsaetze, sd, konfig })(M);
  return { S, bild: { zeilen: maVerlauf({ ...q, periode: "monat" }).rows.map((r) => [r.n, Math.round(r.brutto * 100)]), tage: det.map((e) => [e.id, e.maId]), lohnZeile: z && [z.maId, Math.round(z.brutto * 100)] } };
}
const kosten = (w) => Math.round(firmenSeaue({ geld: null, sd: w.sd, einsaetze: w.einsaetze, antraege: w.antraege, periode: "monat", anker: "2026-12-15" }).kategorien * 100);

describe("Verlauf der aktiven Person", () => {
  it("nur ihre Schichten : wie mit zwei verschiedenen Namen", () => {
    const wahr = verlauf(welt("Erfunden Geht", "Erfunden Bleibt")).bild; expect(wahr.tage).toEqual([["p-2-2026-12-03", "p-2"]]);
    expect(verlauf(welt(G, G)).bild).toEqual(wahr);
  });
  it("ihre Schichten ohne Nummer bleiben bei ihr", () => {
    const b = verlauf(welt(G, G, { nummern: false })).bild; expect(b.tage.map((t) => t[0])).toEqual(["ohne-2026-12-03"]);
  });
  it("Abzüge : der Vorschuss der ausgetretenen zählt nicht, ihrer und einer ohne Nummer schon", () => {
    const { S } = verlauf(welt(G, G)), t = (r) => lohnVerlaufTrifft(S, { name: G, ...r }, "name");
    expect([t({ mitarbeiterId: "p-1" }), t({ maId: "p-1" }), t({ mitarbeiterId: "p-2" }), t({ maId: "p-2" }), t({})]).toEqual([false, false, true, true, true]);
  });
  it("zwei aktive mit gleichem Namen : der Vorschuss (`mitarbeiterId`) steht im Verlauf SEINER Person", () => {
    const sd = normSd({ mitarbeiter: [{ id: "p-1", name: G }, { id: "p-2", name: G }] }), S = lohnVerlaufSicht({ sd, einsaetze: [], wahl: lohnVerlaufOptionen(sd, sd.mitarbeiter)[1] });
    expect(["p-1", "p-2", null].map((id) => lohnVerlaufTrifft(S, { name: G, mitarbeiterId: id }, "name"))).toEqual([false, true, false]);
  });
});
describe("Firmenkosten", () => {
  it("der Urlaub beider zählt, jeder zu seinem Satz : wie mit zwei verschiedenen Namen", () => {
    const wahr = kosten(welt("Erfunden Geht", "Erfunden Bleibt")); expect(wahr).toBeGreaterThan(0);
    expect(kosten(welt(G, G))).toBe(wahr); expect(kosten(welt(G, G, { nummern: false }))).toBe(wahr);
  });
});
