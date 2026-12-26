// Z1, 26.12.2026 — « Wir brauchen dringend Absperrgitter » : Wily fragt, wie viele, und setzt nie einen Tag, den niemand gesagt hat.
import { beforeAll, expect, it } from "vitest";
import * as L from "./_lies1225.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { antwortSache } from "../../modules/assistent/voll1224/antwortSache1226.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js"; import { brauchtSache, brauchtWieviel } from "../../modules/assistent/voll1224/sachenFrage1226.js";
const { lies, jetzt } = L; beforeAll(async () => { const K = { ...L.KARTE, "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K); await L.laden(); L.firmaSetzen(); }, 60000);
const DATUM = /\d{1,2}\.\d{1,2}\.|heute|morgen/iu;
it.each(["Wir brauchen dringend Absperrgitter", "Wir brauchen dringend Absperrgitter, frag die an.", "wir brauchen absperrgitter", "Wir brauchen dringend Funkgeräte, frag die an.", "Uns fehlen hier Absperrgitter, frag welche an", "Uns fehlen Handlampen"])("%s : wie viele, und kein Tag", (s) => {
  for (const d of ["einsatzleiter", "chefin", "material"]) { const r = lies(s, d); expect(r.text).toMatch(/wie viele/iu); expect(r.text).not.toMatch(DATUM); }
});
it("mit Baustelle fragt er nur die Menge, mit Menge nur die Baustelle", () => {
  expect(lies("Wir brauchen dringend Absperrgitter für Musterstadt", "einsatzleiter").text).toMatch(/Wie viele Absperrgitter für Musterstadt Gbf\?/u);
  for (const s of ["Wir brauchen dringend 20 Absperrgitter", "Fordere zwölf Absperrgitter an"]) { const r = lies(s, "einsatzleiter"); expect(r.text).toMatch(/Für welche Baustelle\?/u); expect(r.knoepfe[0]).not.toMatch(DATUM); }
});
it("die Antwort führt weiter : erst der Tag, dann die Karte", () => {
  for (const was of ["Absperrgitter", "Funkgeräte"]) {
    expect(lies(`Trag Bedarf ein: ${was} 20`, "einsatzleiter").text).toMatch(/Für welche Baustelle/u);
    expect(lies(`Trag Bedarf ein: ${was} 20 für Musterstadt`, "einsatzleiter").text).toMatch(/Bis wann braucht Musterstadt Gbf 20/u);
    expect(lies(`Trag Bedarf ein: ${was} für Musterstadt`, "einsatzleiter").text).toMatch(/Wie viele/u);
    const r = lies(`Trag Bedarf ein: ${was} 20 für Musterstadt bis Montag`, "einsatzleiter"); expect([r.ziel, r.satz]).toEqual(["g:bedarf", `Lege den Bedarf für Musterstadt Gbf an: 20 ${was}, bis Montag`]);
  }
});
it("Leute, Autos, Papier und Geld bleiben, was sie waren", () => {
  for (const s of ["Wir brauchen dringend zwei Mann, frag die an.", "Wir brauchen dringend Leute", "Wir brauchen dringend Fahrzeuge", "Wir brauchen dringend Diesel", "Wir brauchen dringend Urlaub", "Wir brauchen den Tankbeleg", "Brauchen wir Absperrgitter?", "Den Vorschlag für die Absperrbake brauchen wir nicht"]) expect(brauchtSache(s), s).toBe(null);
  expect(brauchtWieviel("Wir brauchen dringend Absperrgitter", { welt: {}, kontext: { drole: "mitarbeiter" }, jetzt })).toBe(null);
});
it("das ganze Gespräch : erst Menge und Baustelle, dann der Tag ; keine Zahl geht verloren", () => {
  const o = (faden, ordre = () => false) => ({ welt: L.weltJetzt(), kontext: { drole: "einsatzleiter" }, jetzt, faden, ordre, karte: () => null, kennt: () => null }), sag = (t, faden = [], ordre) => { let r = unterwegs(t, o(faden, ordre)); for (let i = 0; i < 3 && r && r.satz; i++) { const n = unterwegs(r.satz, o([]), true); if (!n) break; r = n; } return r && r.f ? [{ text: t, f: r.f }] : r; }, text = (l) => l[0].f.saetze.map((x) => x.text).join(" ");
  for (const was of ["Absperrgitter", "Funkgeräte"]) {
    const a = sag(`Wir brauchen dringend ${was}`); expect(text(a)).toMatch(/wie viele/u); const b = sag("20 für Musterstadt", a); expect(text(b), was).toMatch(new RegExp(`Bis wann braucht Musterstadt Gbf 20 ${was}`, "u"));
    for (const t of ["Montag", "bis Montag", "28.12."]) { const c = sag(t, b); expect(c.satz, `${was} ${t}`).toMatch(new RegExp(`^Lege den Bedarf für Musterstadt Gbf an: 20 ${was}, bis `, "u")); }
    const d = sag("20", a); expect(text(d)).toMatch(/Für welche Baustelle/u); const e = sag("Musterstadt", d); expect(e.satz || text(e)).toMatch(/20 /u);
  }
});
it("auch wenn ein anderer Leser die Antwort für einen Auftrag hält ; ein neuer Satz bleibt ein neuer Satz", () => {
  const F = (weiter) => [{ text: "x", f: { kurz: true, saetze: [], weiter } }], k = (w, q) => antwortSache(F(w), q);
  expect(k("Trag Bedarf ein: Absperrgitter ", "20 für Musterstadt")).toBe("Trag Bedarf ein: Absperrgitter: 20 für Musterstadt"); expect(k("Trag Bedarf ein: Absperrgitter ", "zwanzig für Musterstadt")).toBe("Trag Bedarf ein: Absperrgitter: 20 für Musterstadt");
  expect(k("Schaden mit Foto eintragen an Kombi 3: ", "Kratzer an der Tür")).toBe("Schaden eintragen an Kombi 3: Kratzer an der Tür, mit Foto"); expect(k("Tankbeleg mit Foto ablegen, Musterstadt Gbf: ", "65,40")).toBe("Tankbeleg mit Foto ablegen, Musterstadt Gbf: 65,40 Euro");
  for (const q of ["Wer hat morgen frei?", "nein", "Zeig mir den Plan", "Schreib Enno, er soll kommen"]) for (const w of ["Trag Bedarf ein: Absperrgitter ", "Schaden mit Foto eintragen an Kombi 3: ", "Tankbeleg mit Foto ablegen, Musterstadt Gbf: "]) expect(k(w, q), q).toBe("");
  expect(antwortSache([], "20")).toBe("");
});
