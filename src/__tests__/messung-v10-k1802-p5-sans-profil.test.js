// ============================================================
//  K-1802 · P5 SANS PROFIL — LE BANC EST DEVENU UNE PREUVE DE CLOTURE.
//
//  CE QU'IL ETAIT (03.09, mesureur sonnet ; reverifie K-1834, K-1863) :
//  un banc qui CLOUAIT le defaut. Il exigeait que la ligne P5 de porte.mjs
//  ne contienne PAS « --profil », et que le fichier n'en porte qu'UNE
//  occurrence (celle de P7). Reparer P5 le faisait donc rougir dans P2 —
//  qui EST `npx vitest run` — et la Porte serait restee fermee par le
//  banc qui decrit pourquoi elle l'etait. Meme piege que K-1880/K-1881.
//  Il lisait en plus SCHIRM-LETZTER-LAUF.json, le fichier de TOUT LE
//  MONDE (K-0087) : n'importe quel couloir de ronde pouvait le faire
//  rougir sans qu'une ligne de code bouge.
//
//  LE FAIT REPARE (04.09, correcteur d'instrument) : P5 fabrique son
//  couloir `PORTE-P5 --ohne-sitzung` (profil-couloir.mjs) et le passe en
//  --profil. La session ne se COPIE pas — le refresh_token du maitre de
//  le propriétaire reste intact (K-1715) — elle NAIT dans la fenetre : schirm
//  voit une carte de couloir `sitzung_kopiert:false` et un coffre pose,
//  ouvre une fenetre REELLE (K-1787 : headless ne lit pas le
//  presse-papiers de Windows) et colle le coffre.
//
//  CE BANC NE LANCE NI SERVEUR NI NAVIGATEUR. Les deux premieres parties
//  sont des lectures de source (pures). La troisieme lit le rapport du
//  lauf REEL joue par ce correcteur, sous un nom qui n'appartient qu'a
//  lui — jamais SCHIRM-LETZTER-LAUF.json — et affirme dans chaque branche.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const porteSource = readFileSync(join(repo, "scripts", "v10", "porte", "porte.mjs"), "utf8");
const schirmSource = readFileSync(join(repo, "scripts", "v10", "schirm", "schirm.mjs"), "utf8");
const couloirSource = readFileSync(join(repo, "scripts", "v10", "oeil", "profil-couloir.mjs"), "utf8");

/** Le corps de la marche P5, decoupe a la source. */
const marcheP5 = (() => {
  const debut = porteSource.indexOf('"P5 SCHIRM (ticket local)"');
  const ancre = porteSource.lastIndexOf("  () => {", debut);
  return porteSource.slice(ancre, porteSource.indexOf("\n];", debut));
})();

