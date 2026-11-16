// ROUGE VOULU : en profil QM (lecteur), le dossier d'un Mitarbeiter et le registre des types mentent ou se taisent — à verdir par la correction dans src/modules/verwaltung/components/VerwaltungBereich.jsx
// ============================================================
//  PARCOURS 076 (11.11.2026) — QM · Dokumente, Pflichten, Sperre.
//
//  Joué dans l'app construite (vite build, monde de banc PGlite local,
//  profil « Qualitätsmanagement », 1366×768 et 390×844). Trois fautes de
//  l'écran « Dokumente & Befähigungen » que ce banc rejoue au rendu, avec
//  des DONNÉES INVENTÉES :
//
//  F2 · « Pflichten und Deckung » dit « Nachweis fehlt » pour la
//       Bahnarzt- et la Psychologische Untersuchung d'un homme qui les a,
//       VALABLES. Le QM ne reçoit pas les pièces médicales (DROITS-FUITES B2) ;
//       `nachweiseFuer` (VerwaltungBereich.jsx:1028) cherche dans la liste
//       masquée, trouve [] et la lecture conclut « fehlt ». Une source qu'on
//       n'a pas le droit de lire n'établit pas un manque : la ligne doit dire
//       « nicht bewertet ». La Verwaltung, sur le même homme, lit « gedeckt ».
//  F4 · « ＋ Nachweis hinzufügen » (PflichtenDeckung) est offert au QM et
//       ouvre un formulaire SANS « Speichern » — un cul-de-sac. Le bouton
//       voisin « Dokument hinzufügen » est déjà caché par la même garde
//       (`wacheFehler`) ; celui-ci ne la lit pas (VerwaltungBereich.jsx:1306).
//  F5 · Le registre des types n'affiche RIEN dans la colonne
//       « PFLICHT (SPERRT ALLES) » pour un lecteur : la seule marque est le
//       bouton de bascule, caché sous `!wacheFehler`
//       (VerwaltungBereich.jsx:891). Le QM ne peut pas voir quelle pièce
//       bloque tout le monde.
//  F6 · mineur — dates ISO et clé de rôle brute dans l'interface allemande :
//       « Frist: 2026-11-07 · Freigabe: verwaltung » (PflichtenDeckung.jsx:240
//       et 244) et « Sehtest G25 📅 2027-09-07 » (BefaehigungFelder.jsx:49).
//       Partout ailleurs le même écran écrit « bis 07.11.26 » / « 07.11.2026 »
//       et « Verwaltung ».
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
  // le serveur répond « planbar » pour le médical (les pièces sont valables)
  medizinRpcSetzen(async (fragen) => (fragen || []).map((f) => ({ ...f, planbar: true, gruende: [] }))); });
afterEach(() => { setVerlaufAkteur(null); medizinZuruecksetzen(); medizinRpcSetzen(null); });

describe("F2 · Pflichten und Deckung : une pièce masquée n'est pas une pièce manquante", () => {
  it("témoin : la Verwaltung (lit le médical) voit le dossier complet « gedeckt », aucune ligne « fehlt »", () => {
    setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" }); medizinProfilSetzen("verwaltung");
    const m = dossier("verwaltung", VOLL);
    expect(m).toContain("pflichten.deckung");
    expect(m).not.toContain("Nachweis fehlt");
  });
  it("QM, même homme, mêmes pièces (le médical masqué par le serveur) : jamais « Nachweis fehlt »", () => {
    setVerlaufAkteur({ name: "QM", rolle: "qm", drole: "qm" }); medizinProfilSetzen("qm");
    const m = dossier("qm", OHNE_MEDIZIN);
    expect(m).toContain("pflichten.deckung");
    // obtenu : deux lignes « Nachweis fehlt » (Bahnarzt, Psycho) — attendu : « nicht bewertet »
    expect((m.match(/Nachweis fehlt/g) || []).length, "le QM lit « fehlt » pour des examens valables qu'il ne voit pas").toBe(0);
  });
});

describe("F4 · un lecteur ne reçoit pas de formulaire sans issue", () => {
  it("QM : aucun « ＋ Nachweis hinzufügen » dans la lecture des Pflichten (le formulaire n'aurait pas de Speichern)", () => {
    setVerlaufAkteur({ name: "QM", rolle: "qm", drole: "qm" });
    // le dossier a une Pflicht ouverte (Aufenthaltstitel échu) : la lecture propose le geste
    const m = dossier("qm", [D("d-auf", "t-auf", tag(-3)), D("d-sipo", "t-sipo", tag(200))]);
    expect(m).toContain("verwaltung-ma-dokumente-schreibwache-refus");      // la garde a parlé…
    expect(m).not.toContain("verwaltung.dokument-neu");                       // … le bouton voisin la suit déjà
    expect(m, "« ＋ Nachweis hinzufügen » ouvre un formulaire sans « Speichern »").not.toMatch(/data-anker="pflichten\.geste-\d+"/);
  });
  it("témoin : la Verwaltung garde le geste", () => {
    setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" });
    const m = dossier("verwaltung", [D("d-auf", "t-auf", tag(-3)), D("d-sipo", "t-sipo", tag(200))]);
    expect(m).toMatch(/data-anker="pflichten\.geste-\d+"/);
  });
});

describe("F5 · le registre DIT au lecteur quelle pièce est Pflicht", () => {
  const register = (rolle) => renderToStaticMarkup(createElement(DokumentTypen,
    { vw: vwVon(VOLL), toast: null, akteur: "X", rolle }));
  it("témoin : la Verwaltung voit « ⚠ Pflicht » sur les trois Pflicht", () => {
    setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" });
    expect((register("verwaltung").match(/⚠ Pflicht/g) || []).length).toBe(3);
  });
  it("QM : la colonne « PFLICHT (SPERRT ALLES) » porte la même marque, en lecture", () => {
    setVerlaufAkteur({ name: "QM", rolle: "qm", drole: "qm" });
    const m = register("qm");
    expect(m).toContain("verwaltung-schreibwache-refus");
    expect((m.match(/⚠ Pflicht/g) || []).length, "le lecteur ne voit aucune marque Pflicht").toBe(3);
  });
});

describe("F6 · mineur : l'interface allemande écrit ses dates et ses rôles en allemand", () => {
  it("Pflichten und Deckung : « Frist: TT.MM.JJJJ · Freigabe: Verwaltung », jamais l'ISO ni la clé brute", () => {
    setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" });
    const m = dossier("verwaltung", [D("d-auf", "t-auf", "2026-12-24"), D("d-sipo", "t-sipo", tag(200))]);
    expect(m).toContain("pflichten.deckung");
    expect(m, "date ISO dans l'interface").not.toMatch(/Frist: \d{4}-\d{2}-\d{2}/);
    expect(m).toContain("Frist: 24.12.2026");
    expect(m, "clé de rôle brute").not.toContain("Freigabe: verwaltung");
    expect(m).toContain("Freigabe: Verwaltung");
  });
  it("Eingereichte Nachweise : l'échéance se lit TT.MM.JJJJ", () => {
    const m = renderToStaticMarkup(createElement(EingereichteNachweise,
      { qualis: [{ id: "q1", maId: "m1", name: "Sehtest G25", ablauf: "2027-09-07" }], maId: "m1", toast: null, gesperrt: true }));
    expect(m).toContain("Sehtest G25");
    expect(m, "date ISO dans l'interface").not.toContain("2027-09-07");
    expect(m).toContain("07.09.2027");
  });
});
