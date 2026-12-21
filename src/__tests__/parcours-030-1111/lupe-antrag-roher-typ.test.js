// P030-2 · CORRIGÉ le 11.11.2026 dans src/lib/globalSuche.js. Constat d'origine (rouge voulu avant) : la loupe écrit l'Antrag « Linus Tannreich — urlaub » (clé interne en minuscules) et sa ligne
// « Krank 2026-11-11 » (date ISO) — à verdir par la correction dans src/lib/globalSuche.js (l. 212-213 :
// le titre prend le libellé du type, `ANTRAG_TYP[a.typ].l` de src/modules/dispoteam/komm/kommRubriken.js ;
// le sous-titre écrit ses dates TT.MM.JJJJ).
//
// PARCOURS 030 (Einsatzleitung, bureau et téléphone, 11.11.2026), monde de banc local : loupe « Urlaub » →
// « 📩 Linus Tannreich — urlaub · Antrag · Urlaub – Demo » ; « Krank » → « Sverre Morgental — krank · Antrag · Krank
// 2026-11-11 » ; « Vorschuss » → « Joris Fernbach — vorschuss ». Le détail ISO n'est pas qu'un artefact du
// monde démo : le Mitarbeiter l'écrit tel quel (src/modules/ma-einreichen/MaC2Antrag.jsx:58,
// `Krank ${von}` avec `von` = « 2026-11-11 »). Même faute côté Mitarbeiter, autre fichier : P010-5 (MaSearch.jsx).
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";

const antraege = [
  { id: "a1", typ: "urlaub", name: "Testa Eins", status: "eingereicht", detail: "Urlaub: Familienfeier" },
  { id: "a2", typ: "krank", name: "Testa Zwei", status: "eingereicht", von: "2026-11-11", bis: "2026-11-11", detail: "Krank 2026-11-11" },
  { id: "a3", typ: "gespraech", name: "Testa Drei", status: "eingereicht", detail: "Gespräch erbeten" },
];
const treffer = (q) => sucheAlles(q, { allow: ["antr"], antraege }).filter((r) => r.art === "Antrag");

describe("PARCOURS 030 · la loupe écrit un Antrag en allemand lisible", () => {
  it("le titre porte le libellé du type, pas sa clé", () => {
    expect(treffer("Testa Eins")[0].titel).toBe("Testa Eins — Urlaub / Abwesenheit");
    expect(treffer("Testa Zwei")[0].titel).toBe("Testa Zwei — Krankmeldung (AU)");
    expect(treffer("Testa Drei")[0].titel).toBe("Testa Drei — Mitarbeitergespräch");
  });
  it("aucune date ISO dans la ligne : « Krank 11.11.2026 »", () => {
    const sub = treffer("Testa Zwei")[0].sub;
    expect(sub).not.toMatch(/\b\d{4}-\d{2}-\d{2}\b/);
    expect(sub).toContain("11.11.2026");
  });
  it("témoin : la ligne s'ouvre sur les Anträge", () => {
    expect(treffer("Testa Eins")[0].view).toBe("antr");
  });
});