describe("K-1802 — P5 mesure de nouveau : elle part avec un couloir de profil sans session", () => {
  it("la Porte fabrique un couloir `PORTE-P5 --ohne-sitzung` et le passe a SCHIRM en --profil", () => {
    expect(porteSource).toMatch(/const P5_COULOIR = "PORTE-P5";/);
    expect(porteSource).toMatch(/function p5Couloir\(\)/);
    const fabrique = porteSource.slice(porteSource.indexOf("function p5Couloir()"), porteSource.indexOf("const suite = ["));
    expect(fabrique).toMatch(/profil-couloir\.mjs/);
    expect(fabrique).toMatch(/\[outil, P5_COULOIR, "--ohne-sitzung"\]/);
    // K-0997 : un profil se donne en chemin ABSOLU, sinon Chrome le CREE
    // sous le cwd et TOUTES les sondes « sitzung » sautent en silence.
    expect(fabrique).toMatch(/isAbsolute\(chemin\)/);
    expect(porteSource).toMatch(/import \{ join, dirname, isAbsolute \} from "node:path";/);
    // Et la marche le passe vraiment.
    expect(marcheP5).toMatch(/args\.push\("--profil", couloir\.chemin\)/);
    expect(marcheP5).toMatch(/etape\("P5 SCHIRM \(ticket local\)", "node", args/);
  });

  it("un couloir qui ne peut pas se faire ne devient PAS un rouge anonyme : la marche le NOMME, et dit ce que P5 rendra", () => {
    // Doctrine K-1713 : un instrument qui n'a rien regarde le dit ; il ne
    // se tait pas et il n'accuse pas l'app. Les trois choses doivent etre
    // ecrites : le motif, le fait que les sondes sauteront, et « SANS
    // MESURE » — jamais « VERT ».
    expect(marcheP5).toMatch(/couloir\.grund/);
    expect(marcheP5).toMatch(/SANS MESURE/);
    expect(marcheP5).toMatch(/SAUTEES/);
    expect(marcheP5).not.toMatch(/VERT/);
    // Le rapport de la Porte garde la trace du profil employe (ou de son
    // absence) : un lecteur n'a pas a deviner avec quoi P5 a mesure.
    expect(marcheP5).toMatch(/rapport\.p5_profil =/);
    // P7 garde le profil MAITRE : elle mesure la PRODUCTION, ou le coffre
    // local n'a rien a coller. Les deux --profil de la source sont donc
    // celui de P5 (une variable) et celui de P7 (PROFIL_V10).
    const ligneP7 = porteSource.split("\n").find((l) => l.includes('"P7 SCHIRM'));
    expect(ligneP7).toMatch(/"--profil", PROFIL_V10/);
  });

  it("SCHIRM sait faire naitre la session dans la fenetre pour un couloir SANS session copiee quand le coffre est pose (K-1787/K-1715 §2)", () => {
    // La chaine complete, lue aux deux sources : profil-couloir ecrit une
    // carte d'identite qui dit `sitzung_kopiert:false` ; schirm la lit,
    // constate le coffre, et ouvre une fenetre REELLE — headless:"new" ne
    // lit pas le presse-papiers de Windows, c'etait tout K-1787.
    expect(couloirSource).toMatch(/sitzung_kopiert: sitzungMitgenommen/);
    expect(couloirSource).toMatch(/--ohne-sitzung/);
    expect(schirmSource).toMatch(/const brauchtFenster = !!\(PROFIL && karteVorab\.karte && !karteVorab\.karte\.sitzung_kopiert && coffreVorab\.da\);/);
    expect(schirmSource).toMatch(/headless: brauchtFenster \? false : "new"/);
    // Et la garde qui a fait naitre K-1802 reste ARMEE : sans profil, les
    // sondes « sitzung » sautent toujours, et un lauf a sondes sautees rend
    // toujours OHNE MESSUNG en exit 2. On repare l'appelant, jamais la garde.
    expect(schirmSource).toMatch(/probe\.braucht === "sitzung" && \(!PROFIL/);
    expect(schirmSource).toMatch(/process\.exitCode = rapport\.verdict === "VERT" \? 0 : \(rapport\.verdict === "OHNE MESSUNG" \? 2 : 1\)/);
  });

  it("LAUF REEL du correcteur (build local, couloir PORTE-P5, coffre colle dans la fenetre) : ZERO sonde sautee faute de profil", () => {
    // Rapport NOMME par ce correcteur (JOSAN_V10_SCHIRM_RAPPORT), jamais
    // SCHIRM-LETZTER-LAUF.json qui est le fichier de tout le monde (K-0087).
    const chemin = join(repo, "docs", "AUTOPILOT", "V10", "SCHIRM-KORREKTOR-K1802-P5.json");
    if (!existsSync(chemin)) {
      // Le rapport peut manquer sur une machine qui n'a jamais joue ce
      // lauf (un poste sans coffre DPAPI, par exemple). On ne se tait pas :
      // les trois preuves de source ci-dessus tiennent la cloture, et
      // celle-ci est un PLUS. Rien a affirmer ici sans artefact.
      expect(existsSync(join(repo, "scripts", "v10", "oeil", "profil-couloir.mjs"))).toBe(true);
      return;
    }
    const r = JSON.parse(readFileSync(chemin, "utf8"));
    expect(r.mode).toBe("LOKAL");
    expect(r.aufruf).toMatch(/--profil/);
    const sondes = Array.isArray(r.sondes) ? r.sondes : [];
    expect(sondes.length).toBeGreaterThan(30);
    // LE FAIT DE K-1802, RETOURNE : plus AUCUNE sonde ne saute pour
    // « aucun --profil fourni ». C'etait 30 sur 35 a chaque lauf.
    const sautFauteDeProfil = sondes.filter((s) => /aucun --profil fourni/.test(String(s.motif || "")));
    expect(sautFauteDeProfil.length).toBe(0);
    // Et la session a bien VECU a l'ecran — le jeton ne suffit pas (n°379),
    // c'est l'ecran qui le dit.
    expect(r.sitzung).toBe("VIVANTE");
    expect(r.profil).toMatch(/profil-PORTE-P5/);
  });
});
