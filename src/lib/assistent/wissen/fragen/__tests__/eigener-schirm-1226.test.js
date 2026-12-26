// Z0 26.12 (COORD, w39 und die Rechte davor) : Wily sagt der Person, was IHR Schirm schon zeigt, nicht mehr und nicht weniger. Erfundene Namen.
import { it, expect } from "vitest";
import { frag, text, id, mit } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";

const istWelt = () => { const w = welt(), { conf2, ist, anwesen, durchfuehrung, zeitbefunde } = w.fragen.lohnPruefung.wert; return { ...w, fragen: { ...w.fragen, lohnPruefung: undefined, istPruefung: { stand: w.fragen.lohnPruefung.stand, wert: { conf2: conf2 || {}, ist: ist || {}, anwesen: anwesen || {}, durchfuehrung: durchfuehrung || {}, zeitbefunde: zeitbefunde || {} } } } }; };
it("die Einsatzleitung hört, welche Ist-Zeiten fehlen : dieselbe Zahl wie der Lohn, ohne dessen Quelle", () => {
  const s = "Wer hat seinen Stundenzettel für diese Woche noch nicht abgegeben?", a = frag("einsatzleiter", s, istWelt()), b = frag("lohn", s); expect(id(a)).toBe("lohn-f4"); expect(a.refus).toBeNull(); expect(a.antwort.kopf).toBe(b.antwort.kopf); expect(a.antwort.gemessen).toBe(true); expect(a.antwort.ziel).toEqual({ view: "durchfuehrung" }); expect(JSON.stringify(a)).not.toContain("lohnauto");
  expect(frag("fuhrpark", s).refus.code).toBe("kein_recht"); expect(frag("einsatzleiter", "Welchen Stundenlohn hat Max Muster?").refus.code).toBe("kein_recht");
});
it("ihre fehlenden Leistungsnachweise wie im Baustellen-Postfach ; die Unterschrift zeigt ihr Schirm nicht, also sagt Wily, wer sie sieht", () => {
  const a = frag("einsatzleiter", "Welche Leistungsnachweise fehlen mir noch?"); expect(id(a)).toBe("ln-f1"); expect(text(a)).toContain("Baustellen-Postfach"); expect(a.antwort.ziel).toEqual({ view: "postfach" });
  const u = frag("einsatzleiter", "Welche Unterschriften vom Kunden fehlen noch?"); expect(u.refus.code).toBe("kein_recht"); expect(u.refus.text).toContain("LN-Management");
});
it("das QM hört die Arbeitsunfälle aus seinem Register, nie aus dem Verbandbuch", () => {
  const nk = (o) => ({ id: "n1", nummer: "NK-1", status: "bewertet", titel: "Arbeitsunfall — Ursache klären", herkunft: "ereignis", herkunftRef: "arbeitsunfall:u1", ziel: { art: "baustelle", id: "Bahnhof Muster", bezeichnung: "Bahnhof Muster" }, ...o });
  const a = frag("qm", "Hatten wir einen Arbeitsunfall?", { ...welt(), abweichungen: [nk({}), nk({ id: "n2", herkunftRef: "kontrolle:9" })] }); expect(text(a)).toContain("steht 1 Arbeitsunfall, 1 noch nicht abgeschlossen"); expect(text(a)).toContain("Bahnhof Muster"); expect(a.antwort.quelle).toContain("Register der Abweichungen");
  const leer = frag("qm", "Hatten wir einen Arbeitsunfall?", { ...welt(), abweichungen: [] }); expect(leer.refus.code).toBe("kein_recht"); expect(leer.refus.text).toContain("In den Abweichungen steht kein Arbeitsunfall");
  expect(frag("einsatzleiter", "Hatten wir einen Arbeitsunfall?").refus.code).toBe("kein_recht"); expect(mit).toBeTruthy();
});
it("wer sich nicht abgemeldet hat und wer früher ging : aus den gemeldeten Zeiten, nie geraten", () => {
  const w = istWelt(), P = w.fragen.istPruefung.wert, id0 = Object.keys(P.ist).find((k) => P.ist[k] && P.ist[k].von && P.ist[k].bis); expect(id0).toBeTruthy();
  const mitIst = (z) => ({ ...w, fragen: { ...w.fragen, istPruefung: { ...w.fragen.istPruefung, wert: { ...P, ist: { ...P.ist, [id0]: { ...P.ist[id0], ...z } } } } } });
  const alle = text(frag("einsatzleiter", "⇢lohn-f4 Wer hat diesen Monat früher Feierabend gemacht als geplant?", mitIst({ bis: "09:00" }))); expect(alle).toContain("früher aufgehört als geplant"); expect(alle).toContain("Ende 09:00 statt");
  expect(text(frag("einsatzleiter", "⇢lohn-f4 Wer hat diesen Monat vergessen sich auszustempeln?", mitIst({ bis: "" })))).toMatch(/kein Ende|kann ich deshalb nicht sagen/u);
  const ohne = { ...w, fragen: { ...w.fragen, istPruefung: { ...w.fragen.istPruefung, wert: { ...P, ist: {} } } } }; expect(text(frag("einsatzleiter", "⇢lohn-f4 Wer hat diesen Monat vergessen sich auszustempeln?", ohne))).toContain("ist eine Zeit gemeldet");
});
