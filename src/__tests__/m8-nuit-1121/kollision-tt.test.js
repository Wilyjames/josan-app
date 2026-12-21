// ============================================================
//  NUIT 21.11 · n°97+98, revue CTRL de la pile B2 (M6 9wal, M3 fanx).
//  antwortFehlerText (bestaetigung/kollisionGehalten.js) traduit ses quatre
//  textes de la porte, mais l'erreur ORDINAIRE retombait sur `err.message`
//  sans tt() : depuis le changement, elle n'était plus traduite.
//  Remède : `return tt(err.message)`. Le banc prend un tt qui n'est PAS
//  l'identité (préfixe « T: »), sinon il ne verrait rien.
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => "T: " + s }));

import {
  antwortFehlerText, wocheFehlerMeldung,
  ANTWORT_PLAN_GEAENDERT, ANTWORT_EINTRAG_GEAENDERT, ANTWORT_FREMDE_SCHICHT, ANTWORT_NICHT_GESPEICHERT,
} from "../../modules/bestaetigung/kollisionGehalten.js";

describe("n°97+98 · antwortFehlerText traduit aussi l'erreur ordinaire", () => {
  it("une erreur ordinaire passe par tt()", () => {
    expect(antwortFehlerText(new Error("Netzwerkfehler"))).toBe("T: Netzwerkfehler");
  });
  it("le toast de la semaine (erreur non gardée) porte le texte traduit", () => {
    expect(wocheFehlerMeldung(new Error("Netzwerkfehler"))).toEqual(["T: Netzwerkfehler", "err"]);
  });
  it("les quatre textes de la porte restent traduits une seule fois (aucune double traduction)", () => {
    expect(antwortFehlerText(new Error("Kollision (mehrdeutig): x"))).toBe("T: " + ANTWORT_EINTRAG_GEAENDERT);
    expect(antwortFehlerText(new Error("Kollision: k1"))).toBe("T: " + ANTWORT_PLAN_GEAENDERT);
    expect(antwortFehlerText(new Error("Keine Berechtigung — fremder Eintrag"))).toBe("T: " + ANTWORT_FREMDE_SCHICHT);
    expect(antwortFehlerText(new Error("Nicht gespeichert: k1 — der Server hat die Änderung nicht übernommen."))).toBe("T: " + ANTWORT_NICHT_GESPEICHERT);
  });
});
