// ============================================================
//  08.11.2026 · MA-DESIGN (C 11:06Z via A) — « Für dich » / « Vor deiner Schicht » ne montre ses comptes qu'une fois
//  TOUTES les sources lues (Mappe + LN = basisGelesen, Fahrgemeinschaft, Kraftstoff, Unterweisung de Team, Aushänge) ;
//  entre-temps un squelette, sans un chiffre (C a vu « 4 offen · 0/4 » faux sous charge).
//  ① la carte, sources partielles : ni « offen », ni anneau, ni ligne ; ② lue : les comptes ;
//  ③ MaHeute : `gelesen` faux → le squelette ; ④ la règle de l'hôte compte la Unterweisung de Team (sauf viewAs).
//  Mutants tués : `bereit` ignoré (①③) ; gruppenQ retiré de `gelesen` (④).
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import MaHeute, { AufgabenKarte } from "../MaHeute.jsx";
import { heuteSeed } from "../vorschau/heuteSeed.js";

const L = [{ id: "a", g: 0, verb: "Dokumente zur Unterschrift", zahl: 2 }, { id: "b", g: 1, verb: "Schichten bestätigen" },
  { id: "c", g: 1, verb: "PSA" }, { id: "d", g: 2, verb: "Verfügbarkeit pflegen" }];

describe("Für dich · aucun compte avant que tout soit lu", () => {
  it("① sources partielles : le squelette, aucun chiffre", () => {
    const h = renderToStaticMarkup(<AufgabenKarte liste={L} erledigt={0} titel="Für dich" bereit={false} />);
    expect(h).toContain('data-anker="heute.aufgaben.laedt"');
    expect(h).toContain('aria-busy="true"');
    expect(h).not.toMatch(/offen|0\/4|\b4\b|Schichten bestätigen/);
  });
  it("② tout lu : « 4 offen » et les lignes", () => {
    const h = renderToStaticMarkup(<AufgabenKarte liste={L} erledigt={0} titel="Für dich" bereit />);
    expect(h).toContain("4 offen");
    expect(h).toContain("Schichten bestätigen");
    expect(h).not.toContain("heute.aufgaben.laedt");
  });
  it("③ MaHeute : gelesen faux → squelette ; vrai → les comptes", () => {
    const rend = (gelesen) => { const seed = heuteSeed("frei"); const qc = new QueryClient();
      const vorgabe = { ...seed.props.vorgabe, aushaenge: [], aufgaben: { liste: L, erledigt: 0, gelesen } };
      return renderToStaticMarkup(<QueryClientProvider client={qc}><MaHeute {...seed.props} vorgabe={vorgabe} /></QueryClientProvider>); };
    expect(rend(false)).toContain("heute.aufgaben.laedt");
    expect(rend(false)).not.toContain("4 offen");
    expect(rend(true)).toContain("4 offen");
  });
  it("④ la règle de l'hôte : la Unterweisung de Team compte (sauf viewAs)", () => {
    const q = readFileSync(new URL("../../maHeute/aufgabenQuellen.js", import.meta.url), "utf8");
    expect(q).toContain('kfStatus.status === "success" && (nurLesen || gruppenQ.isSuccess);');
  });
});
