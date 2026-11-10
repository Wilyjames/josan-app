// ============================================================
//  CORRECTIFS VERWALTUNG (11.11.2026) — parcours 076, profil QM (lecteur) :
//  points de rendu repris de a/parcours-076-1111
//  (qm-dokumente-schirm.rouge.test.jsx), pour la part de CE dossier.
//  Données INVENTÉES.
//   F2 · une pièce médicale MASQUÉE au QM n'est pas une pièce manquante :
//        « Pflichten und Deckung » ne dit plus « Nachweis fehlt ».
//   F4 · pas de « ＋ Nachweis hinzufügen » pour un profil sans droit d'écrire
//        (le formulaire n'avait pas de « Speichern »).
//   F5 · le registre MONTRE « ⚠ Pflicht » au lecteur (rien n'est retiré, aucun
//        bouton de bascule ne lui est donné).
//   F6 · « Eingereichte Nachweise » : l'échéance se lit TT.MM.JJJJ.
//        (La ligne « Frist: … · Freigabe: … » est à PflichtenDeckung.jsx,
//        dossier pflichten — pas ici.)
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen } from "../../modules/verwaltung/medizinUrteil.js";
import { MaDokumente, DokumentTypen } from "../../modules/verwaltung/components/VerwaltungBereich.jsx";
import { EingereichteNachweise } from "../../modules/verwaltung/BefaehigungFelder.jsx";

const ALT = "2026-01-15T08:00:00.000Z";
const tag = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const BA = { id: "t-ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] };
const PSY = { id: "t-psy", name: "Psychologische Untersuchung", kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] };
const AUF = { id: "t-auf", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit", pflicht: true, warnungTage: [30, 7] };
const SIPO = { id: "t-sipo", name: "Prüfungsschein 100 SI Sicherungsposten", kategorie: "pruefung", voraussetzungFuerFunktionen: ["100"], warnungTage: [30, 7] };
const MA = { id: "m1", name: "Bank Person Eins" };
const D = (id, typId, ablauf) => ({ id, mitarbeiterId: "m1", typId, createdAt: ALT, ausgestelltAm: "2025-01-10", ablaufAm: ablauf });
/** Le dossier COMPLET (ce que lit la Verwaltung) et ce qui en arrive au QM : sans les pièces médicales. */
const VOLL = [D("d-ba", "t-ba", tag(300)), D("d-psy", "t-psy", tag(400)), D("d-auf", "t-auf", tag(500)), D("d-sipo", "t-sipo", tag(200))];
const OHNE_MEDIZIN = VOLL.filter((d) => d.typId !== "t-ba" && d.typId !== "t-psy");
const vwVon = (maDokumente) => ({ dokumentTypen: [BA, PSY, AUF, SIPO], maDokumente, maFunktionen: { m1: ["100 SI"] },
  schulungen: [], psaArtikel: [], psaBestellungen: [] });
const dossier = (rolle, maDokumente) => renderToStaticMarkup(createElement(MaDokumente,
  { vw: vwVon(maDokumente), maId: "m1", mitarbeiter: [MA], toast: null, akteur: "X", rolle }));

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true);
  medizinRpcSetzen(async (fragen) => (fragen || []).map((f) => ({ ...f, planbar: true, gruende: [] }))); });
afterEach(() => { setVerlaufAkteur(null); medizinZuruecksetzen(); medizinRpcSetzen(null); });

