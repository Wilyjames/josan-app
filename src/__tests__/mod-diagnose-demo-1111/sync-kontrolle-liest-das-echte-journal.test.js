// ============================================================
//  AUDIT diagnose-demo (11.11.2026) — LE CONTRÔLE ⑧ LIT LE VRAI JOURNAL.
//
//  `syncFehlerAusJournal` filtrait sur `e.text`. Le journal de l'app
//  (errorLog.pushFehler) n'écrit que `message` : sur l'écran réel, le
//  contrôle « Sync » répondait donc « Synchronisation sauber » quel que
//  soit le journal. Les bancs existants nourrissaient la fonction avec des
//  objets `{ text }` faits main — la pièce était juste, la chaîne non.
//  Ici, l'entrée passe par la VRAIE porte du journal.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { pushFehler, getFehler, clearFehler } from "../../modules/diagnose/errorLog.js";
import { syncFehlerAusJournal } from "../../modules/diagnose/sammler.js";
import { diagnose } from "../../lib/diagnose.js";
import { setDemo } from "../../lib/storage.js";

beforeEach(() => { setDemo(true); clearFehler(); });

describe("contrôle ⑧ Sync : nourri par le journal tel que l'app l'écrit", () => {
  it("un 409 capturé par le journal est compté, avec sa source et son motif", () => {
    pushFehler({ typ: "fehler", kategorie: "promise", message: "HTTP 409 conflict beim Schreiben", quelle: "state:fuhrpark" });
    pushFehler({ typ: "fehler", kategorie: "js", message: "TypeError: x is not a function", quelle: "App.jsx:1:1" });
    const aus = syncFehlerAusJournal(getFehler());
    expect(aus).toEqual([{ schluessel: "state:fuhrpark", grund: "HTTP 409 conflict beim Schreiben" }]);
    const b = diagnose({ syncFehler: aus }).befunde.find((x) => x.pruefung === "sync");
    expect(b.schwere).toBe("warnung");
    expect(b.betroffen).toEqual(["state:fuhrpark: HTTP 409 conflict beim Schreiben"]);
  });

  it("« Synchronisation fehlgeschlagen » compte ; « async » n'est pas une synchro", () => {
    pushFehler({ message: "Synchronisation fehlgeschlagen", quelle: "storage" });
    pushFehler({ message: "Fehler in async function ladeDaten", quelle: "x.js:1:1" });
    const aus = syncFehlerAusJournal(getFehler());
    expect(aus.map((s) => s.grund)).toEqual(["Synchronisation fehlgeschlagen"]);
  });

  it("un journal sans erreur de synchro reste une liste vide (zéro est une mesure)", () => {
    pushFehler({ message: "Beleg 14093 fehlt", quelle: "x" });
    expect(syncFehlerAusJournal(getFehler())).toEqual([]);
  });

  it("l'ancienne forme `{ text }` se lit toujours", () => {
    expect(syncFehlerAusJournal([{ text: "sync abgebrochen", quelle: "" }]))
      .toEqual([{ schluessel: "—", grund: "sync abgebrochen" }]);
  });
});
