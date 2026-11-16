// ============================================================================
//  K3-LOS-R3 · C16 — Werksreset und Testdaten in der Produktion:
//  eine Bestätigung mehr, Text « données réelles », EIN gemeinsames Recht.
// ============================================================================
//  CE QUI L'A FAIT ÉCRIRE. `scripts/production-factory-reset.mjs` n'existe que
//  pour la production et ne crée AUCUNE sauvegarde (« No backup or archive will
//  be created. », printPlan). Jusqu'ici `--anwenden` suffisait : une seule
//  faute de frappe effaçait la production.
//  Réponse de l'Inhaber C16 (a) : « Confirmation supplémentaire en production,
//  texte « données réelles », un seul droit commun ».
//
//  Le « seul droit commun » était DÉJÀ en place : ⑥ le prouve à la machine
//  plutôt qu'en prose, et rien n'est rebâti (règle : ce qui est déjà rempli se
//  prouve par fichier:ligne).
// ============================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import {
  bestaetigungPruefen, BESTAETIGUNG_FLAG, BESTAETIGUNG_TEXT, ZERSTOEREND_FLAGS,
} from "../../../scripts/production-factory-reset.mjs";
import { rechteKatalog } from "../../lib/rechteKatalog.js";

const OK = `${BESTAETIGUNG_FLAG}=${BESTAETIGUNG_TEXT}`;
// Le droit commun et ses trois portes, telles que C16 les nomme.
const DREI_TUEREN = [
  "src/modules/einsatzsteuerung/saat.js",
  "src/modules/demo/global.js",
  "src/lib/backup.js",
];

describe("C16 · Werksreset in der Produktion", () => {
  it("① ohne Bestätigung schreibt --anwenden nichts, und sagt warum", () => {
    const m = bestaetigungPruefen(["--anwenden"]);
    expect(m, "es muss eine Meldung geben").toBeTruthy();
    expect(m).toContain(BESTAETIGUNG_TEXT);
    expect(m, "der Lauf muss sagen, dass nichts geschrieben wurde").toContain("Rien n'a été écrit");
  });

  it("② jeder zerstörende Schalter verlangt die Bestätigung", () => {
    for (const f of ZERSTOEREND_FLAGS) {
      expect(bestaetigungPruefen([f]), `${f} ohne Bestätigung`).toBeTruthy();
      expect(bestaetigungPruefen([f, OK]), `${f} mit Bestätigung`).toBeNull();
    }
    expect(ZERSTOEREND_FLAGS).toEqual(["--anwenden", "--finaliser", "--fahrzeuge-finalisieren"]);
  });

  it("③ der Text gilt zeichengenau — Tippfehler, Akzente und Groß/Klein halten an", () => {
    const falsch = [
      "donnees reelles",          // ohne Akzente
      "DONNÉES RÉELLES",          // Großschreibung
      "Données réelles",          // ein großer Anfang
      " données réelles",         // ein Leerzeichen davor
      "données réelles ",         // ein Leerzeichen dahinter
      "données  réelles",         // zwei Leerzeichen in der Mitte
      "données",                  // halb
      "",                         // leer
      "oui",
    ];
    for (const w of falsch) {
      expect(bestaetigungPruefen(["--anwenden", `${BESTAETIGUNG_FLAG}=${w}`]), `« ${w} » darf nicht reichen`)
        .toBeTruthy();
    }
    expect(bestaetigungPruefen(["--anwenden", OK]), "der genaue Wortlaut reicht").toBeNull();
  });

  it("④ der Schalter ohne Wert reicht nicht, und zweimal reicht auch nicht", () => {
    expect(bestaetigungPruefen(["--anwenden", BESTAETIGUNG_FLAG])).toBeTruthy();
    expect(bestaetigungPruefen(["--anwenden", OK, OK])).toContain("une seule fois");
  });

  it("⑤ --pruefen bleibt frei: Lesen braucht keine Bestätigung", () => {
    expect(bestaetigungPruefen(["--pruefen"])).toBeNull();
    expect(bestaetigungPruefen([])).toBeNull();
    // und eine Vorschau mit Bestätigung ist auch kein Fehler
    expect(bestaetigungPruefen(["--pruefen", OK])).toBeNull();
  });

  it("⑥ EIN gemeinsames Recht: sonder.werksreset hält alle drei Türen (schon erfüllt)", () => {
    const eintrag = rechteKatalog().find((r) => r.recht === "sonder.werksreset");
    expect(eintrag, "sonder.werksreset steht im Katalog").toBeTruthy();
    expect(eintrag.standard, "Standard bleibt master").toEqual(["master"]);
    // Die drei Wege, die C16 zusammenfasst, prüfen genau dieses eine Recht.
    for (const datei of DREI_TUEREN) {
      const text = fs.readFileSync(datei, "utf8");
      expect(text, `${datei} prüft sonder.werksreset`).toContain("sonder.werksreset");
    }
    // Kein zweites Reset-Recht daneben: das Los fügt keines hinzu.
    const resetRechte = rechteKatalog()
      .map((r) => r.recht)
      .filter((r) => /werksreset|factory|demo_welt|testdaten/i.test(r));
    expect(resetRechte, "genau ein gemeinsames Recht").toEqual(["sonder.werksreset"]);
  });
});
