// ============================================================
//  PR-gf-c-09 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU. PAIE.
//  Lohn › Klärung, deux utilisateurs (ou deux onglets) sur le même cas.
//  A pose « geklärt : X ». B, sur un écran périmé (le cas y est encore
//  « Antwort erhalten »), clique « Frage senden » : le cas DÉCIDÉ retombe en
//  « Frage gesendet », sans avertissement ; la décision de A n'a plus cours.
//  Second clic sur « Senden » (aucun `busy`, pas de `clientRequestId` passé par
//  l'écran) : 2 écritures, `frageTs` repoussé.
//
//  Cause : src/modules/lohn/klaerung.js:524 et :598 — seule garde
//  `if (f.status === FREI) throw` ; src/modules/lohn/components/KlaerungTab.jsx:394-395
//  et :424-425 (boutons sans garde, 4e argument `clientRequestId` jamais passé).
//  À verdir : `fragen` refuse un cas « geklärt » ou « verworfen » (« Inzwischen
//  entschieden — bitte neu laden ») ; `geklaert` rend le cas tel quel si le même
//  texte est déjà posé ; KlaerungTab : `busy` + un `clientRequestId` par ouverture.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { lohnKlaerungRepository } from "../../modules/lohn/klaerung.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("PR-gf-c-09 · un cas de Klärung décidé ne retombe pas en « Frage gesendet »", () => {
  it("après « geklärt » par A, la question de B (écran périmé) est refusée", async () => {
    const f = await lohnKlaerungRepository.anlegen({ name: "P-GFC9-ERFUNDEN", monat: "2026-09", grund: "Stunden unklar (erfunden)" }, "Lohn");
    const g = await lohnKlaerungRepository.geklaert(f.id, "8 Stunden zählen (erfunden)", "A");
    expect(g.status).toMatch(/gekl/i);   // témoin
    await expect(lohnKlaerungRepository.fragen(f.id, "Wie viele Stunden?", "B")).rejects.toThrow();
  });
});
