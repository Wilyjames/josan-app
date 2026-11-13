// A3-app-T5-03 (audit métier, 13.11) — « EIGENE NACHRICHTEN » : ON PEUT ÉDITER / EFFACER CELLE D'UN AUTRE.
// Kommunikation › Mitteilungen › fil d'un Mitarbeiter : « ✎ bearbeiten » et « 🗑 löschen » s'affichent
// pour TOUT message `from:"dispo"` de moins de 30 minutes (`mine=m.from==="dispo"`), quel que soit
// son auteur (`von`). Un Einsatzleiter réécrit donc le message signé par la Geschäftsführung (le
// nom `von` reste), ou le supprime — l'écran promet pourtant « Eigene Nachrichten kannst du 30
// Minuten lang bearbeiten oder löschen ». Aucune garde serveur sur l'auteur dans state:msgs.
// Rouge sur ee18 ; vert quand l'édition compare l'auteur du message à la personne connectée.
import { describe, it, expect } from "vitest";
import { quelle } from "../../_quelle.js";

function bubbleKoerper() {
  const src = quelle();
  const f = src.indexOf("function MsgsView(");
  expect(f).toBeGreaterThan(0);
  const a = src.indexOf("const mine=", f);
  expect(a).toBeGreaterThan(f);
  const b = src.indexOf("const dk=dayKey", a);
  return src.slice(a, b > a ? b : a + 400);
}

describe("A3-app-T5-03 · seul l'auteur édite / efface son message", () => {
  it("la fenêtre d'édition ne repose pas sur from===\"dispo\" seul", () => {
    const k = bubbleKoerper();
    expect(/\bvon\b|autor|michId|michName|verlaufAkteur|akteur|vonId/.test(k),
      "« ✎ bearbeiten / 🗑 löschen » doit vérifier que le message est celui de la personne connectée").toBe(true);
  });
});