describe("P076-F2 · Pflichten und Deckung : une pièce masquée n'est pas une pièce manquante", () => {
  it("témoin : la Verwaltung (lit le médical) voit le dossier complet, aucune ligne « fehlt »", () => {
    setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" }); medizinProfilSetzen("verwaltung");
    const m = dossier("verwaltung", VOLL);
    expect(m).toContain("pflichten.deckung");
    expect(m).not.toContain("Nachweis fehlt");
  });
  it("QM, même homme, le médical masqué par le serveur : jamais « Nachweis fehlt »", () => {
    setVerlaufAkteur({ name: "QM", rolle: "qm", drole: "qm" }); medizinProfilSetzen("qm");
    const m = dossier("qm", OHNE_MEDIZIN);
    expect(m).toContain("pflichten.deckung");
    expect((m.match(/Nachweis fehlt/g) || []).length, "le QM lit « fehlt » pour des examens valables qu'il ne voit pas").toBe(0);
  });
  it("témoin : pour la Verwaltung, un examen VRAIMENT absent reste « Nachweis fehlt »", () => {
    setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" }); medizinProfilSetzen("verwaltung");
    expect(dossier("verwaltung", OHNE_MEDIZIN)).toContain("Nachweis fehlt");
  });
  it("témoin : pour le QM, une pièce NON médicale absente reste « Nachweis fehlt »", () => {
    setVerlaufAkteur({ name: "QM", rolle: "qm", drole: "qm" }); medizinProfilSetzen("qm");
    expect(dossier("qm", [D("d-sipo", "t-sipo", tag(200))]), "l'Aufenthaltstitel manque, et il n'est pas masqué").toContain("Nachweis fehlt");
  });
});

describe("P076-F4 · un lecteur ne reçoit pas de formulaire sans issue", () => {
  it("QM : aucun « ＋ Nachweis hinzufügen » dans la lecture des Pflichten", () => {
    setVerlaufAkteur({ name: "QM", rolle: "qm", drole: "qm" });
    const m = dossier("qm", [D("d-auf", "t-auf", tag(-3)), D("d-sipo", "t-sipo", tag(200))]);
    expect(m).toContain("verwaltung-ma-dokumente-schreibwache-refus");
    expect(m).not.toContain("verwaltung.dokument-neu");
    expect(m, "« ＋ Nachweis hinzufügen » ouvre un formulaire sans « Speichern »").not.toMatch(/data-anker="pflichten\.geste-\d+"/);
  });
  it("témoin : la Verwaltung garde le geste", () => {
    setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" });
    expect(dossier("verwaltung", [D("d-auf", "t-auf", tag(-3)), D("d-sipo", "t-sipo", tag(200))])).toMatch(/data-anker="pflichten\.geste-\d+"/);
  });
});

describe("P076-F5 · le registre DIT au lecteur quelle pièce est Pflicht", () => {
  const register = (rolle) => renderToStaticMarkup(createElement(DokumentTypen,
    { vw: vwVon(VOLL), toast: null, akteur: "X", rolle }));
  it("témoin : la Verwaltung voit « ⚠ Pflicht » sur les trois Pflicht, par le bouton de bascule", () => {
    setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" });
    const m = register("verwaltung");
    expect((m.match(/⚠ Pflicht/g) || []).length).toBe(3);
    expect(m).toContain("dokument-typ-pflicht-umschalten");
  });
  it("QM : la même marque en lecture, et AUCUN bouton de bascule", () => {
    setVerlaufAkteur({ name: "QM", rolle: "qm", drole: "qm" });
    const m = register("qm");
    expect(m).toContain("verwaltung-schreibwache-refus");
    expect((m.match(/⚠ Pflicht/g) || []).length, "le lecteur ne voit aucune marque Pflicht").toBe(3);
    expect(m, "montrer n'est pas donner le geste").not.toContain("dokument-typ-pflicht-umschalten");
  });
});

describe("P076-F6 · Eingereichte Nachweise : l'échéance se lit en allemand", () => {
  const liste = (ablauf) => renderToStaticMarkup(createElement(EingereichteNachweise,
    { qualis: [{ id: "q1", maId: "m1", name: "Sehtest G25", ablauf }], maId: "m1", toast: null, gesperrt: true }));
  it("« 2027-09-07 » → « 07.09.2027 »", () => {
    const m = liste("2027-09-07");
    expect(m).toContain("Sehtest G25");
    expect(m, "date ISO dans l'interface").not.toContain("2027-09-07");
    expect(m).toContain("07.09.2027");
  });
  it("une échéance illisible reste telle que saisie (rien n'est avalé), sans échéance : « ohne Ablauf »", () => {
    expect(liste("irgendwann")).toContain("irgendwann");
    expect(liste("")).toContain("ohne Ablauf");
  });
});
