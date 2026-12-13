// N4 (13.12) · app-B MOYEN — KraftstoffLeitstand.jsx:91-100 : la Durchführung non lue ne fait plus disparaître
// en silence les remboursements « nicht durchgeführt » : compteur « — », phrase à l'écran, Postfach « nicht geladen ».
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("react", async (orig) => { const r = await orig();
  return { ...r, useState: (i) => [i === "anfragen" ? globalThis.__seg || i : typeof i === "function" ? i() : i, () => {}],
    useEffect: () => {}, useLayoutEffect: () => {} }; });
const D = { durch: { isSuccess: true, data: {} } };
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: ({ queryKey }) => (JSON.stringify(queryKey).includes("durchfuehrung") ? D.durch : { isSuccess: true, data: undefined }),
  useQueryClient: () => ({ invalidateQueries: () => {}, setQueryData: () => {} }) }));
vi.mock("../../modules/kraftstoff/hooks.js", async (orig) => ({ ...(await orig()),
  useLeitstand: () => ({ laedt: false, gelesen: true, anfragen: [], rueckzahlungen: [{ id: "r1", status: "offen" }] }),
  useFahrzeuge: () => ({ fahrzeuge: [] }) }));
for (const k of ["LeitstandAnfragen", "LeitstandBelege", "LeitstandRueckzahlungen", "LeitstandBericht", "LeitstandZuordnung", "LeitstandDoppelbelege", "KraftstoffPostfach"])
  vi.doMock(`../../modules/kraftstoff/components/${k}.jsx`, () => ({ default: (p) => createElement("div", { "data-stub": k, "data-rueck": p.rueckFaelle === null ? "null" : Array.isArray(p.rueckFaelle) ? "liste" : "" }) }));
const { DURCH_KEY } = await import("../../modules/durchfuehrung/logic.js");
const lf = await import("../../lib/leseFehler.js");
const { default: Leitstand } = await import("../../modules/kraftstoff/components/KraftstoffLeitstand.jsx");
const html = () => renderToStaticMarkup(createElement(Leitstand, { wer: "Kim", drole: "kraftstoff", weeks: [], mitarbeiter: [], toast: () => {} }));

describe("Kraftstoff · Durchführung non lue", () => {
  beforeEach(() => { globalThis.__seg = "rueck"; D.durch = { isSuccess: true, data: {} }; lf.leseFehlerFrei(DURCH_KEY); });
  it("lecture en erreur : badge « — » nommé, phrase « Durchführung nicht gelesen », pas de chiffre", () => {
    D.durch = { isSuccess: false, isError: true, data: undefined };
    const h = html();
    expect(h).toContain('data-anker="kraftstoff.rueck-ungelesen"');
    expect(h).toContain("Durchführung nicht gelesen — Rückzahlungsfälle unvollständig");
    expect(h).toContain('data-anker="kraftstoff.durchfuehrung-ungelesen"');
  });
  it("Postfach : les cas de remboursement passent « nicht geladen » (null), jamais une liste vide", () => {
    globalThis.__seg = "postfach";
    D.durch = { isSuccess: false, isError: true, data: undefined };
    expect(html()).toContain('data-stub="KraftstoffPostfach" data-rueck="null"');
    D.durch = { isSuccess: true, data: {} };
    expect(html()).toContain('data-stub="KraftstoffPostfach" data-rueck="liste"');
  });
  it("sGet tombé (succès apparent, Lesefehler-Stand posé) : même chose", () => {
    lf.leseFehlerMelden(DURCH_KEY, new Error("Failed to fetch"));
    expect(lf.leseFehlerFuer(DURCH_KEY)).toBeTruthy();
    expect(html()).toContain('data-anker="kraftstoff.rueck-ungelesen"');
  });
  it("en cours de lecture : aucun chiffre incomplet (ni « — » ni phrase) ; Postfach « nicht geladen »", () => {
    D.durch = { isSuccess: false, isPending: true, data: undefined };
    const h = html();
    expect(h).not.toMatch(/Rückzahlungen<i class="seg-badge">/);
    expect(h).not.toContain("Durchführung nicht gelesen");
    globalThis.__seg = "postfach";
    expect(html()).toContain('data-rueck="null"');
  });
  it("lue : le compteur chiffré revient, sans la phrase", () => {
    const h = html();
    expect(h).not.toContain("Durchführung nicht gelesen");
    expect(h).toMatch(/Rückzahlungen<i class="seg-badge">1<\/i>/);
  });
});
