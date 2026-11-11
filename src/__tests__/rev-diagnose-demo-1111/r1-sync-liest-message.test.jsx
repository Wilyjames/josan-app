// ============================================================
//  REVUE diagnose-demo (11.11.2026) — bancs de COMPORTEMENT des fautes
//  trouvées au second audit. Mondes inventés.
//
//  R1 · le contrôle « Sync » lisait `e.text` ; le journal (errorLog.js,
//       pushFehler) écrit `message`. Une vraie erreur « 409 conflict »
//       capturée ne faisait donc jamais rougir le contrôle : « sauber ».
//  R2 · SystemLupe / Warteschlange : un `ts` illisible sur le disque
//       (« kaputt ») faisait lever `toISOString()` → RangeError, et tout
//       l'écran Diagnose tombait.
//  R3 · Seiten-Abdeckung, détail d'une fonction : une suite FAIL sans
//       `beweis` (registre du banc) faisait lever `c.beweis.statut`.
// ============================================================
import { describe, it, expect } from "vitest";
import { syncFehlerAusJournal } from "../../modules/diagnose/sammler.js";
import { diagnose } from "../../lib/diagnose.js";

describe("R1 · le contrôle Sync lit le journal tel que pushFehler l'écrit", () => {
  it("une entrée { message: '409 conflict' } est une erreur de synchro", () => {
    const journal = [
      { id: "a", typ: "fehler", kategorie: "promise", message: "409 conflict beim Schreiben", quelle: "unhandledrejection" },
      { id: "b", typ: "fehler", kategorie: "js", message: "TypeError: x is not a function", quelle: "App.jsx:1:1" },
    ];
    const aus = syncFehlerAusJournal(journal);
    expect(aus).toEqual([{ schluessel: "unhandledrejection", grund: "409 conflict beim Schreiben" }]);
    const b = (diagnose({ syncFehler: aus }).befunde || []).find((x) => x.pruefung === "sync");
    expect(b.schwere).toBe("warnung");
  });
  it("l'ancienne forme { text } reste lue", () => {
    expect(syncFehlerAusJournal([{ text: "sync fehlgeschlagen", quelle: "" }])).toHaveLength(1);
  });
});
