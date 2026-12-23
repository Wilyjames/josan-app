// Le même titre, deux nombres selon qui avait ouvert l'app avant : là où le droit cache une partie, la carte le dit.
import { expect, test } from "vitest";
import { teilweiseVon } from "../teilweise.js";
import { TEILWEISE_SATZ, wasLiegtBei } from "../liste.js";
const f = (n, regel = "pflicht_vor_einsatz") => Array.from({ length: n }, (_, i) => ({ id: `${regel}:${i}`, regel, schwere: "rot", text: "x", baustelle: `Ort ${i}`, tag: "2026-12-23" }));
const JETZT = Date.parse("2026-12-23T10:00:00Z"), liste = (p, faelle, gemessen) => wasLiegtBei({ profil: p, jetzt: JETZT, teile: { FILES: { [p]: { faelle, abgeglichen: true, teilweise: teilweiseVon(p, faelle, gemessen) } } } });
test("Teamleiter und QM: nur Eigenes gemessen → mindestens, mit dem Grund", () => { for (const p of ["teamleiter", "qm"]) {
  const l = liste(p, f(2), { pflicht_vor_einsatz: 2 }), k = l.karten.filter((e) => e.regel === "pflicht_vor_einsatz");
  expect(k.map((e) => e.was).join()).toContain("mindestens 2"); expect(k[0].warumDu).toContain(TEILWEISE_SATZ); expect(l.gruppen[0].einheit).toContain("mindestens"); } });
test("ein anderes Profil hat mehr gemessen: die ganze Zahl, ohne Zusatz", () => { const l = liste("teamleiter", f(56), { pflicht_vor_einsatz: 2 }); expect(JSON.stringify(l.karten)).not.toContain("mindestens"); expect(JSON.stringify(l.karten)).toContain("56"); });
test("wer alles lesen darf, bekommt nie den Zusatz", () => { for (const p of ["chefin", "master", "verwaltung"]) expect(teilweiseVon(p, f(56), { pflicht_vor_einsatz: 56 })).toEqual([]); });
test("Unterkunft: Rechnungen nur der offenen Woche", () => { expect(teilweiseVon("unterkunft", f(6, "rechnung_fehlt"), { rechnung_fehlt: 6 })).toEqual(["rechnung_fehlt"]); expect(teilweiseVon("lnb", f(79, "rechnung_fehlt"), { rechnung_fehlt: 79 })).toEqual([]); });
test("noch nichts gemessen: keine Aussage", () => expect(teilweiseVon("qm", f(2), null)).toEqual([]));
