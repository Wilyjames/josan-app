// ============================================================
//  08.11.2026 · MA-DESIGN (A 13:44Z, résidu S1, DEV palette) — le premier compte de « Für dich » est le compte final.
//  Les documents du monde palette (palette.demodata.js : LN, Checkliste, Kontrolle, signatures des autres) se sèment
//  par les portes, après le montage ; « Dokument(e) zur Unterschrift » arrivait après le premier compte.
//  ① monde palette, semis pas fini : `gelesen` faux (squelette) même si toutes les autres sources sont lues ;
//  ② semis fini (paletteSaatFertig, après relecture et repos des requêtes) : `gelesen` vrai ;
//  ③ hors palette (prod, bancs) : prêt dès le départ, rien ne change ;
//  ④ le semis se déclare prêt en finally (erreur comprise) et attend le repos des lectures.
//  Sonde navigateur (arbre ma + 2b 52253842e5, 4 moments × 3) : une seule valeur après le squelette, 12/12 —
//  05:40 « 10 offen » (2 Dokumente), 10:30 « 9 » (3), 15:30 « 6 » (3), So. 08:00 « 4 ». Mutant `saatBereit` retiré :
//  « 9 offen » puis « 10 offen ».
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHeuteAufgaben } from "../../maHeute/aufgabenQuellen.js";
import { paletteSaatFertig, paletteSaatZuruecksetzen, paletteSaatIstFertig } from "../paletteSaat.js";

const ME = { id: "ma-13", name: "MA-13" };
function gelesen() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []); qc.setQueryData(["kraftstoff", "uebersicht", "ma-13"], { anfragen: [] });
  qc.setQueryData(["team-gruppen-meine", "heute"], null); qc.setQueryData(["ln", "state"], {});
  const aus = {};
  function Sonde() { aus.g = useHeuteAufgaben({ basis: [], basisGelesen: true, me: ME, name: "MA-13", heute: [], mappe: { schichten: [] } }).gelesen; return null; }
  renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde /></QueryClientProvider>);
  return aus.g;
}

describe("monde palette · le premier compte de Für dich est le compte final", () => {
  it("③ hors palette (ici, sans fenêtre) : prêt dès le départ", () => {
    expect(paletteSaatIstFertig()).toBe(true);
    expect(gelesen()).toBe(true);
  });
  it("① semis palette en cours : squelette, aucun compte", () => {
    paletteSaatZuruecksetzen(true);
    try { expect(gelesen()).toBe(false); } finally { paletteSaatZuruecksetzen(false); }
  });
  it("② semis fini : le compte", () => {
    paletteSaatZuruecksetzen(true); paletteSaatFertig();
    expect(gelesen()).toBe(true);
  });
  it("④ le semis se déclare prêt en finally, après relecture et repos des lectures", () => {
    const q = readFileSync(new URL("../../../lib/demo/palette.demodata.js", import.meta.url), "utf8");
    expect(q).toContain("try { return await seedeDokumente(l); } finally {");
    expect(q).toContain("calme = queryClient.isFetching() ? 0 : calme + 1;");
    // C (A 15:20Z) : en finally, sans l'attendre (la chaîne attend ce semis) ; prêt à la fin de la chaîne, après relecture.
    expect(q).toContain("finally { nachDerSaat(); }");
    expect(q).toMatch(/async function nachDerSaat\(\) \{[\s\S]*?invalidateQueries\(\)[\s\S]*?isFetching[\s\S]*?paletteSaatFertig\(\);\n\}/);
  });
});
