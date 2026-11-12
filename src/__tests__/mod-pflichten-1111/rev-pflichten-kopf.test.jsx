// ============================================================
//  REVUE pflichten (11.11.2026) — la pastille du haut de « Pflichten und
//  Deckung ». Banc de COMPORTEMENT : on rend l'écran et on lit la pastille.
//  Monde inventé (« Theo Muster », « Schein Beispiel »).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { medizinProfilSetzen, medizinZuruecksetzen as medizinReset } from "../../modules/verwaltung/medizinUrteil.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import PflichtenDeckung from "../../modules/pflichten/components/PflichtenDeckung.jsx";

const PERSON = { art: "person", id: "ma-1", name: "Theo Muster" };
const JETZT = new Date("2026-10-01T08:00:00Z");
const A = { id: "typ-a", name: "Schein Beispiel A", kategorie: "schein", pflicht: true };
const B = { id: "typ-b", name: "Schein Beispiel B", kategorie: "schein", pflicht: true };
const DOK_A = { id: "d-a", mitarbeiterId: "ma-1", typId: "typ-a", ablaufAm: "2027-01-01",
  pruefung: { status: "geprueft" }, createdAt: "2026-09-01T08:00:00Z" };

const peindre = (quellen, nachweiseFuer) => renderToStaticMarkup(createElement(
  PflichtenDeckung, { objekt: PERSON, jetzt: JETZT, quellen, nachweiseFuer }));
const kopf = (html) => { const i = html.indexOf('data-anker="pflichten.kopf"'); return html.slice(i, html.indexOf("</span>", i)); };
const suche = (docs) => (p) => docs.filter((d) => d.typId === p.nachweisVerlangt.typId)
  .map((d) => ({ id: d.id, typId: d.typId, gueltigBis: d.ablaufAm, pruefung: d.pruefung.status }));

describe("046-5 · 0 obligation couverte n'est pas « teilweise gedeckt »", () => {
  it("deux obligations, aucune pièce : rouge « Nachweis fehlt »", () => {
    const k = kopf(peindre({ dokumentTypen: [A, B], maDokumente: [], funktionen: [] }, () => []));
    expect(k).toMatch(/kf-chip rot/);
    expect(k).toContain("Nachweis fehlt");
    expect(k).not.toContain("teilweise");
  });
  it("TÉMOIN : une couverte sur deux reste orange « teilweise gedeckt »", () => {
    const k = kopf(peindre({ dokumentTypen: [A, B], maDokumente: [DOK_A], funktionen: [] }, suche([DOK_A])));
    expect(k).toMatch(/kf-chip orange/);
    expect(k).toContain("teilweise gedeckt");
  });
  it("TÉMOIN : tout couvert reste vert « gedeckt »", () => {
    const k = kopf(peindre({ dokumentTypen: [A], maDokumente: [DOK_A], funktionen: [] }, suche([DOK_A])));
    expect(k).toMatch(/kf-chip gruen/);
  });
});

describe("D2 · Umfang 0 : la pastille « gedeckt » (interrupteur `pflichten:umfang0_ohne_plakette`)", () => {
  afterEach(() => { _readFromFuerBank(null); });
  it("interrupteur AUS (défaut, prod) : rien ne change — la pastille verte « gedeckt » reste", () => {
    const k = kopf(peindre({ dokumentTypen: [], maDokumente: [], funktionen: [] }, () => []));
    expect(k).toMatch(/kf-chip gruen/);
    expect(k).toContain("gedeckt");
  });
  it("interrupteur AN : ni vert ni « gedeckt », la phrase dit pourquoi", () => {
    _readFromFuerBank({ "pflichten:umfang0_ohne_plakette": "an" });
    const html = peindre({ dokumentTypen: [], maDokumente: [], funktionen: [] }, () => []);
    const k = kopf(html);
    expect(k).not.toMatch(/kf-chip/);
    expect(html).toContain("Umfang: 0");
    expect(html).toContain("Aus den gelesenen Quellen folgt hier keine Pflicht.");
  });
  it("TÉMOIN : interrupteur AN, une obligation couverte garde son vert", () => {
    _readFromFuerBank({ "pflichten:umfang0_ohne_plakette": "an" });
    expect(kopf(peindre({ dokumentTypen: [A], maDokumente: [DOK_A], funktionen: [] }, suche([DOK_A])))).toMatch(/kf-chip gruen/);
  });
  it("TÉMOIN : sans source, « nicht gemessen » reste dit", () => {
    expect(kopf(peindre(null, () => []))).toContain("nicht gemessen");
  });
});

describe("D1 · pièce médicale pour un profil sans droit médical : « nicht bewertet », rien de plus (interrupteur `pflichten:medizin_unbewertet`)", () => {
  const MED = { id: "typ-med", name: "Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true };
  const SCHEIN = { id: "typ-a", name: "Schein Beispiel A", kategorie: "schein", pflicht: true };
  afterEach(() => { medizinReset(); _readFromFuerBank(null); });

  it("interrupteur AUS (défaut, prod) : rien ne change — la ligne dit « Nachweis fehlt » comme avant", () => {
    medizinProfilSetzen("disponent");
    const html = peindre({ dokumentTypen: [MED, SCHEIN], maDokumente: [DOK_A], funktionen: [] }, suche([DOK_A]));
    expect(html).toContain("Nachweis fehlt");
  });

  it("interrupteur AN, profil sans droit : la ligne médicale est « nicht bewertet », pas « Nachweis fehlt » ni « sperrend »", () => {
    _readFromFuerBank({ "pflichten:medizin_unbewertet": "an" });
    medizinProfilSetzen("disponent");
    const html = peindre({ dokumentTypen: [MED, SCHEIN], maDokumente: [DOK_A], funktionen: [] }, suche([DOK_A]));
    const k = kopf(html);
    expect(k).toContain("nicht bewertet");
    expect(k).not.toContain("sperrende Pflicht offen");
    expect(html).toContain("Umfang: 2 · nicht bewertet: 1");
    expect(html).not.toContain("Nachweis fehlt");
  });
  it("TÉMOIN : interrupteur AN, la Verwaltung (droit médical) voit le manque comme avant", () => {
    _readFromFuerBank({ "pflichten:medizin_unbewertet": "an" });
    medizinProfilSetzen("verwaltung");
    const html = peindre({ dokumentTypen: [MED, SCHEIN], maDokumente: [DOK_A], funktionen: [] }, suche([DOK_A]));
    expect(html).toContain("Nachweis fehlt");
  });
});

describe("D3 · un rouge non bloquant à côté d'un « nicht bewertet » (statu quo épinglé)", () => {
  // TRANCHÉ (délégation de le propriétaire du 10.11) : la tête garde l'ordre de
  // dominance du §5 écrit en tête de deckung.js (« Non évalué » d'abord) ;
  // le rouge n'est pas caché pour autant : la ligne reste rouge et visible.
  afterEach(() => { medizinReset(); _readFromFuerBank(null); });
  it("tête bleue « nicht bewertet », ligne « Nachweis fehlt » rouge visible juste dessous", () => {
    _readFromFuerBank({ "pflichten:medizin_unbewertet": "an" });
    medizinProfilSetzen("disponent");
    const MED = { id: "typ-med", name: "Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true };
    const html = peindre({ dokumentTypen: [MED, A], maDokumente: [], funktionen: [] }, () => []);
    expect(kopf(html)).toMatch(/kf-chip blau/);
    expect(html).toContain("kf-item rot");
    expect(html).toContain("Nachweis fehlt");
  });
});
