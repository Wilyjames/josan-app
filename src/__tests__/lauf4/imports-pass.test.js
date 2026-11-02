// ============================================================
//  LAUF 4 · LA GARDE D'IMPORTS POUR LA PORTE DU PUSH (M7, 13.10.2026).
//
//  LE CAS RÉEL QUI LA MOTIVE (socle ab3ce97d6) :
//    import { kollisionMotif, KOLLISION_GABARIT } from ".../kontrollen.mjs"
//  — deux noms qui n'existaient dans AUCUNE version du fichier. Le
//  générateur avait été remis à une tête antérieure par une réparation du
//  socle ; le banc qui l'importait avait survécu, intact et cassé. LE RAYON
//  D'UN REVERT N'EST PAS LE FICHIER QU'IL TOUCHE : il faut chercher QUI
//  IMPORTE du fichier reverté, et personne ne le faisait à la main.
//
//  CE BANC IMPORTE LE VRAI RÉSOLVEUR (scripts/v10/lauf4/imports-pass.mjs),
//  qui importe lui-même RÉELLEMENT chaque module désigné pour voir s'il
//  porte le nom demandé — jamais une liste d'`export` recomptée à côté.
//
//  L'EXIGENCE POSÉE PAR LA COORDINATION, et c'est elle qui donne sa valeur
//  au banc : UN CONTRÔLE D'IMPORT QUI NE MORD PAS SUR UN IMPORT CASSÉ
//  EXPRÈS NE VAUT RIEN. Les deux premiers essais rejouent donc un CAS CONNU
//  VRAI (le texte RÉEL d'ab3ce97d6, pas une recette qui l'imite) et un CAS
//  CONNU FAUX, avant que le balayage réel ne soit cru.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { balayer, importsCasses, RACINE } from "../../../scripts/v10/lauf4/imports-pass.mjs";

const FICHIER_K7 = join(RACINE, "src", "__tests__", "lauf4", "kontrollen-motif.test.js");

