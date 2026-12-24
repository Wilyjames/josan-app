// S5 · 24.12.2026 — « Wer bist du? » : ein Satz, fünf passende Fragen, dann alles. Jede Frage wird wirklich verstanden.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { wissenStellen, domaenenFuer } from "../../lib/assistent/wissen/stellen.js";
import { formulieren } from "../../lib/assistent/formulierung.js";
import { SMART_KATALOG } from "../../lib/smart/katalog.js"; import { schriftlich } from "../../lib/assistent/gesprochen.js";
import { frageStellen } from "../../lib/assistent/faktenraum.js";
const KARTE = { "josan:wissen_voll_1213": "an", "josan:zwilling_eins_1223": "an" };
beforeAll(() => { schalterLeserSetzen(() => KARTE); _readFromFuerBank(KARTE); }); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
const PROFILE = ["chefin", "master", "einsatzleiter", "teamleiter", "verwaltung", "lohn", "lnb", "qm", "fuhrpark", "kraftstoff", "material", "unterkunft", "fahrgemeinschaft", "projektmanager", "statistiker"];
const ktx = (d) => (d ? { drole: d, person: { name: "Muster Anna" } } : { drole: null, person: { name: "Muster Anna", maId: "m1" } });
describe("Wily stellt sich vor", () => {
  it.each([...PROFILE, null])("%s : ein Satz, fünf Fragen seines Bereichs, « Alles, was ich kann »", (d) => {
    const a = wissenStellen("Wer bist du?", ktx(d), {}).antwort;
    expect(a.kopf).toBe("Ich bin Wily. Frag mich etwas, oder sag mir, was ich tun soll."); expect(a.zeilen).toEqual([]);
    expect(a.vorschlaege).toHaveLength(6); expect(a.vorschlaege.at(-1)).toMatchObject({ text: "Alles, was ich kann", ersetzen: "Was kannst du alles?" });
    if (d) { const erlaubt = domaenenFuer(ktx(d)).map((x) => x.beispiel); for (const v of a.vorschlaege.slice(0, 5)) expect(erlaubt, `${d}: ${v.text}`).toContain(v.text); }
    const katalog = SMART_KATALOG.filter((k) => k.domaene === "mitarbeiter").map((k) => k.satz);
    for (const v of a.vorschlaege.slice(0, 5)) { if (!d) { expect(katalog, v.text).toContain(v.text); continue; } if (/^⇢/.test(schriftlich(v.ersetzen, null, d) || "")) continue; /* geschriebener Weg der App */ const r = frageStellen(v.ersetzen, ktx(d), {}); expect([r.erkannt, r.refus || null], `${d}: ${v.text}`).toEqual([true, null]); }
  });
  it("« Wo ist mein Treffpunkt? » geht an die eigene Schicht, nie an die Fahrten der Firma", () => { for (const q of ["Wo ist mein Treffpunkt?", "Wo ist morgen der Treffpunkt?", "Wo treffen wir uns morgen?"]) expect(schriftlich(q, null, null), q).toMatch(/^⇢ma-f2/); });
  it("alles : nach Themen, höchstens zehn Zeilen, ohne innere Wörter", () => {
    const a = wissenStellen("Was kannst du alles?", ktx("chefin"), {}).antwort;
    expect(a.zeilen.length).toBeGreaterThan(5); expect(a.zeilen.length).toBeLessThanOrEqual(10);
    expect(JSON.stringify(a)).not.toMatch(/V2|Regelkreis|Zwilling|Verdikt|Kette|Regler/);
  });
  it("die Fragen sind Knöpfe unter « Zum Beispiel »", () => { const f = formulieren(wissenStellen("Wer bist du?", ktx("chefin"), {}), "de"); expect(f.vorschlagTitel).toBe("Zum Beispiel"); expect(f.vorschlaege).toHaveLength(6); });
});
