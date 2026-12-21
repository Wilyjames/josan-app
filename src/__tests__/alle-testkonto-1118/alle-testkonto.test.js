// ============================================================
//  18.11.2026 · HOTFIX Team › « Josan Mitarbeiter » (Alle) et compte de test.
//  Prod 02:46:45Z / 02:47:06Z : POST rpc/team_alle_senden → 403 (42501) pour p-rolle-chefin@josan-test.invalid ;
//  l'écran disait « Die Nachricht konnte nicht gesendet werden ». Le refus du serveur est VOULU
//  (team_alle_mitglied() exclut ist_testkonto, 20261108202200) : rien ne change au serveur.
//  Sous team:alle_testkonto_hinweis (AUS) : verrou de la saisie pour un compte de test, texte clair sur 42501.
//  Rouge sur 1b38179e1e (module absent, code perdu par kommServer, KommTeam non câblé), vert avec.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const antwort = { data: null, error: null };
vi.mock("../../supabase.js", () => ({ supabase: { rpc: vi.fn(async () => antwort) } }));

const lies = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
const TEST = "p-rolle-chefin@josan-test.invalid", ECHT = "dispo@firma.example";

describe("Alle · compte de test : la saisie dit pourquoi, au lieu d'un toast générique", () => {
  let M;
  beforeEach(async () => { M = await import("../../modules/chat/alleTestkonto.js"); });

  it("① la clé : neuve, AUS par défaut ; lecture ratée = AUS", () => {
    expect(M.ALLE_TESTKONTO_SCHALTER).toBe("team:alle_testkonto_hinweis");
    expect(M.alleTestkontoAn(() => true)).toBe(true);
    expect(M.alleTestkontoAn(() => false)).toBe(false);
    expect(M.alleTestkontoAn(() => "an")).toBe(false);
    expect(M.alleTestkontoAn(() => { throw new Error("x"); })).toBe(false);
    expect(M.alleTestkontoAn()).toBe(false);   // aucune carte chargée au banc
  });

  it("② le verrou : seulement sous la clé ET pour un compte de test", () => {
    expect(M.istTestkonto(TEST)).toBe(true);
    expect(M.istTestkonto(" P-Rolle-Chefin@JOSAN-TEST.INVALID ")).toBe(true);
    expect(M.istTestkonto(ECHT)).toBe(false);
    expect(M.istTestkonto(null)).toBe(false);
    expect(M.alleTestkontoSperre({ an: false, email: TEST })).toBe("");          // AUS : l'écran d'hier
    expect(M.alleTestkontoSperre({ an: true, email: ECHT })).toBe("");           // un vrai compte écrit comme avant
    expect(M.alleTestkontoSperre({ an: true, email: TEST })).toBe("Testkonto: In „Alle“ wird nichts an echte Mitarbeiter gesendet.");
  });

  it("③ le filet 42501 : un texte clair sous la clé ; AUS et toute autre erreur passent telles quelles", () => {
    const refus = Object.assign(new Error("permission denied for function team_alle_senden"), { code: "42501" });
    const reseau = new Error("Failed to fetch");
    expect(M.alleSendeFehler(refus, { an: false, email: TEST })).toBe(refus);
    expect(M.alleSendeFehler(reseau, { an: true, email: TEST })).toBe(reseau);
    expect(M.alleSendeFehler(refus, { an: true, email: TEST }).message).toBe(M.ALLE_TESTKONTO_TEXT);
    expect(M.alleSendeFehler(refus, { an: true, email: ECHT }).message).toBe("In „Alle“ kannst du mit diesem Konto nicht schreiben.");
    expect(M.alleSendeFehler(refus, { an: true, email: TEST }).cause).toBe(refus);
    expect(M.istRechteFehler({ status: 403 })).toBe(true);
    expect(M.istRechteFehler(null)).toBe(false);
  });

  it("④ kommServer garde le CODE de l'erreur du serveur (avant : new Error(message) le perdait)", async () => {
    const { kommServer } = await import("../../modules/dispoteam/kommServer.js");
    antwort.error = { code: "42501", message: "permission denied for function team_alle_senden" };
    const e = await kommServer.alleSenden("alle_x", { text: "Hallo" }, {}).catch((x) => x);
    antwort.error = null;
    expect(e).toBeInstanceOf(Error);
    expect(e.code).toBe("42501");
    expect(M.alleSendeFehler(e, { an: true, email: TEST }).message).toBe(M.ALLE_TESTKONTO_TEXT);
  });

  it("⑤ câblage KommTeam : verrou de la saisie, vœu d'anniversaire retiré, la saisie et le vœu passent par le filet (le transfert reste tel quel : épinglé par komm-12-weiterleiten ④)", () => {
    const K = lies("modules/dispoteam/komm/KommTeam.jsx");
    expect(K).toContain('import { alleTestkontoAn, alleTestkontoSperre, alleSendeFehler } from "../../chat/alleTestkonto.js";');
    expect(K).toContain("const alleTkAn = alleTestkontoAn(); const alleTk = alleTestkontoSperre({ an: alleTkAn, email: ich && ich.email });");
    expect(K).toContain('else if (!alleZ.darfSchreiben) sperre = tt("Nur lesen."); else if (alleTk) sperre = tt(alleTk);');
    expect(K).toContain("const gratulieren = nurLesen || !alleZ.darfSchreiben || !ichK || alleTk ? null : (p) => {");
    expect(K.split(".catch((e) => { throw alleSendeFehler(e, { an: alleTkAn, email: ich.email }); })").length - 1).toBe(2);
    expect(K.split("kommServer.alleSenden(").length - 1).toBe(3);
    // le verrou réutilise la barre « Nur lesen » (pas de nouveau dessin) ; le fichier garde sa longueur
    expect(K).toContain('{sperre ? <form className="comp" id="form" ref={formRef} autoComplete="off" onSubmit={(e) => e.preventDefault()}><div className="cbar lockbar"><Ic n="lock" />{sperre}</div></form>');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(lies("../docs/schalter/team-alle-testkonto-hinweis.md")).toContain("team:alle_testkonto_hinweis");
  });
});
