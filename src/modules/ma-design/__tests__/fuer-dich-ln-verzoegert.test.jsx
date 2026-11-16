// ============================================================
//  08.11.2026 · MA-DESIGN (A 12:28Z, css 9nzm · S1) — « Für dich » attend AUSSI le Leistungsnachweis.
//  Mesure de C : SKEL 30 ms, puis « 3 offen · 0/3 » ~600 ms, puis « 4 offen · 0/4 » : l'hôte (useMaLnOffen) rend une
//  liste vide avant que state:ln soit lu, et basisGelesen passait vrai trop tôt.
//  ① la source LN retardée (lnRepository.list ne répond pas) : le squelette, jamais un compte partiel ;
//  ② la source LN lue (même clé ["ln","state"] que l'hôte) : « 4 offen » et l'anneau 0/4.
//  Mutant tué : `lnQ.isSuccess` retiré de `gelesen` (① montre « 3 offen »).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../../ln/repository.js", () => ({ lnRepository: { list: () => new Promise(() => {}) } }));

const { useHeuteAufgaben } = await import("../../maHeute/aufgabenQuellen.js");
const { AufgabenKarte } = await import("../MaHeute.jsx");

const me = { id: "ma-13", name: "MA-13" };
const drei = [{ id: "unterschreiben", g: 0, verb: "Dokumente zur Unterschrift", zahl: 2 },
  { id: "bestaetigen", g: 1, verb: "Schichten bestätigen" }, { id: "x", g: 1, verb: "Etwas" }];
const ln = { id: "ln", g: 0, verb: "Leistungsnachweise offen", zahl: 3 };

function qcMit(lnGelesen) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
  qc.setQueryData(["kraftstoff", "uebersicht", "ma-13"], { anfragen: [] });
  qc.setQueryData(["team-gruppen-meine", "heute"], { gruppen: [] });
  qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: [] });
  qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  if (lnGelesen) qc.setQueryData(["ln", "state"], {});
  return qc;
}
// L'hôte tel qu'il est : liste LN vide (donc basisGelesen vrai) tant que state:ln n'est pas lu.
function rend(lnGelesen) {
  function Karte() {
    const a = useHeuteAufgaben({ basis: lnGelesen ? [...drei, ln] : drei, basisGelesen: true, me, name: "MA-13",
      heute: [], mappe: { schichten: [] }, verf: { "ma-13": { [new Date().toISOString().slice(0, 10)]: "x" } }, jetzt: new Date(2026, 10, 8, 9) });
    return <AufgabenKarte liste={a.liste.filter((z) => z.id !== "verfuegbarkeit")} erledigt={a.erledigt} titel="Für dich" bereit={a.gelesen} />;
  }
  return renderToStaticMarkup(<QueryClientProvider client={qcMit(lnGelesen)}><Karte /></QueryClientProvider>);
}

describe("Für dich · la source Leistungsnachweis en retard", () => {
  it("① LN pas encore lu : le squelette, jamais « 3 offen · 0/3 »", () => {
    const h = rend(false);
    expect(h).toContain('data-anker="heute.aufgaben.laedt"');
    expect(h).not.toMatch(/\d offen|0\/3/);
  });
  it("② LN lu : « 4 offen » et 0/4", () => {
    const h = rend(true);
    expect(h).not.toContain("heute.aufgaben.laedt");
    expect(h).toContain("4 offen");
    expect(h).toMatch(/0\s*\/\s*4|0\/4/);
  });
});

describe("M13 (C.rel-cets m2) · la liste se recalcule quand la Unterweisung de Team ou la vue changent", () => {
  it("le useMemo de useHeuteAufgaben dépend de gruppenQ.data et de nurLesen", async () => {
    const { readFileSync } = await import("node:fs");
    const q = readFileSync(new URL("../../maHeute/aufgabenQuellen.js", import.meta.url), "utf8");
    expect(q).toContain("}, [basis, basisErledigt, kf.anfragen, fgQ.data, gruppenQ.data, nurLesen, ");
  });
});
