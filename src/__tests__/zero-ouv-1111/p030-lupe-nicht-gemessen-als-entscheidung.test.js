// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : la loupe range les signaux « nicht gemessen » parmi les décisions (« ⚖ … — nicht gemessen · Entscheidung → »)
// — à verdir par la correction dans src/lib/globalSuche.js (l. 335 : sauter `e.nichtGemessen`)
// et src/legacy/App.jsx (l. 4986 : la carte de `sucheEntscheidungen` transmet `nichtGemessen`).
//
// PARCOURS 030 (Einsatzleitung, bureau 1366×768 et téléphone 390×844, 11.11.2026), monde de banc local
// (PGlite + PgRest, compte p-rolle-einsatzleiter) : loupe « Unterkunft » → « ⚖ Unterkunft nicht gebucht — nicht
// gemessen · Entscheidung → » ; « gemessen » → CINQ « Entscheidung » ; un tap ouvre un Dossier qui dit seulement
// « Die Quelle dieser Regel hat in diesem Durchlauf nicht geantwortet ». La Lage, elle, range ces mêmes lignes sous
// « NICHT GEMESSEN », hors de « Jetzt erledigen » ; le compteur du menu ne les compte pas (`zaehlerFuerMenue`,
// entscheidungen.js : `if (e.nichtGemessen) … continue`). Seule la loupe les présente comme des décisions à prendre.
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";
import { entscheidungenFuer } from "../../lib/entscheidungen.js";

// La carte d'App.jsx:4986 (`sucheEntscheidungen`), AVEC le drapeau que la correction lui fait transmettre.
const karte = (liste) => liste.filter(Boolean).map((e) => ({ id: e.id, nichtGemessen: !!e.nichtGemessen, titel: e.text,
  sub: [e.baustelle, e.tag || e.wochentag || ""].filter(Boolean).join(" · ") }));
const entscheidungen = (q, liste) => sucheAlles(q, { allow: ["lage", "plan"], entscheidungen: karte(liste) })
  .filter((r) => r.art === "Entscheidung");

const ECHT = { id: "schicht_unbestaetigt:x", text: "Schicht nicht bestätigt", baustelle: "Bf Testdorf" };
const MUET = { id: "unterkunft_fehlt:gesamt", text: "Unterkunft nicht gebucht — nicht gemessen", nichtGemessen: true };

describe("PARCOURS 030 · la loupe ne présente pas un « nicht gemessen » comme une décision", () => {
  it("monde où aucune source n'a répondu : la file de l'Einsatzleitung est toute « nicht gemessen » → la loupe n'en montre aucune", () => {
    const file = entscheidungenFuer("einsatzleiter", {});
    expect(file.length, "le monde muet produit bien des lignes « nicht gemessen »").toBeGreaterThan(0);
    expect(file.every((e) => e.nichtGemessen)).toBe(true);
    // Obtenu avant correction : une ligne « ⚖ … — nicht gemessen · Entscheidung » par signal muet.
    expect(entscheidungen("gemessen", file).map((r) => r.titel)).toEqual([]);
  });

  it("mélange : seule la décision mesurée sort, la ligne muette non", () => {
    const r = entscheidungen("nicht", [ECHT, MUET]);
    expect(r.map((x) => x.titel)).toEqual(["Schicht nicht bestätigt"]);
  });

  it("témoin : une décision MESURÉE est trouvée et ouvre son dossier", () => {
    const r = entscheidungen("bestätigt", [ECHT]);
    expect(r.map((x) => x.titel)).toEqual(["Schicht nicht bestätigt"]);
    expect(r[0].view).toBe("lage");
  });
});
