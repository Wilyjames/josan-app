// ============================================================
//  Z1 · LOT N3 (13.12.2026) — CIRCUIT (h) : Monatsabschluss, LA PORTE DE CLÔTURE SEULEMENT (aucun calcul de paie).
//  Correction prouvée : HAUT 8 (fix:abschluss_ln_dokumente_1213) — le point « Leistungsnachweise vollständig » voit les
//  LN-documents comme l'écran LN : LNW accepté au Postfach, LN Büro dérivé du plan (abgeleitet / unterschrieben).
//  DONNÉES INVENTÉES. Seul le point « ln » est regardé ; les autres points et `einsaetze` ne doivent pas bouger.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { abschlussPruefung, abschlussDokumenteQuelleSetzen, lnDokumentDeckt, lnVorhandenLautBox } from "../../modules/abschluss/logic.js";
import { lnBaustellenboxen } from "../../modules/ln/management.js";
import { abgeleiteteSid } from "../../lib/schichtId.js";

afterEach(() => { F._readFromFuerBank({}); abschlussDokumenteQuelleSetzen(null); });
const TAG = "07.12-13.12.26";
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function woche() {
  const mk = (titel, d) => { const b = emptyBlock(); b.titles[d] = titel; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Test Kunde" }; b.pers = [mkPers()]; b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Test Anna", abgerechnet: "", auto: "" }; return b; };
  return { tag: TAG, monday: new Date(2026, 11, 7).toISOString(), blocks: [mk("Test Nord", 0), mk("Test Süd", 1), mk("Test Ost", 2)] };
}
const W = woche();
const einsaetze = weekEinsaetze(W).map((e) => ({ ...e, date: `2026-12-0${7 + e.tag}`, unbestaetigt: false }));
// Kasten 0 : LNW accepté au Postfach ; Kasten 1 : LN dérivé du plan, signé ; Kasten 2 : rien
const DOK = [
  { id: "d1", vorlage: "LNW-infrago", baustelle: `${TAG}|0`, zustand: "eingegangen", entscheidungen: [{ art: "angenommen", am: "2026-12-08T10:00:00Z" }] },
  { id: "d2", vorlage: "LNW-buero", baustelle: `${TAG}|1`, sids: [W.blocks[1].days[1].sid], zustand: "unterschrieben", unterschriften: [{ wer: "Test Kunde" }], version: 1 },
];
const lnPunkt = (r) => r.punkte.find((p) => p.id === "ln");
const pruefen = (o = {}) => abschlussPruefung({ einsaetze, monat: "2026-12", lnState: {}, ...o });

describe("(h) ① l'écran LN tient deux Kästen pour couverts ; la clôture d'hier dit « 3 LN fehlen »", () => {
  it("écran LN (lnBaustellenboxen avec les documents) : Kasten 1 « unterschrieben » ; la porte d'hier compte 3", () => {
    const boxen = lnBaustellenboxen(W, {}, null, DOK);
    expect(boxen.find((b) => b.bi === 1).lnStatus).toBe("unterschrieben");
    expect(lnPunkt(pruefen()).offen).toBe(3);
    expect(lnPunkt(pruefen({ dokumente: DOK })).offen).toBe(3);   // clé AUS : les documents passés sont ignorés
  });
});

describe("(h) ② clé AN : la porte voit les LN-documents (porte seulement)", () => {
  it("documents passés par l'hôte : seul le Kasten sans pièce reste ouvert ; les autres points ne bougent pas", () => {
    const aus = pruefen();
    F._readFromFuerBank({ "fix:abschluss_ln_dokumente_1213": "an" });
    const an = pruefen({ dokumente: DOK });
    expect(lnPunkt(an).offen).toBe(1);
    expect(an.einsaetze).toBe(aus.einsaetze);
    expect(an.punkte.filter((p) => p.id !== "ln")).toEqual(aus.punkte.filter((p) => p.id !== "ln"));
    expect(an.bereit).toBe(false);
  });
  it("sans documents passés : la source posée (le cache de la Dokumentenablage) ; sans source : la porte d'hier", () => {
    F._readFromFuerBank({ "fix:abschluss_ln_dokumente_1213": "an" });
    expect(lnPunkt(pruefen()).offen).toBe(3);
    abschlussDokumenteQuelleSetzen(() => DOK);
    expect(lnPunkt(pruefen()).offen).toBe(1);
    abschlussDokumenteQuelleSetzen(() => { throw new Error("x"); });
    expect(lnPunkt(pruefen()).offen).toBe(3);
  });
  it("une acceptation reprise (korrektur_angefordert après) ne couvre plus ; un document archivé non plus", () => {
    F._readFromFuerBank({ "fix:abschluss_ln_dokumente_1213": "an" });
    const repris = [{ ...DOK[0], entscheidungen: [...DOK[0].entscheidungen, { art: "korrektur_angefordert", am: "2026-12-09T10:00:00Z" }] }, { ...DOK[1], zustand: "archiviert" }];
    expect(lnPunkt(pruefen({ dokumente: repris })).offen).toBe(3);
    expect(lnDokumentDeckt(`${TAG}|0|0`, DOK)).toBe(true);
    expect(lnDokumentDeckt(`${TAG}|2|2`, DOK)).toBe(false);
    expect(lnDokumentDeckt(`${TAG}|1|1`, DOK)).toBe(true);
    // une cellule sans sid stocké (pont de migration) : la pièce dérivée la trouve par le sid dérivé
    expect(lnDokumentDeckt(`${TAG}|2|2`, [{ id: "d4", vorlage: "LNW-buero", sids: [abgeleiteteSid(TAG, 2, 2)], zustand: "erstellt" }])).toBe(true);
  });
  it("avec les semaines (ln:vorbereitet_nur_auf_wunsch), la box lit les documents comme l'écran 07", () => {
    const da = lnVorhandenLautBox([W], {}, null, DOK);
    expect(da.has(`${TAG}|1|1`)).toBe(true);
    expect(lnVorhandenLautBox([W], {}, null).has(`${TAG}|1|1`)).toBe(false);
    F._readFromFuerBank({ "fix:abschluss_ln_dokumente_1213": "an" });
    expect(lnPunkt(pruefen({ wochen: [W], dokumente: DOK })).offen).toBe(1);
  });
  it("Kasten LN tout couvert : le point LN est vert", () => {
    F._readFromFuerBank({ "fix:abschluss_ln_dokumente_1213": "an" });
    const alle = [...DOK, { id: "d3", vorlage: "LNW-x", baustelle: `${TAG}|2`, zustand: "eingegangen", entscheidungen: [{ art: "angenommen", am: "2026-12-10T10:00:00Z" }] }];
    expect(lnPunkt(pruefen({ dokumente: alle })).offen).toBe(0);
  });
});
