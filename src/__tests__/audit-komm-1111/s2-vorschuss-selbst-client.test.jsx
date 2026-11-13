// ============================================================
//  M2 · zéro S2, part CLIENT (audit komm 11.11.2026) — un compte Lohn lié à
//  une fiche Mitarbeiter ne décide pas SON PROPRE Vorschuss.
//
//  Le serveur refuse sous `read_from["antraege.vorschuss_nicht_selbst"] = "ein"`
//  (migration 20261111429100, 42501, « Ein eigener Vorschuss wird von einer
//  anderen Person entschieden »). L'écran fait le même refus sous le même
//  interrupteur : la porte `antragBearbeiten` et les boutons de la carte.
//  Sous AUS, rien ne change.
//
//  Cas inventés (aucun nom réel) : fiche X, fiche Y, un compte Lohn lié à X.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const fragen = [];
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (v) => [typeof v === "function" ? v() : v, () => {}];
  const useMemo = (f) => f();
  const useEffect = () => {};
  return { ...R, default: { ...R, useState, useMemo, useEffect }, useState, useMemo, useEffect };
});
vi.mock("../../lib/frage.js", () => ({ frage: async (o) => { fragen.push(o); return false; } }));
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {}, zurueckziehenAlle: async () => {} } };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { setActiveLang } = await import("../../i18n.js");
const { sonstigeAntraegeRepository: repo } = await import("../../modules/antraege/repository.js");
const { AntragKarte, PapierkorbKarte } = await import("../../modules/antraege/components/SonstigeAntraegeBereich.jsx");

const SCHALTER = "antraege.vorschuss_nicht_selbst";
const SATZ = "Ein eigener Vorschuss wird von einer anderen Person entschieden";
const EIN = () => _readFromFuerBank({ [SCHALTER]: "ein" });
const AUS = () => _readFromFuerBank({});

const X = { id: "banc-s2-x", name: "BANC-S2 Person X" };
const Y = { id: "banc-s2-y", name: "BANC-S2 Person Y" };
// Le compte Lohn lié à la fiche X (la session porte sa fiche avec « ma: »).
const LOHN_X = { name: "BANC-S2 Person X", rolle: "lohn", drole: "lohn", maId: "ma:" + X.id };

const fange = async (fn) => { try { await fn(); return null; } catch (e) { return e.message; } };
const lies = async (id) => (await repo.uebersicht()).antraege.find((x) => x.id === id);
const vorschussVon = (ma, betrag = 120) => repo.antragStellen({ typ: "vorschuss", name: ma.name,
  mitarbeiterId: ma.id, betrag, grund: "BANC Kaution" });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  fragen.length = 0;
  setActiveLang("de");
  setVerlaufAkteur(LOHN_X);
  AUS();
});
afterEach(() => { AUS(); setVerlaufAkteur(null); setDemo(false); });

// ------------------------------------------------------------
//  LA PORTE
// ------------------------------------------------------------
describe("S2 client — la porte antragBearbeiten", () => {
  it("EIN : le compte Lohn lié à X n'accorde pas le Vorschuss de X — refus, rien n'est écrit", async () => {
    const a = await vorschussVon(X);
    EIN();
    const satz = await fange(() => repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      notiz: "ok", bearbeitetVon: "lohn" }));
    expect(satz).toBe(SATZ);
    const nach = await lies(a.id);
    expect(nach.status).toBe("beantragt");
    expect(nach.bearbeitetVon ?? null).toBe(null);
    expect(nach.abzugFaellig ?? null).toBe(null);
  });

  it("EIN : il ne le refuse pas non plus (abgelehnt)", async () => {
    const a = await vorschussVon(X);
    EIN();
    expect(await fange(() => repo.antragBearbeiten({ id: a.id, status: "abgelehnt",
      notiz: "nein", bearbeitetVon: "lohn" }))).toBe(SATZ);
    expect((await lies(a.id)).status).toBe("beantragt");
  });

  it("EIN : fiche avec ou sans « ma: » des deux côtés", async () => {
    const a = await repo.antragStellen({ typ: "vorschuss", name: X.name, mitarbeiterId: "ma:" + X.id,
      betrag: 80, grund: "BANC Kaution" });
    setVerlaufAkteur({ ...LOHN_X, maId: X.id });
    EIN();
    expect(await fange(() => repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      notiz: "ok", bearbeitetVon: "lohn" }))).toBe(SATZ);
  });

  it("EIN : sans fiche dans la session, le nom de la personne connectée suffit", async () => {
    const a = await vorschussVon(X);
    setVerlaufAkteur({ name: X.name, rolle: "lohn", drole: "lohn" });
    EIN();
    expect(await fange(() => repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      notiz: "ok", bearbeitetVon: "lohn" }))).toBe(SATZ);
  });

  it("AUS : le même geste passe, comme aujourd'hui", async () => {
    const a = await vorschussVon(X);
    const neu = await repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "ok", bearbeitetVon: "lohn" });
    expect(neu.status).toBe("genehmigt");
  });

  it("EIN : le même compte accorde le Vorschuss de Y", async () => {
    const a = await vorschussVon(Y);
    EIN();
    const neu = await repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "ok", bearbeitetVon: "lohn" });
    expect(neu.status).toBe("genehmigt");
  });

  it("EIN : le même compte refuse le Vorschuss de Y", async () => {
    const a = await vorschussVon(Y);
    EIN();
    const neu = await repo.antragBearbeiten({ id: a.id, status: "abgelehnt", notiz: "nein", bearbeitetVon: "lohn" });
    expect(neu.status).toBe("abgelehnt");
  });

  it("EIN : les étapes du milieu (In Prüfung) ne décident rien — elles passent", async () => {
    const a = await vorschussVon(X);
    EIN();
    const neu = await repo.antragBearbeiten({ id: a.id, status: "pruefung", notiz: "", bearbeitetVon: "lohn" });
    expect(neu.status).toBe("pruefung");
  });

  it("EIN : un autre type d'Antrag (Tausch) — inchangé, même au nom de X", async () => {
    setVerlaufAkteur({ name: X.name, rolle: "einsatzleiter", drole: "einsatzleiter", maId: X.id });
    const t = await repo.antragStellen({ typ: "tausch", name: X.name, mitarbeiterId: X.id,
      grund: "BANC Termin", zielMitarbeiterId: Y.id, schichtRef: { weekTag: "BANC-S2-WOCHE", block: 0, tag: 2 } });
    await repo.tauschKollegeAntwort({ id: t.id, mitarbeiterId: Y.id, antwort: "ja" });
    EIN();
    const neu = await repo.antragBearbeiten({ id: t.id, status: "genehmigt", notiz: "ok", bearbeitetVon: "einsatzleiter" });
    expect(neu.status).toBe("genehmigt");
  });
});

