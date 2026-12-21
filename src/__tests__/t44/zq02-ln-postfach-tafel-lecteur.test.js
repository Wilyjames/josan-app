// ============================================================
//  zq02 (16.11.2026, DIAG) — « ln:postfach_tafel n'a aucun lecteur » est FAUX.
//  lnPostfachTafelAn() (lib/dokument/lnL2Schalter.js:38, schalterAn « an »)
//  est appelée par modules/ln/postfach.js :
//    · :703  naechsteAktion  — un dossier accepté sur la LN-Tafel (kontrolle.stand
//            = KONTROLLE_KLASSISCH) rend « NICHTS » sous AN : le Postfach ne lui
//            propose plus AUCUNE action (annehmen, archivieren, freigeben,
//            korrektur, oeffnen, prio, zuordnen, waehlen = les 8 boutons mesurés) ;
//    · :1182-1183 deckungsStandVon — ce dossier passe de « contrôle attendu » à
//            « couvert » (GEDECKT) ; la règle QM ln_ruecklauf_zu_pruefen s'éteint.
//  Ce banc le montre sur les fonctions pures ; la mesure QM est dans le RENDU.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { execSync, execFileSync } from "node:child_process";
import { naechsteAktion, AKTION, KONTROLLE_KLASSISCH, KONTROLLE_ANGENOMMEN } from "../../modules/ln/postfach.js";
import { lnL2Setzen, LN_POSTFACH_TAFEL_SCHALTER } from "../../lib/dokument/lnL2Schalter.js";
afterAll(() => lnL2Setzen(null));

const dossier = (stand) => ({ baustelleKey: "bst-erfunden", zeitraumBestaetigt: true, anrAbweichung: false, neuPruefen: false,
  kontrolle: { stand }, nachweise: { papier: false, digital: false, vollstaendigkeit: { gemessen: false } } });

describe("zq02 · ln:postfach_tafel a des lecteurs vivants", () => {
  it("lnPostfachTafelAn est appelée hors bancs (postfach.js : naechsteAktion et deckungsStandVon)", () => {
    const l = execFileSync("git", ["grep", "-n", "lnPostfachTafelAn()", "--", "src", ":!src/__tests__", ":!**/__tests__/**", ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":!src/lib/woche.js"], { encoding: "utf8" }).trim().split("\n");   // K-TOUT-36 (20.12) : exclusions littérales de la règle de paie (comme 345cbadc5d), arguments sans shell
    expect(l.length).toBeGreaterThanOrEqual(3);
    expect(l.every((z) => z.startsWith("src/modules/ln/postfach.js:"))).toBe(true);
  });
  it("AUS : un dossier accepté sur la Tafel (klassisch) garde une action au Postfach", () => {
    lnL2Setzen(LN_POSTFACH_TAFEL_SCHALTER, false);
    expect(naechsteAktion(dossier(KONTROLLE_KLASSISCH)).code).not.toBe(AKTION.NICHTS);
  });
  it("AN : le même dossier rend NICHTS — comme un dossier ANGENOMMEN : il sort de la file d'actions", () => {
    lnL2Setzen(LN_POSTFACH_TAFEL_SCHALTER, true);
    expect(naechsteAktion(dossier(KONTROLLE_KLASSISCH)).code).toBe(AKTION.NICHTS);
    expect(naechsteAktion(dossier(KONTROLLE_ANGENOMMEN)).code).toBe(AKTION.NICHTS);
  });
});