describe("LAUF 4 · la garde d'imports pour la porte du push", () => {
  // 14.10.2026 (pose du train 62) : LA PAIRE, PAS LE TEXTE SEUL. Ce témoin
  // rejouait le texte d'ab3ce97d6 contre le générateur VIVANT. Le jour où le
  // rendu de K4 a remis à kontrollen.mjs les deux noms qui lui manquaient,
  // la garde a cessé de mordre — non parce qu'elle avait faibli, mais parce
  // que son témoin mesurait le présent. Il rejoue désormais le texte ET le
  // générateur du même commit, ce dernier RÉELLEMENT importé : matérialisé
  // hors du dépôt, ses imports de voisins pointés sur les fichiers
  // d'aujourd'hui pour que les siens se résolvent. Stable quel que soit le
  // fichier vivant.
  //
  // 15.10.2026 — POURQUOI ON RÉÉCRIT LES SPÉCIFICATEURS AU LIEU DE RELIER LES
  // VOISINS. La version d'avant posait un `symlinkSync` par voisin, sous un
  // `catch { /* déjà relié */ }`. Or sous Windows un lien symbolique demande
  // un droit que l'atelier n'a pas : les six appels rendaient EPERM, le catch
  // les avalait, `geste-schema.mjs` restait introuvable, le générateur ne se
  // chargeait PLUS DU TOUT, et les TROIS noms demandés mordaient ensemble —
  // y compris `erzeugeKontrollen`, que la clause plus bas déclare ne pas
  // devoir mordre. Le témoin était donc rouge sur toute machine sans ce
  // droit, et sa cause était cachée par son propre catch. Mesuré ici :
  // symlinkSync EPERM (défaut et type "file"), linkSync OK, copyFileSync OK.
  // Et un lien DUR ou une copie ne remplacent pas un lien symbolique : Node
  // résout les imports d'un lien symbolique depuis son chemin RÉEL, mais
  // depuis le dossier temporaire pour une copie — les voisins du voisin
  // casseraient à leur tour. On ne lie donc personne : on remplace chaque
  // spécificateur relatif du générateur figé par l'URL `file://` absolue du
  // vrai fichier. Aucun droit spécial, et les imports du voisin se résolvent
  // chez lui. Mesuré : 6 spécificateurs réécrits, 2 morsures, les deux noms
  // absents et seulement eux.
  //
  // ET LE CATCH MUET EST LA LEÇON, plus que le lien : il ne distinguait pas
  // « déjà relié » d'un refus de droit. Un échec de fixture ne se tait pas,
  // sinon il se rend comme un échec de la chose mesurée.
  function paire(rev) {
    const tmp = mkdtempSync(join(tmpdir(), `imports-paire-${rev}-`));
    let quelle;
    try { quelle = execFileSync("git", ["show", `${rev}:scripts/v10/lauf4/kontrollen.mjs`], { cwd: RACINE, encoding: "utf8", maxBuffer: 1 << 26 }); }
    catch (e) { rmSync(tmp, { recursive: true, force: true }); throw e; } // rien ne reste derrière un échec
    const vrai = join(RACINE, "scripts", "v10", "lauf4");
    let reecrits = 0;
    quelle = quelle.replace(/^(import[^"\n]*")(\.{1,2}\/[^"]+)(";)/gm, (_, avant, chemin, apres) => {
      reecrits += 1;
      return avant + pathToFileURL(resolve(vrai, chemin)).href + apres;
    });
    // Zéro réécriture voudrait dire que le générateur figé n'importe aucun
    // voisin : ou le texte n'est pas celui qu'on croit, ou le motif ne mord
    // plus. Dans les deux cas la paire ne mesure plus rien, et se taire ici
    // rendrait un vert qui ne prouve rien (voir le CAS CONNU VRAI).
    if (!reecrits) { rmSync(tmp, { recursive: true, force: true }); throw new Error(`paire(${rev}) : aucun spécificateur relatif réécrit — la fixture ne mesure rien`); }
    const gen = join(tmp, "kontrollen.mjs");
    writeFileSync(gen, quelle);
    return { gen, reecrits, fin: () => rmSync(tmp, { recursive: true, force: true }) };
  }

  it("CAS CONNU VRAI : le texte réel d'ab3ce97d6 mord sur les deux noms absents, et seulement eux", async () => {
    const texte = execFileSync("git", ["show", "ab3ce97d6:src/__tests__/lauf4/kontrollen-motif.test.js"],
      { cwd: RACINE, encoding: "utf8" });
    const p = paire("ab3ce97d6");
    let casses;
    try {
      casses = await importsCasses(FICHIER_K7, { texte,
        resoudreVers: (q) => (/kontrollen\.mjs$/.test(q) ? p.gen : null) });
    } finally { p.fin(); }
    expect(casses.map((c) => c.name).sort(), "le cas connu vrai doit mordre").toEqual(["KOLLISION_GABARIT", "kollisionMotif"]);
    expect(casses.every((c) => /kontrollen\.mjs$/.test(c.quelle)), "les deux viennent de kontrollen.mjs").toBe(true);
    // et le nom RÉEL du même import (erzeugeKontrollen) ne mord pas : la
    // garde discrimine, elle ne jette pas tout le fichier.
    expect(casses.some((c) => c.name === "erzeugeKontrollen")).toBe(false);
  });

  // Les deux textes ci-dessous sont ASSEMBLÉS, jamais écrits comme une
  // ligne "import {...} from ..." littérale dans CE fichier : sinon le
  // balayage réel, plus bas, se mordrait lui-même la queue en lisant son
  // propre texte de banc comme une importation à vérifier.
  const ligneImport = (noms, quelle) => `import { ${noms} } ${"from"} "${quelle}";\n`;

  it("CAS CONNU FAUX : un import qui résout vraiment ne mord pas, sur le même fichier et la même cible", async () => {
    const texte = ligneImport("erzeugeKontrollen, FAKTEN", "../../../scripts/v10/lauf4/kontrollen.mjs");
    const casses = await importsCasses(FICHIER_K7, { texte });
    expect(casses).toEqual([]);
  });

  it("témoin additionnel : un nom inventé, jamais écrit nulle part, mord aussi", async () => {
    const texte = ligneImport("nomQuiNexistePas", "../../../scripts/v10/lauf4/geste-schema.mjs");
    const casses = await importsCasses(FICHIER_K7, { texte });
    expect(casses.map((c) => c.name)).toEqual(["nomQuiNexistePas"]);
  });

  it("DISTINCTION QUI COMPTE : un espace de noms sondé par typeof n'est PAS un import nommé cassé — le motif à protéger, pas à faire rougir", async () => {
    // Exactement la forme de kontrollen-motif.test.js après son propre
    // correctif (13.10, suite au revert du socle sur kontrollen.mjs) :
    // `import * as GEN`, puis une sonde `typeof GEN.x` à l'exécution, et
    // les essais concernés qui se déclarent SAUTÉS plutôt que de rougir
    // chez le livreur ou de se taire chez le destinataire. Un import de
    // NAMESPACE charge toujours (il n'y a rien à vérifier dedans) ; seul un
    // import NOMMÉ ({a, b}) engage cette garde.
    const texte = [
      `import * as GEN ${"from"} "../../../scripts/v10/lauf4/kontrollen.mjs";`,
      'const REGEL_DA = typeof GEN.kollisionMotif === "function" && typeof GEN.KOLLISION_GABARIT === "string";',
      "const kollisionMotif = GEN.kollisionMotif || (() => null);",
    ].join("\n");
    expect(await importsCasses(FICHIER_K7, { texte })).toEqual([]);
  });

  it("le balayage réel de scripts/v10/lauf4 et src/__tests__/lauf4 ne porte aucun import nommé cassé aujourd'hui", async () => {
    const tout = await balayer();
    // Sous vitest (Vite derrière), un .jsx atteint même loin dans la chaîne
    // se charge sans faute : zéro ligne hors de portée est donc attendu ICI
    // — si une en apparaît, c'est que ce banc a perdu la couverture que le
    // CLI nu, lui, n'a jamais eue, et il faut le dire plutôt que la filtrer
    // en silence.
    const horsDePortee = tout.filter((c) => c.indetermine);
    expect(horsDePortee.map((c) => `${c.fichier} :: "${c.name}" <- ${c.quelle}`),
      "sous vitest, aucun import ne devrait rester hors de portée").toEqual([]);
    const lignes = tout.filter((c) => !c.indetermine).map((c) => `${c.fichier} :: "${c.name}" <- ${c.quelle} (${c.raison})`);
    expect(lignes, "voir la liste ci-dessus si ce banc rougit : chaque ligne nomme le fichier, le nom et la cause").toEqual([]);
  }, 120000);
});
