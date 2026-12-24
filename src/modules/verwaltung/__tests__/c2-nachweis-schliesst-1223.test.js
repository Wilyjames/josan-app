// ============================================================
//  C2-BAUSTELLE-GANZ (23.12.2026) — DER WEG EINES NACHWEISES SCHLIESST SICH. DONNÉES INVENTÉES.
//   ① ein alter Schein (state:qualis) und sein neues, geprüftes Dokument : kein Dossier mehr ; ungeprüft : « liegt vor » ;
//   ② das Personaldossier nicht gelesen : keine Zahl, nie « alle nicht planbar » ;
//   ③ eine Schicht, drei fehlende Nachweise : ihre Stunden zählen einmal, wie auf den Kacheln ;
//   ④ « Unterlagenkasten öffnen » holt den Kasten ins Bild.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import { ablaufVorschau, erneuerungText, ERNEUERUNG, VORSCHAU_TEXT } from "../../../lib/vorschauAblauf.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { radarQuellenFuerSchale } from "../radarSchale.js";
import { dossierGelesen } from "../dossierGelesen.js";
import { kastenInsBild, KASTEN_ANKER } from "../kastenZeigen.js";
import { personenDeckungsLage } from "../../datencenter/deckungLage.js";
import { profilZieleVoll } from "../../zwillingRegler/leitstand/ziele.js";
import { kostenBefund } from "../../zwillingRegler/verhalten/geldZwilling.js";

