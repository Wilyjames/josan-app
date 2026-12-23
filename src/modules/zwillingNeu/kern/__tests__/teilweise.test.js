// Le même titre, deux nombres selon qui avait ouvert l'app avant : là où le droit cache une partie, la carte le dit.
import { expect, test } from "vitest";
import { teilweiseVon } from "../teilweise.js";
import { TEILWEISE_SATZ, wasLiegtBei } from "../liste.js";
const f = (n, regel = "pflicht_vor_einsatz") => Array.from({ length: n }, (_, i) => ({ id: `${regel}:${i}`, regel, schwere: "rot", text: "x", baustelle: `Ort ${i}`, tag: "2026-12-23" }));
const JETZT = Date.parse("2026-12-23T10:00:00Z"), liste = (p, faelle, gemessen) => wasLiegtBei({ profil: p, jetzt: JETZT, teile: { FILES: { [p]: { faelle, abgeglichen: true, teilweise: teilweiseVon(p, faelle, gemessen) } } } });
test("Unterkunft: nur die offene Woche gemessen → mindestens, mit dem Grund", () => {
  const l = liste("unterkunft", f(6, "rechnung_fehlt"), { rechnung_fehlt: 6 }), k = l.karten.filter((e) => e.regel === "rechnung_fehlt");
  expect(k.map((e) => e.was).join()).toContain("mindestens 6"); expect(k[0].warumDu).toContain(TEILWEISE_SATZ); expect(l.gruppen[0].einheit).toContain("mindestens"); });
test("ein anderes Profil hat mehr gemessen: die ganze Zahl, ohne Zusatz", () => { const l = liste("unterkunft", f(79, "rechnung_fehlt"), { rechnung_fehlt: 6 }); expect(JSON.stringify(l.karten)).not.toContain("mindestens"); expect(JSON.stringify(l.karten)).toContain("79"); });
test("wer alle Wochen misst, und die Pflichten vor dem Einsatz: nie der Zusatz", () => { for (const p of ["chefin", "lnb"]) expect(teilweiseVon(p, f(79, "rechnung_fehlt"), { rechnung_fehlt: 79 })).toEqual([]); expect(teilweiseVon("qm", f(56), { pflicht_vor_einsatz: 56 })).toEqual([]); });
test("noch nichts gemessen: keine Aussage", () => expect(teilweiseVon("unterkunft", f(2, "rechnung_fehlt"), null)).toEqual([]));
