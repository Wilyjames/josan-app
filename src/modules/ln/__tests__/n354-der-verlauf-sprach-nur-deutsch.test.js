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
import auto from "../../../i18n.auto.js";
import { VERLAUF_LABEL, verlaufMeta } from "../management.js";
import { RECHNUNG_VERLAUF } from "../rechnung.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const VUE = readFileSync(join(RACINE, "src", "modules", "ln", "components", "LnManagementView.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

describe("n°354 · UNIT — chaque libellé du domaine porte ses cinq langues", () => {
  it("① les 23 libellés de VERLAUF_LABEL ont une entrée dans chaque langue", () => {
    const labels = Object.values(VERLAUF_LABEL).map((m) => m.label);
    expect(labels.length).toBeGreaterThanOrEqual(23);
    for (const langue of LANGUES)
      for (const l of labels)
        expect(auto[langue], `${langue} · ${l}`).toHaveProperty(l);
  });

  it("② RECHNUNG_VERLAUF (rechnung.js) est couvert par les mêmes entrées", () => {
    for (const langue of LANGUES)
      for (const m of Object.values(RECHNUNG_VERLAUF))
        expect(auto[langue], `${langue} · ${m.label}`).toHaveProperty(m.label);
  });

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
