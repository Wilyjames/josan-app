// Z0 26.12.2026 (défauts vus en production, ordre de COORD) : ① « nächste Woche Freitag », dit un jeudi, préparait un congé pour le lendemain ; ② « Zu „Nachtdienst“ finde ich in der App nichts » avant une réponse juste. Noms inventés.
import { describe, it, expect, beforeAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { lies, laden, firmaSetzen, KARTE } from "./_lies1225.js";
import { tagDerWoche, kommenderTag } from "../../modules/assistent/voll1224/tagDerWoche1226.js"; import { fremdesWort } from "../../modules/assistent/voll1224/fremdWort1225.js"; import { schriftdeutsch } from "../../modules/assistent/voll1224/klartextWorte.js";
import { fragenTuerLaden } from "../../lib/assistent/wissen/fragen/tuer.js";
await fragenTuerLaden();   // A5 26.12 : der Wortschatz kommt mit dem Katalog, wie in der App kurz nach dem Feld
const K = { ...KARTE, "josan:wissen_voll_1213": "an" }; beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); }, 60000);
const WT = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], de = (d) => d.toISOString().slice(0, 10).split("-").reverse().join(".");
describe("der Tag der genannten Woche", () => {
  it("jeder Wochentag, an jedem Tag gesagt, auch über Neujahr und kurz vor Mitternacht", () => {
    for (let k = 0; k < 14; k += 1) for (const uhr of ["00:20", "09:00", "23:40"]) {
      const tag = new Date(Date.UTC(2026, 11, 20 + k, 12)), jetzt = new Date(`${tag.toISOString().slice(0, 10)}T${uhr}:00+01:00`), h = (tag.getUTCDay() + 6) % 7;
      WT.forEach((w, i) => {
        const nach = (n) => de(new Date(+tag + n * 864e5)), W = w[0].toUpperCase() + w.slice(1);
        for (const s of [`nächste woche ${w}`, `nächste Woche am ${W}`, `am ${w} nächste woche`, `${W} in der nächsten Woche`, `kommende woche ${w}`]) expect(`${uhr} ${de(tag)} ${tagDerWoche(`ich brauch ${s} frei`, jetzt)}`).toBe(`${uhr} ${de(tag)} ich brauch am ${nach(7 - h + i)} frei`);
        expect(tagDerWoche(`übernächste woche ${w} frei`, jetzt)).toBe(`am ${nach(14 - h + i)} frei`); expect(kommenderTag(`ich brauch kommenden ${w} frei`, jetzt)).toBe(`ich brauch am ${nach(((i - h + 7) % 7) || 7)} frei`);
      });
    }
  });
  it("was keine Woche nennt, zwei Tage nennt oder schon eine Nummer trägt, bleibt", () => { const j = new Date("2026-12-24T09:00:00+01:00"); for (const s of ["am freitag frei", "nächste woche montag bis freitag urlaub", "nächste woche frei", "⇢ma-f1 nächste woche freitag"]) { expect(tagDerWoche(s, j)).toBeNull(); expect(kommenderTag(s, j)).toBeNull(); } expect(tagDerWoche("muss ich nächste woche freitag arbeiten", j, true)).toBeNull(); });
  const KARTEN = [["mitarbeiter", (w) => `ich brauch ${w} frei`], ["mitarbeiter", (w) => `ich bin ${w} krank`], ["mitarbeiter", (w) => `tausch ${w} mit linus`], ["mitarbeiter", (w) => `ich komme ${w} 30 minuten später`], ["mitarbeiter", (w) => `${w} kann ich nicht arbeiten`], ["mitarbeiter", (w) => `ich kann ${w} nicht kommen, bin beim arzt`],
    ["einsatzleiter", (w) => `setz piet ${w} in testdorf ein`], ["einsatzleiter", (w) => `nimm cleo ${w} aus dem plan`], ["einsatzleiter", (w) => `cleo ist ${w} krank`], ["einsatzleiter", (w) => `cleo fängt ${w} erst um 9 an`], ["verwaltung", (w) => `trag für arvid ${w} urlaub ein`], ["einsatzleiter", (w) => `wer arbeitet ${w}`]];
  for (const [p, f] of KARTEN) for (const [w, d] of [["nächste woche freitag", "01.01."], ["am freitag nächste woche", "01.01."], ["kommenden donnerstag", "31.12."]]) it(`${p} : ${f(w)}`, () => { const r = lies(f(w), p), t = r.art === "karte" ? r.satz || r.text : `${r.text} ${r.voll}`; expect(t).toContain(d); expect(t).not.toMatch(/2[45]\.12\./); });   // gesagt am Donnerstag, 24.12.2026
});
describe("« Zu … finde ich in der App nichts » nur für eine Sache, die es nicht gibt", () => {
  const jetzt = new Date("2026-12-24T09:00:00+01:00"), f = (s) => fremdesWort(s, ["Piet Entwurf"], schriftdeutsch(s, jetzt));
  for (const s of ["Wohin muss Cleo am Neujahrstag?", "nachtdienst am sonntag, wen hammer da", "Wo legen wir in der ersten Januarwoche los", "wer is sonnabend nich verplant", "welcher tag is am vollsten mit leut", "wo hab i den piet am dienstag hingsteckt", "nich jeschriebene rechnungen", "was hemmer für Lohnkoschda gheet", "warum wurde LN-217 nicht anerkannt"]) it(s, () => { expect(f(s)).toBe(""); });
  for (const [s, w] of [["wo liegt das Logbuch", "Logbuch"], ["wann kommt der schornsteinfeger", "schornsteinfeger"], ["putzdienst haus übungsblick wer", "putzdienst"], ["wer hat die Photovoltaik bestellt", "Photovoltaik"]]) it(s, () => { expect(f(s)).toBe(w); });
});