const JETZT = "2026-10-05T08:00:00.000Z";
const MA = [{ id: "m-a", name: "A. Muster", start: "Musterstadt" }];
const TYPEN = [{ id: "t-sa", name: "Sakra-Schein", voraussetzungFuerFunktionen: ["150 SA"] }];
const QUALIS = [{ id: "q-a", maId: "m-a", name: "Sakra-Schein", ablauf: "2026-10-11" }];
const NEU = (pruefung, mehr = {}) => ({ id: "d-neu", mitarbeiterId: "m-a", typId: "t-sa", ausgestelltAm: "2026-10-04", ablaufAm: "2028-10-04", createdAt: "2026-10-05T07:00:00.000Z", ...(pruefung ? { pruefung: { status: pruefung } } : {}), ...mehr });
const woche = () => ({ tag: "12.10-18.10.26", monday: "2026-10-12T00:00:00.000Z", blocks: [{ addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), mat: [],
  days: Array(7).fill(0).map(() => ({ uhrzeit: "22:00 - 06:00", kunde: "Musterkunde", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" })),
  pers: [{ perDay: Array(7).fill(0).map((_, i) => (i < 5 ? { funktion: "150 SA", gemeldet: "A. Muster", abgerechnet: "", auto: "x" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }] }] });
const vorschau = (maDokumente, mehr = {}) => ablaufVorschau({ weeks: [woche()], sd: { mitarbeiter: MA }, maDokumente, dokumentTypen: TYPEN, qualis: QUALIS, jetzt: JETZT, ...mehr });

afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });

describe("① der alte Schein und sein neues Dokument", () => {
  it("nichts Neues : das Dossier sagt « nicht dokumentiert »", () => {
    const [d, ...rest] = vorschau([]).dossiers;
    expect(rest).toEqual([]); expect(d.anzahl).toBe(5);
    expect(d.erneuerung.stand).toBe(ERNEUERUNG.NICHT_DOKUMENTIERT);
  });
  it("neu, noch nicht geprüft : das Dossier bleibt und sagt, dass die Erneuerung vorliegt", () => {
    const [d] = vorschau([NEU()]).dossiers.filter((x) => x.stueck.quelle === "qualifikation");
    if (d) { expect(d.erneuerung.stand).toBe(ERNEUERUNG.DOKUMENTIERT); expect(erneuerungText(d)).toBe(VORSCHAU_TEXT.ERNEUERUNG_DOKUMENTIERT); }
    expect(d).toBeTruthy();
  });
  it("geprüft : kein Dossier mehr", () => { expect(vorschau([NEU("geprueft")]).dossiers).toEqual([]); });
  it("« ungültig », gelöscht, zu kurz oder von jemand anderem : nicht dokumentiert", () => {
    for (const dok of [NEU("ungueltig"), NEU(null, { deletedAt: "2026-10-05" }), NEU(null, { ablaufAm: "2026-10-11" }), NEU(null, { mitarbeiterId: "m-b" })]) {
      const d = vorschau([dok]).dossiers.find((x) => x.stueck.gueltigBis === "2026-10-11");
      expect(d.erneuerung.stand).toBe(ERNEUERUNG.NICHT_DOKUMENTIERT);
    }
  });
});

describe("② nicht gelesen ist nicht « alle »", () => {
  const LEER = { maDokumente: [], dokumentTypen: [], maFunktionen: {} };
  it("dossierGelesen : lädt oder gefallen ohne Daten = nein ; gefallenes Nachladen mit Daten = ja", () => {
    expect(dossierGelesen(null)).toBe(false);
    expect(dossierGelesen({ ...LEER, laedt: true })).toBe(false);
    expect(dossierGelesen({ ...LEER, laedt: false, lesefehler: true })).toBe(false);
    expect(dossierGelesen({ ...LEER, laedt: false, lesefehler: false })).toBe(true);
    expect(dossierGelesen({ ...LEER, dokumentTypen: TYPEN, lesefehler: true })).toBe(true);
  });
  it("die Schale und die Deckungslage lassen die Quelle weg", () => {
    const vw = { ...LEER, laedt: false, lesefehler: true };
    expect(radarQuellenFuerSchale({ drole: "verwaltung", verwaltung: vw, stammdaten: { mitarbeiter: MA }, weeks: [woche()], qualis: QUALIS, jetzt: new Date(JETZT) })).toEqual({});
    expect(personenDeckungsLage({ verwaltung: vw, mitarbeiter: MA, weeks: [woche()], jetzt: JETZT }).faelle).toBeNull();
  });
});

describe("③ eine Schicht zählt einmal", () => {
  const einsaetze = [{ sid: "s-1", iso: "2026-12-07", baustelle: "Musterstadt", stunden: 7.5, geplant: true, e: { id: "e-1", name: "A. Muster" } }];
  const aufgaben = [1, 2, 3].map((n) => ({ id: `pflicht_vor_einsatz:${n}`, regel: "pflicht_vor_einsatz", text: "Pflicht", person: "A. Muster", baustelle: "Musterstadt", tag: "2026-12-07", sid: "s-1", frist: "2026-12-01" }));
  const lauf = (karte) => { schalterLeserSetzen(() => karte); _readFromFuerBank(karte); return profilZieleVoll("verwaltung", { gelesen: true, aufgaben, stumm: [] }, { heute: "2026-12-10", einsaetze }); };
  it("Schlüssel an : 7,5 Std., im Ziel wie im Kopf ; aus : wie gestern", () => {
    const an = lauf({ "hotfix:stunden_einmal_1215": "an" });
    expect(an.stunden).toBe(7.5);
    expect(an.ziele.find((z) => z.id === "nachweis_schicht")).toMatchObject({ stunden: 7.5, spaet: 3 });
    expect(lauf({}).stunden).toBe(22.5);
  });
});

describe("④ der Kasten kommt ins Bild", () => {
  it("geholt, unter der festen Kopfzeile, mit Fokus ; kein Kasten : nichts", () => {
    const el = { style: {}, scrollIntoView: vi.fn(), setAttribute: vi.fn(), focus: vi.fn() };
    expect(kastenInsBild({ querySelector: (q) => (q === KASTEN_ANKER ? el : null) })).toBe(true);
    expect(el.scrollIntoView).toHaveBeenCalledTimes(1); expect(el.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(el.style.scrollMarginTop).toBe("5rem");
    expect(kastenInsBild({ querySelector: () => null })).toBe(false); expect(kastenInsBild(null)).toBe(false);
  });
  it("jede Tür « Unterlagenkasten öffnen » nimmt diesen Weg", () => {
    const vb = fs.readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    expect(vb).toContain('data-anker="verwaltung.unterlagenkasten"');
    expect(vb.match(/klickbar\(\(\) => setMaId\(/g)).toBeNull();
    expect(vb.match(/kastenOeffnen\(/g).length).toBe(4);
    expect(vb).toContain("setMaId={kastenOeffnen}");
  });
});

describe("⑤ Kosten je Baustelle : keine Prognose ist nicht « 0 € »", () => {
  const einsaetze = [{ baustelle: "Musterstadt", datum: "2026-12-28" }];
  it("nichts gemessen : « noch nicht möglich »", () => {
    const b = kostenBefund({ posten: [], einsaetze, heute: "2026-12-23", von: "2026-09-24" });
    expect(b.titel).toMatch(/^Kosten je Baustelle: 0\s€ gemessen, Prognose noch nicht möglich$/);
    expect(b.zahlen[1]).toEqual({ n: "–", text: "Prognose 8 Wochen: noch keine Kosten eingetragen", ton: "info" });
  });
});
