// 03.09.2026 (soir), MESUREUR (sonnet) — BANC EN MACHINE POUR LA PART R12
// "l238-kraftstoff-anfrage-tuev-abgelaufen-am-schirm-nachzuspielen" (K-1586).
//
// CE QUE CE BANC REPRODUIT : la PROMESSE que KraftstoffAnfrage.jsx fait à
// l'étape ④ (l.522) et à l'étape ⑤ (l.594-596) — « tuevInfo(f.tuevBis) &&
// tuevInfo(f.tuevBis).stufe === "abgelaufen" » — pour un véhicule dont le
// TÜV est expiré (le sol P-R12-FLOTTE en production, laissé exprès par
// K-0082). Les deux lignes de la source sont lues ici verbatim (comme
// n408-n418 le fait pour repository.js) pour prouver qu'elles portent
// TOUJOURS la même condition, littéralement — puis la condition est
// EXÉCUTÉE en machine avec un tuevBis expiré pour prouver qu'elle vaut vrai.
//
// CE QUI RESTE HORS DE PORTÉE DE CE BANC, et que K-1586 nomme : LIRE
// l'avertissement effectivement rendu À L'ÉCRAN (le texte apparaît-il
// vraiment dans le DOM, au bon endroit, pour l'homme qui clique) — un banc
// n'est pas un navigateur (K-1592 le dit ailleurs, ça vaut ici aussi). Ce
// banc ne ferme donc PAS K-1586.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tuevInfo } from "../../fuhrpark/logic.js";

const JSX = readFileSync(
  new URL("../components/KraftstoffAnfrage.jsx", import.meta.url), "utf8"
);

describe("R12|l238 — la promesse TÜV du Stepper (mesurée en machine)", () => {
  it("étape ④ (choix du véhicule) porte toujours la condition promise", () => {
    expect(JSX).toMatch(
      /const tuevWeg = tuevInfo\(f\.tuevBis\) && tuevInfo\(f\.tuevBis\)\.stufe === "abgelaufen";/
    );
  });

  it("étape ⑤ (récapitulatif, l'écran d'envoi) porte la MÊME condition — l'avertissement survit à l'engagement (09.08)", () => {
    expect(JSX).toMatch(
      /fahrzeug && tuevInfo\(fahrzeug\.tuevBis\)\s*&& tuevInfo\(fahrzeug\.tuevBis\)\.stufe === "abgelaufen"/
    );
  });

  it("les deux étapes affichent la MÊME clé i18n (« TÜV abgelaufen — bitte melden »)", () => {
    const occurrences = JSX.match(/tt\("TÜV abgelaufen — bitte melden"\)/g) || [];
    expect(occurrences.length).toBeGreaterThanOrEqual(2);
  });

  it("EXÉCUTION : un véhicule au TÜV expiré (comme P-R12-FLOTTE) déclenche la condition", () => {
    const hier = new Date("2026-09-03T00:00:00Z");
    const tuevBisExpire = "2026-06-15"; // dans le passé par rapport à `hier`
    const f = { id: "P-R12-FLOTTE", kennzeichen: "TEST-FLOTTE", tuevBis: tuevBisExpire };
    const tuevWeg = tuevInfo(f.tuevBis, hier) && tuevInfo(f.tuevBis, hier).stufe === "abgelaufen";
    expect(tuevWeg).toBe(true);
  });

  it("CONTRE-ÉPREUVE : un véhicule au TÜV valide ne déclenche PAS la condition", () => {
    const hier = new Date("2026-09-03T00:00:00Z");
    const f = { id: "AUTRE", kennzeichen: "OK-1234", tuevBis: "2029-12-31" };
    const tuevWeg = tuevInfo(f.tuevBis, hier) && tuevInfo(f.tuevBis, hier).stufe === "abgelaufen";
    expect(tuevWeg).toBe(false);
  });
});
