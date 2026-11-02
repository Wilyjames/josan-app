// ============================================================
//  ZÉRO ERREUR DE SYNCHRO EST UNE MESURE, PAS UNE ABSENCE.
//
//  CE QUI A ÉTÉ VU, 13.09.2026, sur System-Health en production : le bandeau
//  disait « 6 Prüfung(en) konnten nicht laufen », et « Sync » en faisait
//  partie. Le journal d'erreurs était pourtant LU (l'écran l'affiche juste
//  au-dessus) : il répondait zéro. L'écran ne transmettait le contrôle que
//  s'il avait trouvé au moins une erreur — un contrôle qui ne peut donc
//  jamais dire « Synchronisation sauber », et qui se range parmi les
//  non-exécutés justement quand tout va bien.
//
//  Même raccourci qu'un total de paie qui disparaît quand il vaut 0 € : le
//  zéro est le résultat, pas le silence.
//
//  CE QUI NE CHANGE PAS, et qui est tout l'intérêt du module : un journal
//  qu'on n'a PAS pu lire rend `null`, et le contrôle se dit alors non
//  exécuté. On sait ce qu'on ne sait pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { syncFehlerAusJournal, diagnoseDaten } from "../sammler.js";
import { diagnose } from "../../../lib/diagnose.js";

const sync = (daten) => (diagnose(daten).befunde || []).find((b) => b.pruefung === "sync") || null;

describe("Le contrôle de synchro sait dire « rien à signaler »", () => {
  it("un journal sans erreur de synchro rend une liste VIDE, pas null", () => {
    const journal = [{ text: "TypeError: x is not a function", quelle: "App" }];
    expect(syncFehlerAusJournal(journal)).toEqual([]);
  });

  it("et la diagnose répond alors « sauber » au lieu de « nicht geprüft »", () => {
    const d = diagnose({ syncFehler: syncFehlerAusJournal([]) });
    expect(d.nichtGeprueft, "Sync ne doit plus compter parmi les non-exécutés")
      .not.toContain("Sync");
    expect(sync({ syncFehler: syncFehlerAusJournal([]) }).schwere).toBe("hinweis");
  });

  it("les vraies erreurs se retrouvent, avec leur clé et leur motif", () => {
    const journal = [
      { text: "409 conflict beim Schreiben", quelle: "state:fuhrpark" },
      { text: "sync fehlgeschlagen", quelle: "" },
      { text: "ReferenceError irgendwo", quelle: "App" },
    ];
    const aus = syncFehlerAusJournal(journal);
    expect(aus).toHaveLength(2);
    expect(aus[0]).toEqual({ schluessel: "state:fuhrpark", grund: "409 conflict beim Schreiben" });
    expect(aus[1].schluessel, "sans source, on écrit le tiret, pas « undefined »").toBe("—");
    const b = sync({ syncFehler: aus });
    expect(b.schwere).toBe("warnung");
    expect(b.reparatur).toBe("technisch");
  });

  it("un journal illisible reste un contrôle NON exécuté", () => {
    expect(syncFehlerAusJournal(null)).toBe(null);
    expect(syncFehlerAusJournal(undefined)).toBe(null);
    expect(diagnose({ syncFehler: syncFehlerAusJournal(null) }).nichtGeprueft).toContain("Sync");
  });

  it("le sammler transmet la liste vide telle quelle", () => {
    // `if (q.syncFehler)` laisse passer `[]` — mais c'est un fait, pas une
    // évidence : le jour où quelqu'un écrirait `if (q.syncFehler?.length)`,
    // le contrôle redeviendrait muet sur un monde sain, sans rien casser.
    expect(diagnoseDaten({ syncFehler: [] }).syncFehler).toEqual([]);
  });
});
