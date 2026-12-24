// COORD4, 24.12.2026 : was nicht gelesen ist, steht an seinem Platz, nicht nur in « Mehr zu dieser Seite ».
import { expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MeinZwillingNeu from "../../mein/MeinZwillingNeu.jsx";
import { wasLiegtBei } from "../liste.js";
const JETZT = Date.parse("2026-12-23T10:00:00Z"), nichts = () => {};
const DRAN = (vertretung = {}, nichtGelesen = []) => ({ vorgaenge: [], nichtGelesen, vertretung, verdeckt: [] });
const f = (regel) => ({ id: `${regel}:Ort`, regel, schwere: "orange", text: "x", baustelle: "Ort", tag: "2026-12-23" });
const liste = (p, { faelle = [], sorten = [], dran = DRAN(), ...file } = {}, mehr = {}) => wasLiegtBei({ profil: p, jetzt: JETZT, teile: { FILES: { [p]: { faelle, abgeglichen: true, ...file } }, FAELLE: { faelle: [], nichtGelesen: sorten.map((sorte) => ({ sorte, grund: "Probe" })) }, DRAN: dran, ...mehr } });
const bild = (l, p) => renderToStaticMarkup(<MeinZwillingNeu liste={l} vorschlaege={{ gruppen: [], mindestens: false }} getan={{ zeilen: [], andere: null, mehr: 0 }} onZiel={nichts} onRueck={nichts} onEiner={nichts} onAlle={nichts} gruppeLaden={nichts} {...p} />);
const zeile = (h, a) => (new RegExp(`data-anker="${a}"><summary>.*?<small[^>]*>(.*?)</small></summary>`).exec(h) || [])[1] || null;

test("wer das Fuhrpark vertritt, sieht « TÜV abgelaufen » und « Panne oder Schaden » unter « Nach Thema »", () => {
  const sorten = ["TÜV abgelaufen", "Panne oder Schaden"], l = liste("material", { sorten, dran: DRAN({ fuhrpark: "material" }), ungelesen: ["rechnung_fehlt"] });
  expect(l.themenOffen.map((t) => t.thema)).toEqual(["Fehlende Rechnungen", ...sorten]);
  const h = bild(l); for (const s of sorten) expect(h).toContain(`<span>${s}<small>nicht gelesen</small></span>`); expect(zeile(h, "zn.themen")).toBe("3 nicht gelesen");   // auch ohne ein einziges Thema mit Zahl
  expect(liste("material", { sorten }).themenOffen).toEqual([]);   // ohne Vertretung geht es dieses Profil nichts an
});
test("ein Thema, das schon seine Zahl hat, bekommt keine zweite Zeile; unten wird die eine Lücke genannt", () => {
  const l = liste("fuhrpark", { faelle: [f("fahrzeug_tuev_laeuft_ab")], sorten: ["TÜV abgelaufen"] });
  expect(l.gruppen.map((g) => g.regel)).toEqual(["fahrzeug_tuev_laeuft_ab"]); expect(l.themenOffen).toEqual([]); expect(zeile(bild(l), "zn.seite")).toBe("TÜV abgelaufen: nicht gelesen");
});
test("zwei Quellen, ein Thema: eine Zeile; ein nicht gemessenes Thema hat auch eine", () => {
  expect(liste("verwaltung", { ungelesen: ["rechnung_fehlt"], sorten: ["Rechnung fehlt"] }).themenOffen).toEqual([{ regel: "rechnung_fehlt", thema: "Fehlende Rechnungen" }]);
  expect(liste("chefin", { faelle: [{ ...f("bestand_niedrig"), nichtGemessen: true }] }).themenOffen.map((t) => t.regel)).toEqual(["bestand_niedrig"]);
});
test("die geschlossenen Zeilen sagen es ohne Öffnen; während gelesen wird, noch nicht", () => {
  const eins = liste("lohn", { dran: DRAN({}, ["Aufgaben"]) }); expect(zeile(bild(eins), "zn.seite")).toBe("Aufgaben: nicht gelesen"); expect(zeile(bild(eins, { unklar: null }), "zn.seite")).toBe("2 Teile nicht gelesen");
  expect(zeile(bild(liste("lohn", { ungeprueft: 1 })), "zn.seite")).toBe("1 weiterer Fall: Stand nicht gelesen");
  const l = liste("lohn", { ungelesen: ["rechnung_fehlt"], faelle: [f("bestand_niedrig")] }); expect(zeile(bild(l), "zn.themen")).toBe("1 Thema · 1 nicht gelesen"); expect(bild({ ...l, laedt: ["Aufgaben"] })).not.toContain("1 Thema · 1 nicht gelesen");
});
