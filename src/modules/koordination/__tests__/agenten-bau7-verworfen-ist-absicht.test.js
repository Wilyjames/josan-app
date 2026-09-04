// ============================================================
//  RONDE 7 · DÉCISION MESURÉE — « `verworfen` : À DESSEIN, DOCTRINE CITÉE ».
//
//  ronde-6-offen.md [chat+…+notation] : « KOORDINATION — statut `verworfen`
//  déclaré dans logic.js:47 et posé/retiré par AUCUN écran (audit l.291,
//  “statut orphelin”) : le câbler ou le retirer. Décision à prendre avant de
//  coder. »
//
//  LA DÉCISION EST : ON NE TOUCHE À RIEN, et la doctrine est ÉCRITE, au-dessus
//  de la ligne elle-même (logic.js:45-46, Bloc 26 / mission 48) :
//    « le catalogue porte les SEPT statuts de la mission — offen, zugewiesen,
//      in Bearbeitung (id historique in_arbeit), blockiert, erledigt, geprüft,
//      storniert. “verworfen” reste LISIBLE (historique). »
//
//  Ce n'est donc pas un huitième statut qu'un écran aurait oublié de poser :
//  c'est une entrée de LECTURE, gardée pour les tâches écrites avant la
//  mission 48. Le geste vivant, celui que l'écran offre, est `storniert`
//  (TeamleiterBereich.jsx:297, « ✕ Stornieren »).
//
//  CE QUE COÛTERAIT LE RETRAIT — c'est ce que ce banc mesure, pour que la
//  prochaine ronde n'ait plus à se poser la question : une tâche ancienne
//  portant `verworfen` retomberait sur le DÉFAUT de `statusInfo`, c'est-à-dire
//  « offen », en ORANGE. Une tâche abandonnée il y a six mois réapparaîtrait
//  comme une tâche ouverte à faire. Le statut orphelin ne ment pas ; le
//  retirer ferait mentir l'écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { TODO_STATUS, statusInfo, offeneFristen } from "../logic.js";

describe("KOORDINATION · R7 — `verworfen` est une entrée de lecture, pas un geste", () => {
  it("LA DOCTRINE EST ÉCRITE, à la ligne même : « reste lisible (historique) »", () => {
    const quelle = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
    expect(quelle).toContain("« verworfen » reste lisible (historique)");
    expect(TODO_STATUS).toContain("verworfen");
  });

  it("CE QUE COÛTERAIT LE RETRAIT : une tâche abandonnée redeviendrait « offen »", () => {
    expect(statusInfo("verworfen")).toEqual({ farbe: "grau", label: "verworfen" });
    // Le défaut, celui sur lequel un statut inconnu retombe :
    expect(statusInfo("ein-status-den-niemand-kennt"))
      .toEqual({ farbe: "orange", label: "offen" });
  });

  it("ET LES BACS LE RANGENT COMME ABANDONNÉ, jamais comme accompli", () => {
    const zug = (id, status) => ({ id, status, quelle: "zugewiesen", titel: "T" + id });
    const f = offeneFristen([
      zug("1", "verworfen"), zug("2", "storniert"),
      zug("3", "offen"), zug("4", "erledigt"),
    ]);
    // `istAbgebrochen` (logic.js:101) met `storniert` et `verworfen` dans le
    // MÊME sac : « retirée — ce n'est pas accompli ». Les deux se comportent
    // déjà comme un seul fait ; c'est bien pour cela qu'un seul des deux a
    // besoin d'un bouton.
    expect(f.abgebrochen.map((t) => t.id).sort()).toEqual(["1", "2"]);
    expect(f.erledigt.map((t) => t.id), "elle ne compte pas comme accomplie").toEqual(["4"]);
    expect(f.zuBeantworten.map((t) => t.id), "ni comme une tâche qui attend").toEqual(["3"]);
  });
});
