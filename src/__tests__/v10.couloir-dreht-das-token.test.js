// ============================================================
//  V10 · K-1715 — LES COPIES DE PROFIL DÉCONNECTAIENT LE MAÎTRE, ET
//  L'OUTIL QUI LES FABRIQUE NE DISAIT RIEN.
//
//  MESURÉ LE 03.09 À 12h45 : deux passes sur le MÊME couloir
//  (~/JosanV10/couloirs/profil-BOOT, copie du maître par
//  `profil-couloir.mjs`). Première passe : jeton valide, app chargée,
//  261 requêtes. Seconde passe quatre minutes plus tard, même couloir :
//  écran de connexion à 3 s, ZÉRO requête Supabase — la session était
//  morte. CAUSE : Supabase fait TOURNER le refresh token (rotation avec
//  détection de réutilisation). L'app d'une copie relève le jeton, et
//  invalide du même coup le `refresh_token` que portent l'ORIGINAL et
//  toutes les autres copies. C'est la mécanique derrière « le profil V10
//  a perdu sa session » (K-1684, K-1688, blockade K-0139 du 28.08) :
//  traitée six jours durant comme un accident, c'était un effet de bord
//  de cet outil-ci.
//
//  CE BANC REJOUE L'ÉTAT AVEC LA PORTE RÉELLE : il fabrique un profil
//  maître qui PORTE une session (un Local Storage leveldb avec sa clé
//  `sb-<ref>-auth-token`), puis LANCE `profil-couloir.mjs` — le vrai
//  script, dans un vrai processus, sur un HOME de bac à sable. Ce qui est
//  jugé est ce que le script fait et dit, jamais ce que son code a l'air
//  de faire.
//
//  CE QUI SE RÉPARE ICI, ET CE QUI NE PEUT PAS. La réparation de fond est
//  chez les APPELANTS (K-1715 §1 et §2 : les sondes authentifiées ouvrent
//  le MAÎTRE sous l'écluse CHROME ; le pool tient ses propres profils par
//  compte de rôle) et vit dans la série. Ici : l'outil DIT ce qu'il
//  emporte, et sait ne PAS l'emporter.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import process from "node:process";

