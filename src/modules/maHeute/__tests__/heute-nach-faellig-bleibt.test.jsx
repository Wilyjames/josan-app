// ============================================================
//  08.11.2026 · MA-DESIGN (A 15:43Z, DÉCIDÉ) — remplace la règle L3 (36b808c3a5, 07.11, prise d'une démo, pas de le propriétaire) :
//  c'est l'IMAGE qui fait foi (heute-nach.png). Une PSA ou une Präsenz jamais confirmée reste DUE après la fin de la
//  Schicht ; ce qui disparaît, c'est seulement ce qui a été FAIT.
//  ① Schicht 07:00–15:00, il est 16:00 (nach), PSA et Präsenz non faites : les deux lignes restent dans « Für dich » ;
//  ② les mêmes, FAITES (psaq, anwesen) : elles partent et comptent comme faites ;
//  ③ pendant la Schicht, rien ne change (les deux lignes, non faites).
//  Mutant tué : `if (schichtPhase(s, zeit).phase === "nach") continue;` remis dans la boucle → ① rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHeuteAufgaben } from "../aufgabenQuellen.js";

const SCHICHT = { id: "s1", dd: "2026-11-09", von: "07:00", bis: "15:00", funktion: "Sakra", baustelle: "BS-021", binSakra: true, team: [{ id: "t1" }, { id: "t2" }] };
function lauf({ uhr, psaq = {}, anwesen = {} }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, enabled: false } } });
  qc.setQueryData(["team-gruppen-meine", "heute"], { gruppen: [] });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
  qc.setQueryData(["ln", "state"], {});
  let out = null;
  function Sonde() { out = useHeuteAufgaben({ basis: [], me: { id: "ma-13", name: "MA-13" }, name: "MA-13", heute: [SCHICHT], psaq, anwesen, jetzt: new Date(2026, 10, 9, ...uhr), nurLesen: true }); return null; }
  renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde /></QueryClientProvider>);
  return { ids: out.liste.map((z) => z.id), erledigt: out.erledigt };
}

describe("Heute · après la Schicht, un dû non fait reste dû (l'image prime sur L3)", () => {
  it("① nach, PSA et Präsenz non faites : elles restent", () => {
    const { ids } = lauf({ uhr: [16, 0] });
    expect(ids).toContain("psa-s1");
    expect(ids).toContain("praesenz-s1");
  });
  it("② nach, faites : elles partent et comptent", () => {
    const { ids, erledigt } = lauf({ uhr: [16, 0], psaq: { s1: true }, anwesen: { t1: true, t2: true } });
    expect(ids).not.toContain("psa-s1");
    expect(ids).not.toContain("praesenz-s1");
    expect(erledigt).toBeGreaterThanOrEqual(2);
  });
  it("③ pendant la Schicht : les deux lignes, non faites", () => {
    const { ids } = lauf({ uhr: [10, 30] });
    expect(ids).toEqual(expect.arrayContaining(["psa-s1", "praesenz-s1"]));
  });
});
