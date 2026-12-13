// N4 (13.12) · rapport N2 « faux zéros » — Material-QR et Kraftstoff-Leitstand.
// Une donnée non lue (lecture tombée) ou pas encore chargée n'est jamais un 0 : l'écran le dit.
// Clé fix:kein_falscher_null_1213 (AUS par défaut) : AUS = le rendu d'hier, AN = aucun chiffre inventé ;
// donnée lue = le vrai chiffre, clé ou pas.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("react", async (orig) => { const r = await orig();
  return { ...r, useState: (i) => [i === "anfragen" ? globalThis.__seg || i : typeof i === "function" ? i() : i, () => {}],
    useEffect: () => {}, useLayoutEffect: () => {} }; });
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: () => ({ isSuccess: true, data: undefined }),
  useQueryClient: () => ({ invalidateQueries: () => {}, setQueryData: () => {} }) }));
const LT = { wert: null };
vi.mock("../../modules/kraftstoff/hooks.js", async (orig) => ({ ...(await orig()),
  useLeitstand: () => LT.wert, useFahrzeuge: () => ({ fahrzeuge: [] }) }));
for (const k of ["LeitstandAnfragen", "LeitstandBelege", "LeitstandRueckzahlungen", "LeitstandBericht", "LeitstandZuordnung", "LeitstandDoppelbelege", "KraftstoffPostfach"])
  vi.doMock(`../../modules/kraftstoff/components/${k}.jsx`, () => ({ default: () => createElement("div", { "data-stub": k }) }));
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { KEIN_FALSCHER_NULL_SCHALTER } = await import("../../lib/keinFalscherNull.js");
const { default: Leitstand } = await import("../../modules/kraftstoff/components/KraftstoffLeitstand.jsx");
const { default: Verfolgung } = await import("../../modules/material/components/MaterialVerfolgung.jsx");

const an = (x) => _readFromFuerBank(x ? { [KEIN_FALSCHER_NULL_SCHALTER]: "an" } : {});
const lt = (z) => ({ laedt: false, fehler: false, gelesen: true, anfragen: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], erneut: () => {}, ...z });
const kf = () => renderToStaticMarkup(createElement(Leitstand, { wer: "Kim", drole: "kraftstoff", weeks: [], mitarbeiter: [], toast: () => {} }));
const mat = (z) => ({ inventar: [], bewegungen: [], rueckgaben: [], verbrauch: [], nichtErhalten: null, refresh: () => {}, ...z });
const mq = (m) => renderToStaticMarkup(createElement(Verfolgung, { mat: m, weeks: [], mitarbeiter: [], wer: "Kim", toast: () => {}, drole: "material" }));
const ohneTags = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("Kraftstoff-Leitstand · kein falscher Null", () => {
  beforeEach(() => { globalThis.__seg = "anfragen"; an(false); });
  it("AN, lecture tombée : « nicht gelesen » en tête et au corps, aucun onglet chiffré, aucun 0", () => {
    an(true); LT.wert = lt({ fehler: true, gelesen: false });
    const h = kf();
    expect(h).toContain("Kraftstoff-Anfragen nicht gelesen");
    expect(h).toContain('data-anker="kraftstoff.nicht-gelesen-fehler"');
    expect(h).toContain("Erneut laden");
    expect(h).not.toContain('data-stub="LeitstandAnfragen"');
    expect(ohneTags(h)).not.toMatch(/\(0\)|\b0 offen|Alles erledigt|Keine neue Kraftstoff-Anfrage/);
  });
  it("AN, en cours : « Wird geladen … », aucun onglet chiffré, aucun 0", () => {
    an(true); LT.wert = lt({ laedt: true, gelesen: false });
    const h = kf();
    expect(h).toContain('data-anker="kraftstoff.nicht-gelesen-laedt"');
    expect(h).not.toContain('data-stub="LeitstandAnfragen"');
    expect(ohneTags(h)).not.toMatch(/\(0\)|\b0 offen|Alles erledigt|Keine neue Kraftstoff-Anfrage/);
  });
  it("AN, Einstellungen restent ouvrables sur une lecture tombée", () => {
    an(true); LT.wert = lt({ fehler: true, gelesen: false }); globalThis.__seg = "einstellungen";
    const h = kf();
    expect(h).not.toContain('data-anker="kraftstoff.nicht-gelesen-fehler"');
    expect(h).toContain("Kraftstoff-Anfragen nicht gelesen");
  });
  it("AN, lu : le vrai chiffre et l'onglet", () => {
    an(true); LT.wert = lt({ anfragen: [{ id: "a1", status: "eingereicht", name: "X" }] });
    const h = kf();
    expect(h).toContain('data-stub="LeitstandAnfragen"');
    expect(h).not.toContain("nicht gelesen");
    expect(h).toMatch(/Anfragen<i class="seg-badge">1<\/i>/);
  });
  it("AUS : l'écran d'hier (corps chiffré rendu sur une lecture tombée)", () => {
    LT.wert = lt({ fehler: true, gelesen: false });
    const h = kf();
    expect(h).toContain('data-stub="LeitstandAnfragen"');
    expect(h).not.toContain("kraftstoff.nicht-gelesen");
  });
});

describe("Material-QR · kein falscher Null", () => {
  beforeEach(() => an(false));
  it("AN, lecture tombée : « Inventar nicht gelesen », état de la maison, aucun 0", () => {
    an(true);
    const h = mq(mat({ gelesen: false, fehler: true }));
    expect(h).toContain("Inventar nicht gelesen");
    expect(h).toContain('data-anker="material-qr.nicht-gelesen-fehler"');
    expect(ohneTags(h)).not.toMatch(/(^|\s)0(\s|$)|\(0\)|Alles zurück im Lager/);
  });
  it("AN, en cours : « Wird geladen … », aucun 0", () => {
    an(true);
    const h = mq(mat({ laedt: true, gelesen: false }));
    expect(h).toContain('data-anker="material-qr.nicht-gelesen-laedt"');
    expect(ohneTags(h)).not.toMatch(/(^|\s)0(\s|$)|\(0\)|Alles zurück im Lager/);
  });
  it("AN, lu et vide : le vrai zéro (« Alles zurück im Lager »)", () => {
    an(true);
    const h = mq(mat({ gelesen: true }));
    expect(h).not.toContain("nicht gelesen");
    expect(h).toContain("Alles zurück im Lager");
  });
  it("AUS : l'écran d'hier", () => {
    const h = mq(mat({ gelesen: false, fehler: true }));
    expect(h).not.toContain("material-qr.nicht-gelesen");
    expect(h).toContain("Alles zurück im Lager");
  });
});
