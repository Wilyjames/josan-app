// ============================================================
//  LE CONTRÔLE DES CLÉS NE DOIT PAS DÉNONCER L'APP ELLE-MÊME.
//
//  AUDIT 08.08, vu en production : « 🟠 74 Schlüssel außerhalb des
//  Schemas ». Les 74 étaient le miroir local de l'app (`spiegel:*`), son
//  propre journal d'erreurs (`diag:errors`) et le jeton de session
//  Supabase. La liste des préfixes ne décrivait que le KV, alors que son
//  unique appelant lui passe les clés du localStorage hors démo.
//
//  Le compte GROSSISSAIT en plus à chaque écriture — 61 avant la sortie
//  d'usine, 74 après — donc un orange qui ne pouvait jamais retomber.
//  Un garde-fou qui crie toujours n'est plus lu : c'est pire qu'absent,
//  parce qu'il rassure sur les neuf autres contrôles.
//
//  Ce banc fige les DEUX mondes, puisque la source change selon le mode :
//  `MEM` (clés du KV) en démo, `localStorage` sinon.
// ============================================================
import { describe, it, expect } from "vitest";
import { ERLAUBTE_PREFIXE, LEGACY_PREFIXE, diagnoseDaten } from "../sammler.js";
import { diagnose } from "../../../lib/diagnose.js";

/** Le verdict du contrôle ⑨ pour un jeu de clés donné. */
function befundSchluessel(schluessel) {
  const d = diagnoseDaten({ schluessel });
  return (diagnose(d).befunde || []).find((b) => b.pruefung === "schluessel") || null;
}

// Les clés RÉELLEMENT observées dans le localStorage de la production,
// le 08.08.2026, après la sortie d'usine.
const ECHTE_LOKALE_SCHLUESSEL = [
  "spiegel:state:anwesen",
  "spiegel:state:unterkunft_zuordnungen",
  "spiegel:plan:index",
  "spiegel:plan:week:03.08-09.08.26",
  "spiegel:app:ui",
  "spiegel:app:demoglobal",
  "spiegelstand:state:fuhrpark",
  "spiegelstand:chat:konv:b_31-08-06-09-26_b11",
  "diag:errors",
  "sb-uvtruhrykxkvjutbzkup-auth-token",
  "josan_login_lang",
  "josan_profil_offline",
  "ausstand:schreiben",
  "v2:read_from",
  "v2:write_to",
  "v2:planung:sync_fehler",
  "v2:kraftstoff:entwurf:m1",
];

// Et celles du KV, que la démo fait passer par le même contrôle (MEM).
const ECHTE_KV_SCHLUESSEL = [
  "state:notation", "plan:index", "plan:week:KW33", "app:stammdaten", "app:ui",
  "chat:konv:k1", "file:f1", "foto:m1", "backup:werksreset:latest", "demo:state:ln",
];

describe("Contrôle des clés — l'app ne se dénonce plus elle-même", () => {
  it("aucune clé locale réelle n'est signalée", () => {
    const hors = ECHTE_LOKALE_SCHLUESSEL.filter(
      (k) => !ERLAUBTE_PREFIXE.some((p) => k.startsWith(p)));
    expect(hors, "clés locales légitimes prises pour des intruses").toEqual([]);
  });

  it("aucune clé du KV n'est signalée non plus (mode démo → MEM)", () => {
    const hors = ECHTE_KV_SCHLUESSEL.filter(
      (k) => !ERLAUBTE_PREFIXE.some((p) => k.startsWith(p)));
    expect(hors, "clés KV légitimes prises pour des intruses").toEqual([]);
  });

  it("le contrôle reste VERT sur l'état réel de la production", () => {
    const b = befundSchluessel([...ECHTE_LOKALE_SCHLUESSEL, ...ECHTE_KV_SCHLUESSEL]);
    expect(b, "le contrôle doit s'exécuter").toBeTruthy();
    expect(b.schwere, `il criait « ${b && b.text} »`).not.toBe("warnung");
  });

  it("mais il crie encore pour une VRAIE intruse", () => {
    const b = befundSchluessel(["state:ln", "kaputt", "irgendwas-fremdes"]);
    expect(b.schwere).toBe("warnung");
    expect(b.betroffen).toEqual(["kaputt", "irgendwas-fremdes"]);
  });

  it("les préfixes legacy restent distincts — ils appellent une migration", () => {
    // `plan_` (souligné) est l'ANCIEN format ; `plan:` (deux-points) est le bon.
    // Les confondre ferait taire le contrôle de migration.
    for (const alt of LEGACY_PREFIXE)
      expect(ERLAUBTE_PREFIXE, alt + " ne doit pas devenir admissible")
        .not.toContain(alt);
  });

  it("ne prend pas les clés de connexion actuelles pour l'ancien format", () => {
    const d = diagnoseDaten({
      schluessel: ["josan_login_lang", "josan_profil_offline", "josan_ancien_format"],
    });
    expect(d.legacySchluessel).toEqual(["josan_ancien_format"]);
  });
});

// B2 (M3 t39p, 29.11.2026) — la Schrift du lecteur du Tagesbericht (schrift.js, 26.11) écrit DEUX clés locales.
// Avant : dès qu'une personne la choisissait, le contrôle ⑨ disait « 2 Schlüssel außerhalb des Schemas » (warnung).
describe("B2 : la Schrift du Tagesbericht n'est plus une intruse", () => {
  it("tagesbericht:schrift et tagesbericht:schriftgroesse sont admises ; le contrôle reste vert ; une vraie intruse crie encore", async () => {
    const { SCHRIFT_KEY, GROESSE_KEY } = await import("../../tagesbericht/schrift.js");
    expect([SCHRIFT_KEY, GROESSE_KEY]).toEqual(["tagesbericht:schrift", "tagesbericht:schriftgroesse"]);
    for (const k of [SCHRIFT_KEY, GROESSE_KEY]) expect(ERLAUBTE_PREFIXE.some((p) => k.startsWith(p)), k).toBe(true);
    const gruen = befundSchluessel(["spiegel:app:ui", "diag:errors", "tagesbericht:entwurf:p1:2026-11-29", SCHRIFT_KEY, GROESSE_KEY]);
    expect(gruen.schwere).not.toBe("warnung");
    expect(gruen.text).toBe("alle Schlüssel folgen dem Schema");
    const rot = befundSchluessel([SCHRIFT_KEY, "tagesbericht-schrift", "schrift"]);
    expect(rot.schwere).toBe("warnung");
    expect(rot.betroffen).toEqual(["tagesbericht-schrift", "schrift"]);
  });
});
