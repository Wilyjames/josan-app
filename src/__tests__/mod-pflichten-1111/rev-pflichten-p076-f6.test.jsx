// ============================================================
//  REVUE pflichten (11.11.2026) — P076-F6, part pflichten, reprise du parcours
//  076 (branche a/parcours-076-1111, qm-dokumente-schirm.rouge.test.jsx, F6
//  premier point) sans « .rouge » : « Pflichten und Deckung » écrit
//  « Frist: TT.MM.JJJJ · Freigabe: Verwaltung », jamais l'ISO ni la clé brute.
//  (La part BefaehigungFelder.jsx:49 va à « Correctifs verwaltung ».)
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { medizinRpcSetzen, medizinZuruecksetzen } from "../../modules/verwaltung/medizinUrteil.js";
import { MaDokumente } from "../../modules/verwaltung/components/VerwaltungBereich.jsx";

const ALT = "2026-01-15T08:00:00.000Z";
const tag = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const BA = { id: "t-ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] };
const PSY = { id: "t-psy", name: "Psychologische Untersuchung", kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] };
const AUF = { id: "t-auf", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit", pflicht: true, warnungTage: [30, 7] };
const SIPO = { id: "t-sipo", name: "Prüfungsschein 100 SI Sicherungsposten", kategorie: "pruefung", voraussetzungFuerFunktionen: ["100"], warnungTage: [30, 7] };
const MA = { id: "m1", name: "Bank Person Eins" };
const D = (id, typId, ablauf) => ({ id, mitarbeiterId: "m1", typId, createdAt: ALT, ausgestelltAm: "2025-01-10", ablaufAm: ablauf });
/** Le dossier COMPLET (ce que lit la Verwaltung) et ce qui en arrive au QM : sans les pièces médicales. */
const vwVon = (maDokumente) => ({ dokumentTypen: [BA, PSY, AUF, SIPO], maDokumente, maFunktionen: { m1: ["100 SI"] },
  schulungen: [], psaArtikel: [], psaBestellungen: [] });
const dossier = (rolle, maDokumente) => renderToStaticMarkup(createElement(MaDokumente,
  { vw: vwVon(maDokumente), maId: "m1", mitarbeiter: [MA], toast: null, akteur: "X", rolle }));

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true);
  // le serveur répond « planbar » pour le médical (les pièces sont valables)
  medizinRpcSetzen(async (fragen) => (fragen || []).map((f) => ({ ...f, planbar: true, gruende: [] }))); });
afterEach(() => { setVerlaufAkteur(null); medizinZuruecksetzen(); medizinRpcSetzen(null); });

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
});