const OUTIL = new URL("../../scripts/v10/oeil/profil-couloir.mjs", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

// Ce qu'un Local Storage de Chrome porte quand une session Supabase y vit :
// la clé, en clair dans le fichier .log, et la valeur JSON avec ses deux
// jetons. C'est exactement ce que la copie emporte — et ce que la rotation
// détruit chez le maître.
const LEVELDB_MIT_SITZUNG = "\x00\x01_https://josan-cockpit.de\x00\x01sb-uvtruhrykxkvjutbzkup-auth-token"
  + '\x01{"access_token":"ey.jeton.vivant","refresh_token":"rt-du-maitre","expires_at":9999999999}';
const LEVELDB_OHNE_SITZUNG = "\x00\x01_https://josan-cockpit.de\x00\x01josan_lang\x01\"fr\"";

let heim;
const maitre = () => join(heim, "JosanV10", "profil");

/** Fabrique un profil maître complet ; `mitSitzung` décide s'il porte
 *  une session vivante. */
function meisterBauen(mitSitzung) {
  const m = maitre();
  rmSync(m, { recursive: true, force: true });
  mkdirSync(join(m, "Default", "Local Storage", "leveldb"), { recursive: true });
  mkdirSync(join(m, "Default", "Network"), { recursive: true });
  writeFileSync(join(m, "Default", "Local Storage", "leveldb", "000003.log"),
    mitSitzung ? LEVELDB_MIT_SITZUNG : LEVELDB_OHNE_SITZUNG, "latin1");
  writeFileSync(join(m, "Default", "Network", "Cookies"), "SQLite format 3\x00cookies");
  writeFileSync(join(m, "Default", "Preferences"), "{}");
  writeFileSync(join(m, "Local State"), "{}");
}

/** LANCE LE VRAI OUTIL, dans un vrai processus, sur le HOME du bac à
 *  sable — `os.homedir()` lit USERPROFILE sous Windows et HOME ailleurs :
 *  on pose les deux, le script n'est pas modifié pour le banc. */
function couloirBauen(nom, ...args) {
  const r = spawnSync(process.execPath, [OUTIL, nom, ...args], {
    encoding: "utf8", timeout: 60000,
    env: { ...process.env, USERPROFILE: heim, HOME: heim, JOSAN_V10_COULOIR_OHNE_SITZUNG: "" },
  });
  return { code: r.status, chemin: (r.stdout || "").trim(), avis: r.stderr || "" };
}

beforeAll(() => { heim = mkdtempSync(join(tmpdir(), "josan-k1715-")); });
afterAll(() => { try { rmSync(heim, { recursive: true, force: true }); } catch { /* un fichier tenu */ } });

describe("K-1715 · un couloir n'emporte plus la session du maître en silence", () => {
  it("① DÉFAUT RÉPARÉ — le couloir qui copie une session VIVANTE le DIT, avec la rotation et le maître nommés", () => {
    meisterBauen(true);
    const r = couloirBauen("K1715A");
    expect(r.code, "l'outil rend son couloir").toBe(0);
    expect(r.chemin, "stdout ne porte QUE le chemin").toMatch(/JosanV10[\\/]couloirs[\\/]profil-K1715A$/);
    // L'état dénoncé : la copie partait sans un mot. Elle parle.
    expect(r.avis, "la copie de session est annoncée").toMatch(/COPIE de la session vivante du maitre/);
    expect(r.avis, "la mécanique est nommée, pas seulement l'effet").toMatch(/TOURNER le refresh token/);
    expect(r.avis, "le maître concerné est nommé — c'est lui qu'on peut perdre").toContain(maitre());
    expect(r.avis, "la sortie de secours est donnée sur place").toMatch(/--ohne-sitzung/);
    expect(r.avis, "et la doctrine des sondes authentifiées avec").toMatch(/ecluse CHROME/);
  });

  it("② le couloir porte sa carte d'identité : de quel maître il dérive, et qu'il en a pris la session", () => {
    meisterBauen(true);
    const r = couloirBauen("K1715B");
    const carte = JSON.parse(readFileSync(join(r.chemin, "JOSAN-COULOIR.json"), "utf8"));
    expect(carte.maitre).toBe(maitre());
    expect(carte.sitzung_kopiert).toBe(true);
    expect(carte.meister_trug_sitzung).toBe(true);
    expect(carte.genommen).toContain("Local Storage");
    expect(carte.warnung).toMatch(/invalide le refresh_token du maitre/);
    expect(carte.abgeleitet_am, "daté : un couloir trouvé trois jours plus tard se situe").toBeTruthy();
  });

  it("③ --ohne-sitzung : le couloir part SANS porteur de session, et le maître garde son refresh_token", () => {
    meisterBauen(true);
    const r = couloirBauen("K1715C", "--ohne-sitzung");
    expect(r.code).toBe(0);
    // La porte réelle : le Local Storage et les cookies ne sont PAS là.
    expect(existsSync(join(r.chemin, "Default", "Local Storage")), "aucun Local Storage copié").toBe(false);
    expect(existsSync(join(r.chemin, "Default", "Network", "Cookies")), "aucun cookie copié").toBe(false);
    // Ce que Chrome recrée seul reste copié : le couloir n'est pas cassé.
    expect(existsSync(join(r.chemin, "Default", "Preferences"))).toBe(true);
    expect(r.avis).toMatch(/SANS porteur de session \(--ohne-sitzung\)/);
    expect(r.avis, "et l'écran de connexion est annoncé comme un fait, pas comme un défaut").toMatch(/PAS un defaut de l'app/);
    const carte = JSON.parse(readFileSync(join(r.chemin, "JOSAN-COULOIR.json"), "utf8"));
    expect(carte.sitzung_kopiert).toBe(false);
    expect(carte.warnung).toMatch(/ne peut pas deconnecter le maitre/);
  });

  it("④ la même chose par l'environnement — la série n'a pas à réécrire ses lignes de commande", () => {
    meisterBauen(true);
    const r = spawnSync(process.execPath, [OUTIL, "K1715D"], {
      encoding: "utf8", timeout: 60000,
      env: { ...process.env, USERPROFILE: heim, HOME: heim, JOSAN_V10_COULOIR_OHNE_SITZUNG: "1" },
    });
    const chemin = (r.stdout || "").trim();
    expect(existsSync(join(chemin, "Default", "Local Storage"))).toBe(false);
    expect(r.stderr).toMatch(/SANS porteur de session/);
  });

  it("⑤ un maître SANS session ne déclenche aucun avis de rotation — l'avertissement garde sa valeur", () => {
    meisterBauen(false);
    const r = couloirBauen("K1715E");
    expect(r.code).toBe(0);
    expect(r.avis, "rien à emporter, rien à annoncer").not.toMatch(/COPIE de la session vivante/);
    const carte = JSON.parse(readFileSync(join(r.chemin, "JOSAN-COULOIR.json"), "utf8"));
    expect(carte.meister_trug_sitzung).toBe(false);
    expect(carte.sitzung_kopiert).toBe(false);
    expect(carte.meister_befund).toMatch(/aucune cle sb-<ref>-auth-token/);
  });

  it("⑥ le maître absent reste un refus net, avec le geste qui le répare (état d'avant, conservé)", () => {
    rmSync(maitre(), { recursive: true, force: true });
    const r = couloirBauen("K1715F");
    expect(r.code).toBe(3);
    expect(r.avis).toMatch(/le profil maitre n'existe pas/);
    expect(r.avis).toMatch(/fenetre-anmeldung/);
  });
});

// ------------------------------------------------------------
//  K-1715 §1 — QUI OUVRE LE MAÎTRE, ET QUI N'OUVRE AUCUN PROFIL.
//  Le constat demande que les sondes AUTHENTIFIÉES portant la session de
//  le propriétaire (SCHIRM, Œil, P7) ouvrent le profil MAÎTRE sous l'écluse
//  CHROME, qui les sérialise déjà — au lieu d'une copie qui fait tourner
//  le jeton. On le REJOUE au lieu de l'affirmer : la dérivation du profil
//  est une fonction réelle et exportée, on l'appelle.
// ------------------------------------------------------------
describe("K-1715 §1 · le profil que les sondes authentifiées ouvrent", () => {
  it("⑦ P7 prend le MAÎTRE même quand la série lui a posé un couloir — la dérivation, jouée", async () => {
    const { profilPfad } = await import("../../scripts/v10/gemeinsam.mjs");
    const avant = process.env.JOSAN_V10_PROFIL;
    try {
      // Ce que la série pose à un mesureur du pool.
      process.env.JOSAN_V10_PROFIL = join(heim, "JosanV10", "couloirs", "profil-R7");
      const couloir = profilPfad();
      expect(couloir, "un mesureur du pool reçoit bien SON couloir").toMatch(/profil-R7$/);
      // Le geste exact de porte.mjs (meisterProfil) : retirer la variable,
      // relire, la remettre — P7 ouvre le maître, jamais une copie.
      delete process.env.JOSAN_V10_PROFIL;
      const maitreP7 = profilPfad();
      expect(maitreP7, "P7 ouvre le profil MAÎTRE").not.toBe(couloir);
      expect(maitreP7).toMatch(/JosanV10[\\/]profil$/);
    } finally {
      if (avant === undefined) delete process.env.JOSAN_V10_PROFIL;
      else process.env.JOSAN_V10_PROFIL = avant;
    }
  });

  it("⑧ SAIN — l'Œil n'ouvre AUCUN profil : il ne peut pas faire tourner le jeton du maître", () => {
    const oeil = readFileSync(new URL("../../scripts/v10/oeil/oeil.mjs", import.meta.url), "utf8")
      .replace(/^[ \t]*[/][/].*$/gm, "");
    // La porte essayée : c'est `userDataDir` qui attache un Chrome à un
    // profil. L'Œil n'en passe aucun — son navigateur naît vide, meurt
    // vide, et aucune session n'y vit. Rien à copier, rien à faire tourner.
    expect(oeil, "aucun profil attaché au navigateur de l'Œil").not.toMatch(/userDataDir/);
    expect(oeil, "et il ne dérive pas le profil non plus").not.toMatch(/profilPfad/);
    // Et il prend bien l'écluse : un Chrome de plus par-dessus le maître
    // serait l'autre moitié du mal (deux navigateurs sur un profil).
    expect(oeil).toMatch(/nimmWennFrei\("CHROME"/);
  });

  it("⑩ K-1715 §4 — la fenêtre du geste unique DIT quand la session va naître dans un couloir jetable", async () => {
    const { profilPfad } = await import("../../scripts/v10/gemeinsam.mjs");
    const avant = process.env.JOSAN_V10_PROFIL;
    try {
      process.env.JOSAN_V10_PROFIL = join(heim, "JosanV10", "couloirs", "profil-R7");
      // Le fait REJOUÉ : c'est bien un couloir que la fenêtre ouvrirait —
      // un dossier que profil-couloir.mjs refait à neuf au lancement
      // suivant, donc une session de le propriétaire perdue et un maître resté vide.
      expect(profilPfad()).not.toBe(join(heim, "JosanV10", "profil"));
    } finally {
      if (avant === undefined) delete process.env.JOSAN_V10_PROFIL;
      else process.env.JOSAN_V10_PROFIL = avant;
    }
    // La fenêtre ouvre un vrai Chrome à l'import : on ne la lance pas ici.
    // Ce qui se vérifie, c'est qu'elle porte la comparaison et l'avis — et
    // qu'elle n'a PAS repris le chemin en dur que le matin lui a retiré.
    const f = readFileSync(new URL("../../scripts/v10/oeil/fenetre-anmeldung.mjs", import.meta.url), "utf8")
      .replace(/^[ \t]*[/][/].*$/gm, "");
    expect(f, "le profil reste celui de profilPfad, un seul chemin").toMatch(/const PROFIL = profilPfad\(\);/);
    expect(f).toMatch(/if \(PROFIL !== MAITRE\)/);
    expect(f).toMatch(/ATTENTION \(K-1715\)/);
    expect(f, "et le geste qui remet la session au bon endroit est donné").toMatch(/SANS JOSAN_V10_PROFIL/);
  });

  it("⑨ SCHIRM et P7 mesurent SOUS l'écluse CHROME, qui sérialise déjà les porteurs de session", () => {
    const schirm = readFileSync(new URL("../../scripts/v10/schirm/schirm.mjs", import.meta.url), "utf8")
      .replace(/^[ \t]*[/][/].*$/gm, "");
    const porte = readFileSync(new URL("../../scripts/v10/porte/porte.mjs", import.meta.url), "utf8")
      .replace(/^[ \t]*[/][/].*$/gm, "");
    // 11.09.2026 — l'écluse du lauf s'appelle `SCHLEUSE_ART` : « CHROME » pour
    // tous les couloirs d'avant, « CHROME-<profil> » quand la campagne VT2609
    // tient un profil Chrome par voie (JOSAN_V10_KAMPAGNE=1). Ce qui compte ici
    // n'a pas changé : le lauf mesure SOUS une écluse, il ne l'ouvre pas sans.
    expect(schirm).toMatch(/nimmWennFrei\(SCHLEUSE_ART, MOI_SCHIRM/);
    expect(schirm, "et l'écluse par défaut reste « CHROME » hors campagne").toMatch(/:\s*"CHROME";/);
    expect(schirm, "le profil du lauf va bien au navigateur").toMatch(/userDataDir: PROFIL \|\| undefined/);
    expect(porte, "P7 passe le profil MAÎTRE à SCHIRM").toMatch(/"--profil", PROFIL_V10/);
    expect(porte).toMatch(/const PROFIL_V10 = meisterProfil\(\);/);
  });
});