// ------------------------------------------------------------
//  L'ÉCRAN — la carte exécutée (hooks figés, arbre parcouru)
// ------------------------------------------------------------
const textVon = (el) => (el == null || typeof el === "boolean" ? "" : typeof el === "string" || typeof el === "number" ? String(el)
  : Array.isArray(el) ? el.map(textVon).join("") : el.props ? textVon(el.props.children) : "");
function knopf(el, wort) {
  if (el == null || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const k of el) { const r = knopf(k, wort); if (r) return r; } return null; }
  if (el.type === "button" && textVon(el).includes(wort)) return el;
  return el.props ? knopf(el.props.children, wort) : null;
}
const MA = [{ id: X.id, name: X.name }, { id: Y.id, name: Y.name }];
const karte = (ma, extra = {}, drole = "lohn") => AntragKarte({
  a: { id: "v-" + ma.id, typ: "vorschuss", status: "beantragt", mitarbeiterId: ma.id, name: ma.name,
    betrag: 120, grund: "BANC Kaution", createdAt: "2026-11-11T08:00:00Z", ...extra },
  sa: { antragBearbeiten: async () => {} }, drole, toast: () => {}, mitarbeiter: MA });

describe("S2 client — les boutons de la carte", () => {
  it("AUS : Genehmigen et Ablehnen sont là sur son propre Vorschuss (comme aujourd'hui)", () => {
    const k = karte(X);
    expect(knopf(k, "Genehmigen")).toBeTruthy();
    expect(knopf(k, "Ablehnen")).toBeTruthy();
  });

  it("EIN : Genehmigen et Ablehnen sont cachés sur son propre Vorschuss", () => {
    EIN();
    const k = karte(X);
    expect(knopf(k, "Genehmigen")).toBe(null);
    expect(knopf(k, "Ablehnen")).toBe(null);
  });

  it("EIN : Genehmigen et Ablehnen restent sur le Vorschuss de Y", () => {
    EIN();
    const k = karte(Y);
    expect(knopf(k, "Genehmigen")).toBeTruthy();
    expect(knopf(k, "Ablehnen")).toBeTruthy();
  });

  it("EIN : « Entscheidung zurücknehmen » est caché sur son propre Vorschuss accordé, pas sur celui de Y", () => {
    expect(knopf(karte(X, { status: "genehmigt" }), "Entscheidung zurücknehmen")).toBeTruthy();
    EIN();
    expect(knopf(karte(X, { status: "genehmigt" }), "Entscheidung zurücknehmen")).toBe(null);
    expect(knopf(karte(Y, { status: "genehmigt" }), "Entscheidung zurücknehmen")).toBeTruthy();
  });

  it("EIN : la corbeille ne rend pas son propre Vorschuss, elle rend celui de Y", () => {
    const korb = (ma) => PapierkorbKarte({ a: { id: "k-" + ma.id, typ: "vorschuss", status: "beantragt",
      mitarbeiterId: ma.id, name: ma.name, betrag: 120, deletedAt: "2026-11-11T09:00:00Z" },
    sa: {}, drole: "lohn", toast: () => {}, mitarbeiter: MA });
    expect(knopf(korb(X), "Wiederherstellen")).toBeTruthy();
    EIN();
    expect(knopf(korb(X), "Wiederherstellen")).toBe(null);
    expect(knopf(korb(Y), "Wiederherstellen")).toBeTruthy();
  });

  it("EIN : un Tausch au nom de X garde ses boutons (autre type, inchangé)", () => {
    setVerlaufAkteur({ name: X.name, rolle: "einsatzleiter", drole: "einsatzleiter", maId: X.id });
    EIN();
    const t = (extra) => AntragKarte({ a: { id: "t1", typ: "tausch", mitarbeiterId: X.id, name: X.name,
      zielMitarbeiterId: Y.id, grund: "BANC Termin", createdAt: "2026-11-11T08:00:00Z", ...extra },
    sa: {}, drole: "einsatzleiter", toast: () => {}, mitarbeiter: MA });
    expect(knopf(t({ status: "beantragt", kollegeAntwort: "ja" }), "Genehmigen")).toBeTruthy();
    expect(knopf(t({ status: "kollege" }), "Zurückziehen (Dispo)")).toBeTruthy();
    expect(knopf(t({ status: "beantragt", kollegeAntwort: "ja" }), "Antwort des Kollegen zurücknehmen")).toBeTruthy();
  });
});
