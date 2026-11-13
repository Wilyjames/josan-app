// P085-6 (= P030-2) — la loupe titre un Antrag avec le libellé allemand de son type, jamais la clé brute.
// Libellé TRANCHÉ (PROTOCOLE §5, verdict M2.v17) : celui de ANTRAG_TYP (« Urlaub / Abwesenheit »,
// « Schicht-Tausch »), le même que l'écran des Anträge. Le banc d'origine du parcours
// (globalsuche-antrag-titel-deutsch.rouge, qui attend « Urlaub ») reste rouge sur a/parcours-085-1111, inchangé.
// Banc écrit par M2.ouv-p076-100, 11.11.2026 : rouge sur 2a8b95bc09, vert sur la prod ce9a01c266.
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";
import { DISPO_ALLOW } from "../../lib/roles.js";

const ANTRAEGE = [
  { id: "p85-1", typ: "urlaub", art: "Urlaub", name: "Erfunden Eins", status: "eingereicht", detail: "Urlaub: Familienfeier" },
  { id: "p85-2", typ: "tausch", name: "Erfunden Zwei", status: "eingereicht", detail: "Tausch: Familientermin" },
];
const titel = (q) => sucheAlles(q, { sd: { mitarbeiter: [] }, weeks: [], material: {}, antraege: ANTRAEGE, allow: DISPO_ALLOW.einsatzleiter, uebersetze: (s) => s })
  .filter((x) => x.ic === "📩").map((x) => x.titel);

describe("P085-6 — un Antrag trouvé porte le nom allemand tranché de son type", () => {
  it("jamais la clé brute (« urlaub », « tausch ») ; le libellé de ANTRAG_TYP", () => {
    expect(titel("familienfeier")).toEqual(["Erfunden Eins — Urlaub / Abwesenheit"]);
    expect(titel("familientermin")).toEqual(["Erfunden Zwei — Schicht-Tausch"]);
    for (const t of [...titel("familienfeier"), ...titel("familientermin")]) expect(t).not.toMatch(/— (urlaub|tausch)$/);
  });
});
