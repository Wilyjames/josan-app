// ============================================================
//  n°256 (nuit 21.11.2026, M8.personal ; tranché M6 b6aj : textes seuls, SANS clé ; M3 relit) — LES QUATRE
//  PHRASES DU n°98 PASSENT AU VOUVOIEMENT. La porte de la réponse (bestaetigung/kollisionGehalten.js) disait au
//  travailleur « Deine Antwort … », « dein Eintrag … », « gehört nicht zu dir » : la maison le vouvoie.
//  Les règles de reconnaissance ne bougent pas ; toute autre erreur garde son texte.
// ============================================================
import { describe, it, expect } from "vitest";
import { antwortFehlerText, ANTWORT_PLAN_GEAENDERT, ANTWORT_EINTRAG_GEAENDERT, ANTWORT_FREMDE_SCHICHT, ANTWORT_NICHT_GESPEICHERT }
  from "../../modules/bestaetigung/kollisionGehalten.js";

const fehler = (m) => new Error(m);

describe("n°256 · vouvoiement des quatre phrases", () => {
  it("les quatre textes, mot pour mot", () => {
    expect(ANTWORT_PLAN_GEAENDERT).toBe("Ihre Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen.");
    expect(ANTWORT_EINTRAG_GEAENDERT).toBe("Ihre Antwort wurde nicht übernommen, weil Ihr Eintrag gerade von jemand anderem geändert wurde — bitte neu ansehen.");
    expect(ANTWORT_FREMDE_SCHICHT).toBe("Keine Berechtigung — diese Schicht gehört nicht zu Ihnen. Bitte die Einsatzplanung fragen.");
    expect(ANTWORT_NICHT_GESPEICHERT).toBe("Ihre Antwort wurde nicht gespeichert — bitte neu ansehen und noch einmal antworten.");
  });
  it("aucun mot du tutoiement ne reste", () => {
    for (const t of [ANTWORT_PLAN_GEAENDERT, ANTWORT_EINTRAG_GEAENDERT, ANTWORT_FREMDE_SCHICHT, ANTWORT_NICHT_GESPEICHERT])
      expect(t, t).not.toMatch(/\b(du|dir|dich|dein|deine|deinen|deinem|deiner)\b/i);
  });
  it("les mêmes erreurs reçoivent les phrases au vouvoiement ; une autre erreur garde son texte", () => {
    expect(antwortFehlerText(fehler("Kollision: state:sch:x"))).toBe(ANTWORT_PLAN_GEAENDERT);
    expect(antwortFehlerText(fehler("Kollision (veraltet): state:sch:x"))).toBe(ANTWORT_PLAN_GEAENDERT);
    expect(antwortFehlerText(fehler("Kollision (mehrdeutig): state:sch:x"))).toBe(ANTWORT_EINTRAG_GEAENDERT);
    expect(antwortFehlerText(fehler("Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge, fremder Eintrag wird nicht entfernt"))).toBe(ANTWORT_FREMDE_SCHICHT);
    expect(antwortFehlerText(fehler("Nicht gespeichert: state:sch:x — der Server hat die Änderung nicht übernommen."))).toBe(ANTWORT_NICHT_GESPEICHERT);
    expect(antwortFehlerText(fehler("Failed to fetch"))).toBe("Failed to fetch");
  });
});
