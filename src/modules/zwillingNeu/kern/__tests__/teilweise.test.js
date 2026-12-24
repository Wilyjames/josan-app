// « Fehlende Rechnungen » : le même nombre pour tous, quel que soit l'ordre dans lequel les profils ouvrent l'app ; pas mesuré se dit.
import { expect, test } from "vitest";
import { eigeneSicht, fremdGemessen } from "../teilweise.js";
import { wasLiegtBei } from "../liste.js";
const f = (n, regel = "rechnung_fehlt") => Array.from({ length: n }, (_, i) => ({ id: `${regel}:Ort|${i}`, regel, schwere: "orange", text: "x", baustelle: `Ort ${i}`, tag: "2026-12-23" }));
const JETZT = Date.parse("2026-12-23T10:00:00Z"), liste = (p, faelle, alleWochen = true) => { const { fakten, ...e } = eigeneSicht(p, faelle, null, { alleWochen }); return wasLiegtBei({ profil: p, jetzt: JETZT, teile: { FILES: { [p]: { ...e, faelle: fakten, abgeglichen: true } } } }); };
test("einer hat alle Wochen gemessen: überall die ganze Zahl, ohne « mindestens »", () => { for (const p of ["unterkunft", "lohn", "chefin", "lnb"]) { const l = liste(p, f(79)); expect(l.gruppen[0].anzahl).toBe(79); expect(JSON.stringify([l.karten, l.gruppen, l.nichtGelesen])).not.toMatch(/mindestens|Fehlende Rechnungen"\]/); } });
test("niemand hat gemessen: « nicht gelesen », nicht nichts und kein endloses Laden", () => { const l = liste("unterkunft", []); expect(l.nichtGelesen).toContain("Fehlende Rechnungen"); expect(l.themenOffen).toEqual([{ regel: "rechnung_fehlt", thema: "Fehlende Rechnungen" }]); expect(liste("chefin", []).themenOffen).toEqual([]); expect(l.laedt).toEqual([]); expect(liste("chefin", []).nichtGelesen).not.toContain("Fehlende Rechnungen"); });
test("ohne die Regel « alle Wochen » misst jeder dieselbe Woche selbst", () => { expect(fremdGemessen("unterkunft", false)).toEqual([]); expect(liste("unterkunft", [], false).nichtGelesen).not.toContain("Fehlende Rechnungen"); });
test("andere Regeln bleiben unberührt", () => { const x = f(56, "pflicht_vor_einsatz"); expect(eigeneSicht("lnb", x, null, { alleWochen: true })).toEqual({ fakten: x, ungelesen: [] }); });
test("das Gesamt eines anderen zählt nicht zu den genannten Schichten dazu", () => {
  const g = { id: "kompass:ln_fehlt:gesamt", regel: "ln_fehlt", daten: { anzahl: 6 } }, drei = f(3, "ln_fehlt"), ids = (l, m) => eigeneSicht("qm", l, m).fakten.map((x) => x.id);
  expect(ids([g, ...drei], null)).toEqual(drei.map((x) => x.id));
  expect(ids([g], { gemessen: ["ln_fehlt"], fakten: [] })).toEqual([]);   // selbst gelesen, nichts fehlt
  expect(ids([g], null)).toEqual([g.id]); expect(ids([g], { gemessen: ["ln_fehlt"], fakten: [{ id: "ln_fehlt:gesamt", regel: "ln_fehlt" }] })).toEqual([g.id]);   // nichts Genaueres : das Gesamt bleibt
});
