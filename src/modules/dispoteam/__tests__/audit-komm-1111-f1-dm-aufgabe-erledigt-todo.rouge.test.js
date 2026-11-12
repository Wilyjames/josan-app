// AUDIT-1111 komm F1 (MAJEURE) — komm/KommTeam.jsx onErledigt (fil 1:1) : la case
// « Erledigt » d'une Aufgabe appelle SEULEMENT dispoNachrichtenRepository.aufgabeErledigt
// (JSON du message, RPC dispo_nachricht_feld 'aufgabe_erledigt', 423200:150-158, qui ne
// touche aucun todo). Le todo de koordination « dm-aufg-<id> » (logic.js nachrichtAlsAufgabe)
// reste « offen » dans Aufgaben. L'ancien écran faisait les deux (DispoTeamPanel.jsx :
// koordinationRepository.todoStatus(... "erledigt") PUIS aufgabeErledigt).
// Banc de source (le composant fait 150 Ko) : la branche DM d'onErledigt doit fermer le todo.
// ROUGE sur la prod 32i @c15b37dde7.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const team = lies("../komm/KommTeam.jsx");
const panel = lies("../components/DispoTeamPanel.jsx");

function onErledigt(src) {
  const a = src.indexOf("const onErledigt");
  expect(a).toBeGreaterThan(-1);
  const b = src.indexOf("\n  const ", a + 10);
  return src.slice(a, b);
}

describe("AUDIT komm F1 — Team : Aufgabe erledigt dans un DM ferme aussi le todo", () => {
  it("témoin : l'ancien écran (DispoTeamPanel) ferme le todo avant le message", () => {
    expect(panel).toMatch(/todoStatus\(\{[^}]*status: "erledigt"/);
  });
  it("KommTeam onErledigt (DM) ferme le todo de koordination", () => {
    const f = onErledigt(team);
    expect(f).toMatch(/aufgabeErledigt/);
    expect(f).toMatch(/todoStatus/);
  });
});
