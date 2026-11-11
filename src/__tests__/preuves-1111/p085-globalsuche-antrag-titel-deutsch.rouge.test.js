// ROUGE VOULU : la recherche globale titre un Antrag avec la clé brute du type (« … — urlaub », « … — tausch »)
// au lieu du libellé allemand — à verdir par la correction dans src/lib/globalSuche.js (l. 212).
// ============================================================
//  PARCOURS 085 (11.11.2026) : vu à l'écran (Ctrl K « Urlaub » : « Dorian … — urlaub »). Ici pour un profil
//  qui A la vue « antr » (Einsatzleitung) : P085-2 retire ces lignes au profil sans la vue, pas celle-ci.
// ============================================================
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";
import { DISPO_ALLOW } from "../../lib/roles.js";

const ANTRAEGE = [
  { id: "p85-1", typ: "urlaub", art: "Urlaub", name: "Erfunden Eins", status: "eingereicht", detail: "Urlaub: Familienfeier" },
  { id: "p85-2", typ: "tausch", name: "Erfunden Zwei", status: "eingereicht", detail: "Tausch: Familientermin" },
];
const titel = (q) => sucheAlles(q, { sd: { mitarbeiter: [] }, weeks: [], material: {}, antraege: ANTRAEGE, allow: DISPO_ALLOW.einsatzleiter, uebersetze: (s) => s })
  .filter((x) => x.ic === "📩").map((x) => x.titel);

describe("PARCOURS 085 — un Antrag trouvé porte son nom allemand", () => {
  it("ROUGE : jamais la clé brute (« urlaub », « tausch ») dans le titre", () => {
    expect(titel("familienfeier")).toEqual(["Erfunden Eins — Urlaub"]);
    expect(titel("familientermin")).toEqual(["Erfunden Zwei — Schicht-Tausch"]);
  });
});
