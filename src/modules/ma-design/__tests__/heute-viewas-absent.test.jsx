// ============================================================
//  08.11.2026 · FIX-HEUTE — viewAs sur Heute (A 16:11Z) : en lecture seule, un geste impossible est ABSENT, pas
//  grisé (« In dieser Ansicht nicht verfügbar ») — même règle que Team (team-viewas-real) et Material/Tank (viewas-absent).
//  ① vor : « Ich bin vor Ort » et « Abweichung melden » absents sous nurLesen, présents sans ; le Chat et la Route restent ;
//  ② nach : « Öffnen und unterschreiben » devient « Öffnen » (on lit, on ne signe pas) ;
//  ③ sans porte (onPlan / tuer / onLesen nuls) : aucun bouton grisé, la ligne reste lisible ;
//  ④ HeuteHeld (repli ma.heute=alt) : HeuteCheckin rend null sous nurLesen ;
//  ⑤ source : plus aucun `disabled={… nurLesen …}` ni « In dieser Ansicht nicht verfügbar » dans MaHeute / HeuteHeld.
//  Mutant (⑤ et ①) : remettre le bouton grisé (`disabled={nurLesen || …}` au check-in) → ROUGE.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaHeute from "../MaHeute.jsx";
import { heuteSeed } from "../vorschau/heuteSeed.js";

const rend = (moment, nurLesen, aendern = (p) => p) => {
  const seed = heuteSeed(moment);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: moment === "vor" ? [] : seed.checkins });
  qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
  const props = aendern({ ...seed.props, q: { ...seed.props.q, nurLesen } });
  return renderToStaticMarkup(<QueryClientProvider client={qc}><MaHeute {...props} /></QueryClientProvider>);
};
const GRAU = /<button[^>]*disabled=""[^>]*title="In dieser Ansicht nicht verfügbar"|In dieser Ansicht nicht verfügbar/;

describe("FIX-HEUTE · viewAs : gestes absents, pas grisés", () => {
  it("① vor : check-in et Abweichung absents sous nurLesen, présents sans ; Chat et Route restent", () => {
    const an = rend("vor", false), aus = rend("vor", true);
    expect(an).toContain('data-anker="heute.checkin"');
    expect(an).toContain('data-anker="heute.abweichung"');
    expect(aus).not.toContain('data-anker="heute.checkin"');
    expect(aus).not.toContain("Ich bin vor Ort");
    expect(aus).not.toContain('data-anker="heute.abweichung"');
    for (const h of [an, aus]) { expect(h).toContain('data-anker="heute.schicht-chat"'); expect(h).toContain('data-anker="heute.route"'); }
    expect(aus).not.toMatch(GRAU);
  });
  it("② nach : on ouvre, on ne signe pas", () => {
    const an = rend("nach", false), aus = rend("nach", true);
    expect(an).toContain("Öffnen und unterschreiben");
    expect(aus).not.toContain("Öffnen und unterschreiben");
    expect(aus).toContain('data-anker="sakra-mappe-zu-oeffnen"');
  });
  it("③ sans porte : pas de bouton grisé, la ligne reste lisible", () => {
    const ohne = (p) => ({ ...p, onPlan: null, onAushaenge: null,
      vorgabe: p.vorgabe && p.vorgabe.aufgaben ? { ...p.vorgabe, aufgaben: { ...p.vorgabe.aufgaben, liste: p.vorgabe.aufgaben.liste.map((z) => ({ ...z, tuer: null })) } } : p.vorgabe });
    for (const m of ["vor", "frei"]) {
      const h = rend(m, true, ohne);
      expect(h).not.toMatch(GRAU);
      expect(h).not.toMatch(/<button[^>]*data-anker="start\.ma\.tun"/);
      expect(h).toMatch(/<div class="mx-task" data-anker="start\.ma\.tun"/);
    }
    const f = rend("frei", true, ohne);
    expect(f).toContain("Nächste Schicht: Mo., 07:00 · BS-014");
    expect(f).not.toMatch(/<button[^>]*data-anker="start\.ma\.naechste"/);
  });
  it("⑤ source : aucun geste grisé par nurLesen, aucun « nicht verfügbar »", () => {
    const quellen = ["../MaHeute.jsx", "../../maHeute/components/HeuteHeld.jsx"].map((n) => readFileSync(new URL(n, import.meta.url), "utf8"));
    const grau = (s) => /disabled=\{[^}]*nurLesen/.test(s) || s.includes("In dieser Ansicht nicht verfügbar");
    for (const s of quellen) {
      expect(grau(s)).toBe(false);
      // le mutant : le bouton grisé de jadis → ROUGE
      expect(grau(s.replace('disabled={!!tagFehler || sa.laedt}', 'disabled={nurLesen || !!tagFehler || sa.laedt}'))).toBe(true);
    }
  });
});
