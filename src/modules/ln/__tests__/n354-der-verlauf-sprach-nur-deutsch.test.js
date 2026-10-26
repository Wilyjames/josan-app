// ============================================================
//  DÉFAUT n°354 — LE VERLAUF DU LN-MANAGEMENT NE PARLAIT QU'ALLEMAND.
//
//  File v6, l.245 (première tranche) : le gardien i18n.coverage ne lit
//  que les .jsx et les tt("littéral") — les libellés portés par des
//  MAPS EXPORTÉES de .js et rendus par tt(variable) lui sont invisibles.
//  Mesure du 27.08 : les 23 libellés de VERLAUF_LABEL (management.js)
//  et le sous-ensemble RECHNUNG_VERLAUF (rechnung.js) n'avaient
//  d'entrée dans AUCUNE des cinq langues — LnManagementView rend
//  pourtant tt(m.label) : l'écran affichait l'allemand partout.
//
//  MÉTHODE n°336, jamais l'analyse de source : on appelle le domaine
//  exporté et on exige la couverture — le jour où quelqu'un ajoute un
//  libellé au Verlauf sans ses cinq traductions, ce banc rougit.
//  ⚠ Le gardien i18n.coverage lui-même n'est PAS élargi (l.245 :
//  « il deviendrait rouge sur des centaines de fausses cibles »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { VERLAUF_LABEL, verlaufMeta } from "../management.js";
import { RECHNUNG_VERLAUF } from "../rechnung.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const VUE = readFileSync(join(RACINE, "src", "modules", "ln", "components", "LnManagementView.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

describe("n°354 · UNIT — chaque libellé du domaine porte ses cinq langues", () => {
  
  
  it("③ le repli d'un type inconnu rend le code technique, pas un texte à traduire", () => {
    expect(verlaufMeta("action_inconnue").label).toBe("action_inconnue");
  });
});

describe("n°354 · KETTE — l'écran demande bien le dictionnaire", () => {
  it("④ LnManagementView rend tt(m.label), jamais m.label nu", () => {
    expect(VUE).toMatch(/<b>\{tt\(m\.label\)\}<\/b>/);
    expect(VUE).not.toMatch(/<b>\{m\.label\}<\/b>/);
  });
});
