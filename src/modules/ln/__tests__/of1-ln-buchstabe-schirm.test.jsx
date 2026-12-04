// ============================================================
//  OF-1 « Offenbach » (M9, 03.12.2026) — la lettre du numéro de LN dans le réglage du projet (ProjektLnModus).
//  Sous la clé ln:projekt_buero_1203 seule (l'écran la garde), et pour un projet Büro seulement : champ
//  « LN-Buchstabe », prérempli par la lettre stockée, sinon par la proposition (F/K/L/M), JAMAIS écrit sans
//  « Buchstabe speichern ». Leitung seule ; doublon / mauvaise lettre refusés avant l'écriture. AUS : rien.
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientContext, QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { PROJEKTE_QK } from "../../projekte/repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { lnProjektBueroSetzen, LN_PROJEKT_BUERO_SCHALTER } from "../projektBuero.js";
import ProjekteBereich from "../../projekte/components/ProjekteBereich.jsx";
import ProjektLnModus, { ProjektLnBuchstabe } from "../../projekte/components/ProjektLnModus.jsx";
import { flach, alle } from "../../projekte/__tests__/rev-projekte-1111-flach.js";

const B = "infrago_buero";
const P = { id: "p-of1", titel: "Offenbach Mühlberg (erfunden)", kunde: "OF1-Kunde", budget: { gesamt: 1000 }, baustellen: [], anrs: [], ln_modus: B };
const ANDERE = { id: "p-k", titel: "Kaiserlei (erfunden)", ln_modus: B, ln_buchstabe: "K" };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); lnProjektBueroSetzen(null); _readFromFuerBank({}); });
afterEach(() => { setDemo(false); _readFromFuerBank(null); lnProjektBueroSetzen(null); });

function detail(drole, projekte = [P]) {
  queryClient.setQueryData(PROJEKTE_QK, { projekte, nachtraege: [], kataloge: {} });
  const baum = flach(ProjekteBereich, { data: { weeks: [] }, drole, toast: () => {} },
    { zustand: { 1: projekte[0].id }, kontexte: new Map([[QueryClientContext, queryClient]]) });
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}>{baum}</QueryClientProvider>);
}
const sektion = (projekt, darf, projekte = [projekt]) => renderToStaticMarkup(<ProjektLnModus projekt={projekt} projekte={projekte} darf={darf} setzen={() => {}} />);
/** Le champ (rendu à plat, état = { 0: entwurf, 1: fehler }), et ses gestes. */
function feld(props, zustand = {}) {
  const baum = flach(ProjektLnBuchstabe, props, { zustand });
  return { baum, input: alle(baum, (n) => n.type === "input")[0], knopf: alle(baum, (n) => n.type === "button")[0] };
}

describe("AUS : rien", () => {
  it("clé absente : aucun « LN-Buchstabe » dans le détail ouvert, même pour un projet Büro qui porte une lettre", () => {
    for (const d of ["master", "projektmanager"]) {
      const h = detail(d, [{ ...P, ln_buchstabe: "F" }]);
      expect(h, d).toContain("Offenbach Mühlberg (erfunden)");
      expect(h.includes("LN-Buchstabe"), d).toBe(false);
      expect(h.includes("Buchstabe speichern"), d).toBe(false);
    }
  });
});

describe("AN : la lettre", () => {
  beforeEach(() => { _readFromFuerBank({ [LN_PROJEKT_BUERO_SCHALTER]: "an" }); });
  it("projet Standard : pas de champ ; projet Büro : le champ, sous le réglage", () => {
    expect(sektion({ ...P, ln_modus: null }, true)).not.toContain("LN-Buchstabe");
    const h = detail("master");
    expect(h).toContain("LN-Buchstabe");
    expect(h).toContain("Buchstabe speichern");
  });
  it("proposition préremplie (Mühlberg → F), marquée « noch nicht gespeichert » ; lettre stockée : affichée telle quelle", () => {
    const s = sektion(P, true);
    expect(s).toMatch(/value="F"/);
    expect(s).toContain("Vorschlag: F — noch nicht gespeichert.");
    const g = sektion({ ...P, ln_buchstabe: "Q" }, true);
    expect(g).toMatch(/value="Q"/);
    expect(g).not.toContain("Vorschlag");
  });
  it("jamais imposée : le rendu n'écrit rien ; seul « Buchstabe speichern » écrit", () => {
    const gesetzt = [];
    sektion(P, true);
    const f = feld({ projekt: P, projekte: [P], darf: true, setzen: (x) => gesetzt.push(x) });
    expect(gesetzt).toEqual([]);
    f.knopf.props.onClick();
    expect(gesetzt).toEqual([{ ln_buchstabe: "F" }]);
  });
  it("doublon parmi les projets Büro : refusé avant l'écriture ; mauvaise lettre : refusée ; une lettre libre passe", () => {
    const gesetzt = [];
    const setzen = (x) => gesetzt.push(x);
    const doppelt = feld({ projekt: P, projekte: [P, ANDERE], darf: true, setzen }, { 0: "K" });
    expect(doppelt.input.props.value).toBe("K");
    doppelt.knopf.props.onClick();
    feld({ projekt: P, projekte: [P], darf: true, setzen }, { 0: "1" }).knopf.props.onClick();
    expect(gesetzt).toEqual([]);
    feld({ projekt: P, projekte: [P, ANDERE], darf: true, setzen }, { 0: "L" }).knopf.props.onClick();
    expect(gesetzt).toEqual([{ ln_buchstabe: "L" }]);
  });
  it("sans prop `projekte` (l'écran Projekte n'est pas touché) : la liste vient du cache PROJEKTE_QK", () => {
    const gesetzt = [];
    queryClient.setQueryData(PROJEKTE_QK, { projekte: [P, ANDERE], nachtraege: [], kataloge: {} });
    feld({ projekt: P, darf: true, setzen: (x) => gesetzt.push(x) }, { 0: "K" }).knopf.props.onClick();
    expect(gesetzt).toEqual([]);
    queryClient.clear();
    feld({ projekt: P, darf: true, setzen: (x) => gesetzt.push(x) }, { 0: "K" }).knopf.props.onClick();
    expect(gesetzt).toEqual([{ ln_buchstabe: "K" }]);
  });
  it("la saisie : en majuscule, une seule lettre", () => {
    const f = feld({ projekt: P, projekte: [P], darf: true, setzen: () => {} });
    expect(f.input.props.maxLength).toBe(1);
    expect(f.input.props.disabled).toBe(false);
  });
  it("hors Leitung : champ en lecture, pas de bouton", () => {
    const s = sektion({ ...P, ln_buchstabe: "F" }, false);
    expect(s).toMatch(/<input[^>]*value="F"[^>]*disabled=""|<input[^>]*disabled=""[^>]*value="F"/);
    expect(s).not.toContain("Buchstabe speichern");
    const h = detail("projektmanager", [{ ...P, ln_buchstabe: "F" }]);
    expect(h).toContain("LN-Buchstabe");
    expect(h).not.toContain("Buchstabe speichern");
  });
  it("320 px : le champ est étroit (3.5em) et ne force aucune largeur de page", () => {
    const s = sektion(P, true);
    expect(s).toMatch(/width:3\.5em/);
    expect(s).not.toMatch(/min-width|width:\s*\d{3,}px/);
  });
});
