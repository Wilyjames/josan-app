// Le même titre, deux nombres selon qui avait ouvert l'app avant : le nombre d'un profil ne dépend plus que de lui, et la carte dit quand il est incomplet.
import { expect, test } from "vitest";
import { eigeneSicht } from "../teilweise.js";
import { TEILWEISE_SATZ, wasLiegtBei } from "../liste.js";
const f = (n, regel = "rechnung_fehlt") => Array.from({ length: n }, (_, i) => ({ id: `${regel}:Ort|${i}`, regel, schwere: "orange", text: "x", baustelle: `Ort ${i}`, tag: "2026-12-23" }));
const M = (n, regel = "rechnung_fehlt") => ({ gemessen: [regel], fakten: f(n, regel) });
const JETZT = Date.parse("2026-12-23T10:00:00Z"), liste = (p, faelle, m) => { const { fakten, ...e } = eigeneSicht(p, faelle, m); return wasLiegtBei({ profil: p, jetzt: JETZT, teile: { FILES: { [p]: { ...e, faelle: fakten, abgeglichen: true } } } }); };
test("Unterkunft liest « mindestens 6 », egal ob der Server 6 oder 79 kennt", () => { for (const n of [6, 79]) {
  const l = liste("unterkunft", f(n), M(6)), k = l.karten.filter((e) => e.regel === "rechnung_fehlt");
  expect(k.map((e) => e.was).join()).toContain("mindestens 6"); expect(k[0].warumDu).toContain(TEILWEISE_SATZ); expect(l.gruppen[0]).toMatchObject({ anzahl: 6 }); expect(l.gruppen[0].einheit).toContain("mindestens"); } });
test("noch nicht selbst gemessen: kein Betrag eines anderen, sondern « wird geladen »", () => { const l = liste("unterkunft", f(79), null); expect(l.eintraege).toEqual([]); expect(l.laedt).toHaveLength(1); expect(l.nichtGelesen).toContain(l.laedt[0]); });
test("wer alle Wochen misst, behält die Zahl des Servers ohne Zusatz", () => { for (const p of ["chefin", "lnb"]) { const l = liste(p, f(79), M(6)); expect(JSON.stringify([l.karten, l.gruppen])).not.toContain("mindestens"); expect(l.gruppen[0].anzahl).toBe(79); } });
test("andere Regeln, auch die Pflichten vor dem Einsatz, bleiben unberührt", () => { const x = f(56, "pflicht_vor_einsatz"); expect(eigeneSicht("unterkunft", x, null)).toEqual({ fakten: x, teilweise: [], offen: [], ohne: [] }); });
test("ein Vorab-Hinweis folgt der Sache, die er ankündigt", () => { const v = (i) => ({ id: `v${i}`, regel: "vorwarnung", daten: { quelle_regel: "rechnung_fehlt", quelle_fakt: `kompass:rechnung_fehlt:ort|${i}` } });
  expect(eigeneSicht("unterkunft", [...f(8), v(1), v(7)], M(6)).fakten.map((x) => x.id)).toEqual([...f(6).map((x) => x.id), "v1"]); });
test("das Gesamt eines anderen zählt nicht zu den genannten Schichten dazu", () => {
  const g = { id: "kompass:ln_fehlt:gesamt", regel: "ln_fehlt", daten: { anzahl: 6 } }, drei = f(3, "ln_fehlt"), ids = (l, m) => eigeneSicht("qm", l, m).fakten.map((x) => x.id);
  expect(ids([g, ...drei], null)).toEqual(drei.map((x) => x.id));
  expect(ids([g], { gemessen: ["ln_fehlt"], fakten: [] })).toEqual([]);   // selbst gelesen, nichts fehlt
  expect(ids([g], null)).toEqual([g.id]); expect(ids([g], { gemessen: ["ln_fehlt"], fakten: [{ id: "ln_fehlt:gesamt", regel: "ln_fehlt" }] })).toEqual([g.id]);   // nichts Genaueres : das Gesamt bleibt
});
test("selbst gemessen, aber diese Regel nicht (ohne Recht auf Leistungsnachweise): sie kommt nicht mehr, also kein Warten", () => {
  const x = f(3, "rechnung_fehlt"), vor = eigeneSicht("einsatzleiter", x, null), nach = eigeneSicht("einsatzleiter", x, { gemessen: ["tausch_offen"], fakten: [] });
  expect([vor.offen, vor.ohne]).toEqual([["rechnung_fehlt"], []]); expect([nach.offen, nach.ohne, nach.fakten]).toEqual([[], ["rechnung_fehlt"], []]);
});
