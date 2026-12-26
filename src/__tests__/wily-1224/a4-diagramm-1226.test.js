// A4, 26.12.2026 — Ein Diagramm der Stunden : der Auftrag kommt bei der Statistik an, und sie versteht ihn. Eigene Sätze, alles erfunden.
import { it, expect, vi } from "vitest"; import * as A from "./a4-welt-1225.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { statFrage } from "../../lib/assistent/wissen/fragen/statFrage1224.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { mundAmt } = await import("../../modules/assistent/voll1224/mundAmt1225.js"); schalterLeserSetzen(() => KARTE);
const sag = (q, drole = "statistiker") => mundAmt(q, { welt: A.welt, jetzt: A.JETZT, kontext: { drole } });
it.each([
  ["zeichne mir ein diagramm der nachtstunden je monat für dieses jahr", "⇢wi-f35 Nachtstunden je Monat im Jahr 2026"], ["Bitte eine Grafik: alle Stunden monatlich, 2025", "⇢wi-f35 Stunden je Monat im Jahr 2025"], ["ich brauch a schaubild mit de stunden pro baustelle im november", "⇢wi-f35 Stunden je Baustelle im November"],
  ["balkendiagramm schichten im dritten quartal bitte", "⇢wi-f35 Schichten je Monat im 3. Quartal 2026"], ["mal mir eine kurve wie viele stunden wir von märz bis juni hatten", "⇢wi-f35 Stunden je Monat von März 2026 bis Juni 2026"],
])("%s", (q, soll) => expect(sag(q)).toBe(soll));
it("die Statistik liest den Satz : Stunden, Nacht, je Monat, das Jahr", () => {
  for (const [q, was, je, nacht, z] of [["Nachtstunden je Monat im Jahr 2026", "stunden", "monat", true, "2026"], ["Schichten je Monat im 3. Quartal 2026", "schichten", "monat", false, "3. Quartal 2026"], ["Stunden je Baustelle im Jahr 2025", "stunden", "baustelle", false, "2025"]]) {
    const s = statFrage({ text: q, zeit: { heute: "2026-12-25", monate: [] } }); expect(s && [s.massen[0], s.je, !!s.nacht, s.zeiten[0].wort], q).toEqual([was, je, nacht, z]);
  }
});
it("Geld, eine Person und andere Profile bleiben, wo sie sind", () => {
  for (const q of ["diagramm der lohnkosten je monat", "mach eine grafik mit den stunden von cleo", "warum ist die grafik mit den stunden leer"]) expect(String(sag(q) || "")).not.toMatch(/⇢wi-f35 (?:Nacht)?[Ss]tunden je/u);
  expect(String(sag("mach eine grafik der stunden je monat", "unterkunft") || "")).not.toMatch(/wi-f35/u);
});
// Der Zeitraum mit seinem Jahr (Ende Dezember las die Statistik « von März bis Juni » als nächstes Jahr), Tag und Nacht, zwei Jahre, eine Funktion ; und was es einzeln nicht gibt.
const { erkennen } = await import("../../lib/assistent/wissen/fragen/erkennen.js"), { diagrammFrage } = await import("../../modules/assistent/voll1224/diagramm1226.js"), { werteImSatz } = await import("../../modules/assistent/voll1224/werteImSatz1225.js");
const bild = (q) => { const w = werteImSatz(q, { welt: A.welt, jetzt: A.JETZT }); return diagrammFrage(w.s, w, { drole: "statistiker", jetzt: A.JETZT }); };
it.each([["mal mir eine kurve, stunden von märz bis juni", "stunden", "monat", "März 2026 bis Juni 2026"], ["Diagramm der Gesamtstunden, erstes Halbjahr", "stunden", "monat", "Januar 2026 bis Juni 2026"], ["zeig den verlauf der stunden seit juli", "stunden", "monat", "Juli 2026 bis Dezember 2026"], ["die stunden der letzten zwölf Monate als grafik", "stunden", "monat", "2026"], ["schichten je baustelle in diesem monat als schaubild", "schichten", "baustelle", "Dezember 2026"], ["stundenverlauf mit und ohne nacht bitte als grafik", "stunden", null, "2026"], ["stunden 2025 gegen 2026 als diagramm", "stunden", null, "2025"], ["stunden der sicherungsaufsicht je monat als diagramm", "stunden", "monat", "2026"]])("%s", (q, was, je, zeit) => {
  const s = bild(q); expect(s).toMatch(/^⇢wi-f35 /u); const f = statFrage(erkennen(s, { jetzt: A.JETZT }), { baustellen: [], kunden: [], personen: [] }); expect(f && [f.massen[0], f.je, f.zeiten[0].wort], s).toEqual([was, je, zeit]);
});
it.each(["Stell die Stunden pro Kalenderwoche in einem Diagramm dar", "Eine Grafik nur mit den Sonntagsstunden"])("%s : sagt, was es nicht gibt, und bietet, was es gibt", (q) => { const r = bild(q); expect(r.kopf).toMatch(/nicht einzeln/u); for (const c of r.chips) expect(bild(c.frage), c.frage).toMatch(/^⇢wi-f35 /u); });
