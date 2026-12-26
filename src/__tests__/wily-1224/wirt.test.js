// S5 · 24.12.2026 — der Wirt um AssistentFrage (Bildschirm « Wily ») : was er bekommt, und wann eine Frage weggeht.
import { describe, it, expect } from "vitest"; import fs from "node:fs";
import { antwortFuer, neueFrage } from "../../modules/assistent/wirt1224.js"; import { WARTET } from "../../modules/planspielFassung/josan/kopf.js";
const f = (text) => ({ art: "antwort", saetze: [{ text, kopf: true }, { text: "mehr" }] });
describe("der Wirt", () => {
  it("hört die Antwort, nicht die Eröffnung und nicht das Warten", () => {
    for (const x of [[], [{ id: "a0", text: "x", f: f("Heute"), briefing: true }], [{ id: "a1", text: "Wer?", f: null }], [{ id: "a1", text: "Wer?", f: WARTET }]]) expect(antwortFuer(x)).toBe(null);
    expect(antwortFuer([{ id: "a1", text: "Wer?", f: f("Muster Anna.") }])).toEqual({ id: "a1", frage: "Wer?", art: "antwort", text: "Muster Anna.", befehl: false });
    expect(antwortFuer([{ id: "a2", text: "Tu das", befehl: { titel: "Im Plan vorbereiten" } }])).toMatchObject({ art: "auftrag", text: "Im Plan vorbereiten", befehl: true });
  });
  it("jede Frage geht einmal weg, dieselbe mit neuem t noch einmal", () => {
    expect(neueFrage({ text: " Wer bist du? ", t: 1 }, null)).toEqual({ text: "Wer bist du?", marke: "1" }); expect(neueFrage({ text: "Wer bist du?", t: 1 }, "1")).toBe(null); expect(neueFrage({ text: "Wer bist du?", t: 2 }, "1").marke).toBe("2");
    for (const x of [null, {}, { text: " " }]) expect(neueFrage(x, null)).toBe(null);
    expect(neueFrage({ text: "Tu das", t: 3, entwurfId: "e1" }, "2")).toEqual({ text: "Tu das", marke: "3", entwurfId: "e1" });
  });
  it("ohne Angaben bleibt der Schirm von heute", () => { const s = fs.readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8"); expect(s).toContain("ohneKopf = false, ohneReiter = false, ohneBriefing = false, startFrage = null, onAntwort = null, reiter: reiterWirt = null, onReiter = null, ohneKi: ohneKiKnopf = false"); });
  it("« ganzerFaden » : kein Weg legt mehr nur die letzte Antwort hin, und ohne die Angabe zählt weiter `gross`", () => { const s = fs.readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8"); expect(s).toMatch(/ganzerFaden = false, (?:mitReitern = false [^,]*(?:,[^=]*?)?, )?klassen = null/); expect(s).toContain("viel = gross || ganzerFaden"); expect(s).not.toMatch(/gross \? \[\.\.\.|\(gross \? alt/); expect(s).not.toMatch(/setFaden\(\[/); });
  it("die Seite des Planspiels und die Stadt nennen den Assistenten « Wily »", () => { const P = "public/planspiel-fassung/"; for (const d of fs.readdirSync(P).filter((x) => x.endsWith(".js"))) expect(fs.readFileSync(P + d, "utf8"), d).not.toMatch(/"assistent", ?"Josan"|"Josan fragen"|fenster\('Josan'|Josan bucht/); });
});
