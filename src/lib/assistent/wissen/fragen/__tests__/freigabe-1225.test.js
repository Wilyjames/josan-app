// S1 25.12 : « Was muss ich freigeben? » : jeder Topf mit seinem Recht ; zwei Personen in einem Satz. Erfundene Namen.
import { it, expect } from "vitest";
import { refusEhrlich } from "../../../refusRecht1224.js"; import { fragenStellen } from "../index.js"; import { schriftlich } from "../../../gesprochen.js";
import { welt } from "./welt.js";
const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] };
const frag = (drole, t, w = welt()) => fragenStellen(schriftlich(t, W, drole), { drole, person: { name: "Muster Büro" } }, w);
const text = (e) => (e.antwort ? [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n") : (e.refus || {}).text || "");
it("die Verwaltung sieht die Anträge, der Kraftstoff die Tankanfragen, niemand den Topf des anderen", () => {
  const voll = () => { const w = welt(); return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => t[k] || { wert: null, stand: "2026-12-16T09:00:00Z" } }) }; }, v = text(frag("verwaltung", "Was muss ich freigeben?", voll())), k = text(frag("kraftstoff", "Was muss ich freigeben?", voll()));
  expect(v).toContain("Anträge:"); expect(v).not.toContain("Tankanfragen:"); expect(k).toContain("Tankanfragen:"); expect(k).not.toContain("Anträge:");
});
it("ein Topf, der nicht gelesen ist, ist nie « nichts »", () => { const w = welt(), e = frag("verwaltung", "Was muss ich freigeben?", { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (k === "antraege" ? { wert: null, stand: null } : t[k]) }) }); expect(text(e)).not.toMatch(/Anträge: (?:Kein|Nichts)/); });
it("zwei Personen in einem Satz : jede bekommt ihren", () => { const t = text(frag("chefin", "Max und Anna, wo sind die heute?")); expect(t).toContain("Max Muster"); expect(t).toContain("Anna Musterfrau"); expect(t).not.toContain("Wen meinst du"); });
it("ein echtes Nein sagt, wer es weiß, auch bei Jacke und BÜP", () => {
  for (const [t, titel, id] of [["wer hat noch keine winterjacke gekriegt", "Ausgegebene Schutzausrüstung", "pers-f17"], ["kann ben auch büp machen", "Nachweise", "pers-f31"]]) { const e = { refus: { code: "kein_recht", text: `„${titel}“ gehört nicht zu deinem Bereich. Sehen können es: Verwaltung.` }, parameter: { katalog: id } }; expect(refusEhrlich(t, e, { drole: "teamleiter" })).toBe(e); }
});
