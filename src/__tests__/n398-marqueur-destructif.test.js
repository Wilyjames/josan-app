// ============================================================
//  DEFAUT n398 (28.08.2026) — LE MARQUEUR D'AUTORISATION ETAIT MORT.
//
//  La porte 4 de scripts/marathon/migration-supabase.ps1 refuse toute
//  migration destructive (DROP/TRUNCATE/DELETE FROM) tant qu'elle ne
//  porte pas le marqueur explicite « -- MARATHON-OK-DESTRUCTIF », que
//  le propriétaire seul a le droit de poser — le contrat du worker le lui
//  interdit nommement.
//
//  CE QUI S'ETAIT PASSE. Le 28.08 a 11:06, la migration 20260828120000
//  (inoffensive) s'etait fait refuser sur la phrase de son propre
//  en-tete, « Elle ne DROP rien, ne TRUNCATE rien ». Le correctif — ne
//  chercher les motifs que dans le SQL depouille de ses commentaires —
//  etait juste, et il a ete adopte d'un worker mort sans jamais etre
//  eprouve. Il guerissait un faux refus et en fabriquait un pire : le
//  MARQUEUR est lui-meme un commentaire, donc le depouillage l'effacait
//  aussi. Une migration destructive DUMENT AUTORISEE sortait alors
//  « DESTRUCTIF_REFUSE » exactement comme une migration nue. La seule
//  porte par laquelle un menage autorise pouvait passer etait soudee,
//  et personne n'avait le droit de la rouvrir.
//
//  CE BANC NE RECOPIE PAS LA REGLE, IL EXECUTE LA SOURCE. Il extrait du
//  .ps1 lui-meme le bloc reel de la porte 4 (du « $motifs = » jusqu'au
//  « if ($dangereuses.Count »), et le joue dans powershell.exe sur trois
//  fixtures. Un SOLL recopie aurait pu rester vert pendant que la porte
//  mentait — la faute est deja au registre, elle ne se refait pas ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PS1 = join(RACINE, "scripts", "marathon", "migration-supabase.ps1");

/** Le bloc REEL de la porte 4, decoupe dans la source, jamais recopie. */
function porte4Bloc() {
  const lignes = readFileSync(PS1, "utf8").split(/\r?\n/);
  const i0 = lignes.findIndex((l) => l.startsWith("$motifs = "));
  const i1 = lignes.findIndex((l) => l.includes("if ($dangereuses.Count"));
  if (i0 < 0 || i1 < 0 || i1 <= i0)
    throw new Error("porte 4 introuvable dans le .ps1 : les reperes du banc ont bouge, pas la regle");
  return lignes.slice(i0, i1).join("\n");
}

/** Joue la porte 4 sur PLUSIEURS jeux de fixtures dans UN SEUL PowerShell et
 *  rend, par jeu, la liste des refusees.
 *  03.09.2026 (K-1406, n437) : quatre cas lancaient quatre PowerShell — sous
 *  charge (la Porte P2 joue la suite entiere), c'etait la cause mesuree du
 *  rouge du 02.09, vert au rejeu arbre immobile. Un seul processus ; chaque
 *  jeu dans sa propre portee (& { … }) pour que $dangereuses reparte a vide. */
function refuseesAlle(jeux) {
  const morceaux = ["function Note { param([string]$m) }"];
  for (const [cle, fixtures] of Object.entries(jeux)) {
    const bac = mkdtempSync(join(tmpdir(), "josan-n398-"));
    for (const [nom, sql] of Object.entries(fixtures)) writeFileSync(join(bac, nom), sql);
    // Les fixtures d'abord : le bloc reel LIT $enAttente, il ne le construit pas.
    morceaux.push("& {",
      "$enAttente = Get-Item (Join-Path '" + bac.replace(/'/g, "''") + "' '*.sql')",
      porte4Bloc(),
      "Write-Output ('" + cle + "=' + ($dangereuses -join ','))",
      "}");
  }
  const r = spawnSync(PS_BIN,
    ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", morceaux.join("\n")],
    { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`powershell a echoue : ${r.stderr || r.stdout}`);
  const erg = {};
  for (const l of r.stdout.split(/\r?\n/)) { const m = l.match(/^(\w+)=(.*)$/); if (m) erg[m[1]] = m[2].trim().split(",").filter(Boolean); }
  for (const cle of Object.keys(jeux)) if (!erg[cle]) throw new Error(`le jeu ${cle} n'a rien rendu : ${r.stdout}`);
  return erg;
}
let ERG = null;
/** Le cache : UN PowerShell pour les quatre cas ; l'assertion de chaque cas ne bouge pas. */
function refusees(fixtures) {
  const JEUX = {
    a: { "a_marquee.sql": MARQUEE },
    b: { "b_nue.sql": DESTRUCTIVE },
    c: { "c_inoffensive.sql": INOFFENSIVE_BAVARDE },
    abc: { "a_marquee.sql": MARQUEE, "b_nue.sql": DESTRUCTIVE, "c_inoffensive.sql": INOFFENSIVE_BAVARDE },
  };
  if (!ERG) ERG = refuseesAlle(JEUX);
  const cle = Object.keys(JEUX).find((k) => JSON.stringify(JEUX[k]) === JSON.stringify(fixtures));
  if (!cle) throw new Error("jeu de fixtures inconnu du cache n398");
  return ERG[cle];
}

const DESTRUCTIVE = "drop table public.alte_tabelle;\n";
const MARQUEE = "-- MARATHON-OK-DESTRUCTIF\n-- le propriétaire a autorise ce menage.\n" + DESTRUCTIVE;
const INOFFENSIVE_BAVARDE =
  "-- Elle ne DROP rien, ne TRUNCATE rien, aucun DELETE FROM.\n" +
  "update public.app_state set value = '{}' where key = 'x';\n";

// ============================================================
//  16.10.2026 · BUGS-947 · R1-3 — LE BINAIRE, PAS LA PLATEFORME ; ET UN SAUT
//  SE DIT, IL NE SE COMPTE PAS COMME UN VERT.
//
//  DEUX CHOSES ETAIENT FAUSSES. ① Le saut se decidait sur
//  `process.platform === "win32"`. Or `pwsh` (PowerShell Core) tourne sur
//  Linux et macOS depuis 2016 : sur une machine qui l'a, la regle de la
//  porte 4 POUVAIT se jouer et ce banc la sautait quand meme. Un saut decide
//  par le nom de la plateforme perd une mesure qui etait disponible. On
//  cherche donc le BINAIRE, et c'est lui qui decide.
//  ② Quatre clauses sautees, une clause jouee, et le fichier se lisait
//  « vert ». Un lecteur du resume n'avait aucun moyen de savoir que la regle
//  elle-meme n'avait pas ete jouee. La derniere clause de ce fichier le DIT
//  maintenant, et elle le dit dans les deux sens : sans PowerShell, elle
//  exige qu'AUCUN verdict de la porte 4 n'ait ete rendu ; avec PowerShell,
//  elle exige qu'il l'ait ete. Un saut cesse d'etre un silence.
//
//  MESURE DU 16.10 dans le conteneur de la campagne : ni `powershell.exe`,
//  ni `pwsh`, ni `powershell`. Le saut est donc JUSTIFIE ici — et c'est
//  verifie, plus suppose.
// ============================================================
/** Le premier PowerShell qui repond, ou null. */
const PS_BIN = ["powershell.exe", "pwsh", "powershell"].find((b) => {
  try {
    return spawnSync(b, ["-NoProfile", "-NonInteractive", "-Command", "exit 0"],
      { encoding: "utf8", timeout: 20000 }).status === 0;
  } catch { return false; }
}) || null;

describe("n398 · la porte 4 des migrations : motifs et marqueur ne se lisent pas au meme endroit", () => {
  const siWindows = PS_BIN ? it : it.skip;

  // ----------------------------------------------------------------
  //  02.09 — CE BANC RENDAIT LA PORTE ROUGE SANS QU'UNE REGLE SOIT FAUSSE.
  //
  //  Mesure du jour, deux fois de suite et sur des courses independantes
  //  (P2 de la Porte de 17:25Z, puis suite complete relancee a la main) :
  //  n398 est le SEUL rouge de 672 fichiers et 9720 tests. Joue seul :
  //  5/5 vert en 5,22 s. Joue dans la suite complete : 3/5 rouges, le
  //  fichier a 100,1 s, et les trois echecs sont « Test timed out in
  //  20000ms » a 22,0 s / 39,6 s / 29,9 s. Aucune assertion n'a rate :
  //  c'est le chronometre qui tombe, pas la porte 4.
  //
  //  POURQUOI ICI ET NULLE PART AILLEURS : ces quatre tests demarrent un
  //  `powershell.exe` NEUF (spawnSync). Un demarrage de PowerShell coute
  //  ~1 s a vide et se fait affamer sous la contention de la suite (4
  //  workers vitest) plus les processus du moteur. Ce cout n'a rien a
  //  voir avec le cout d'IMPORT que le seuil global de 20 s budgete
  //  (voir vite.config.js, defaut n°271) : c'est un processus Windows
  //  externe, etranger au graphe de modules.
  //
  //  ON NE TOUCHE DONC PAS AU SEUIL GLOBAL. n°271 sanctionne nommement
  //  le geste qui consisterait a le relever : « ecrire une hypothese de
  //  charge comme un fait ». Les quatre tests qui paient un demarrage de
  //  PowerShell portent leur propre budget, et il est MESURE : 120 s,
  //  trois fois le pire observe (39,6 s). Borne a dessein — un vrai
  //  blocage de la porte 4 tombe toujours, il ne devient pas vert par
  //  patience. Les assertions, elles, ne bougent pas d'une virgule.
  // ----------------------------------------------------------------
  const BUDGET_POWERSHELL = 120000;

  siWindows("le marqueur de le propriétaire ouvre la porte a une migration destructive", () => {
    expect(refusees({ "a_marquee.sql": MARQUEE }),
      "un menage EXPLICITEMENT autorise doit passer ; c'est la seule porte, et le worker n'a pas le droit de la poser lui-meme")
      .toEqual([]);
  }, BUDGET_POWERSHELL);

  siWindows("une migration destructive NUE reste refusee", () => {
    expect(refusees({ "b_nue.sql": DESTRUCTIVE }),
      "sans marqueur, un DROP TABLE ne part jamais en production")
      .toEqual(["b_nue.sql"]);
  }, BUDGET_POWERSHELL);

  siWindows("une migration inoffensive qui PARLE de DROP/TRUNCATE passe", () => {
    expect(refusees({ "c_inoffensive.sql": INOFFENSIVE_BAVARDE }),
      "la phrase qui prouve qu'elle est inoffensive ne doit pas etre celle qui la condamne (28.08, 11:06)")
      .toEqual([]);
  }, BUDGET_POWERSHELL);

  siWindows("les trois cas ensemble : seule la nue tombe", () => {
    expect(refusees({
      "a_marquee.sql": MARQUEE,
      "b_nue.sql": DESTRUCTIVE,
      "c_inoffensive.sql": INOFFENSIVE_BAVARDE,
    })).toEqual(["b_nue.sql"]);
  }, BUDGET_POWERSHELL);

  it("la source dit ou chaque lecture se fait, pour qu'un futur correctif ne les remelange pas", () => {
    const s = readFileSync(PS1, "utf8");
    expect(s, "les motifs se cherchent dans le SQL depouille").toMatch(/\$sql -match \$motifs/);
    expect(s, "le marqueur se cherche dans le texte BRUT").toMatch(/\$roh -match 'MARATHON-OK-DESTRUCTIF'/);
    expect(s, "et jamais l'inverse").not.toMatch(/\$sql -match 'MARATHON-OK-DESTRUCTIF'/);
  });

  // R1-3 : la clause qui refuse qu'un saut passe pour un vert. Elle est la
  // DERNIERE du fichier parce qu'elle lit ce que les quatre precedentes ont
  // (ou n'ont pas) rendu.
  it("un saut se DIT : sans PowerShell, la porte 4 n'a rendu aucun verdict ; avec, elle en a rendu", () => {
    if (!PS_BIN) {
      expect(ERG, "aucun PowerShell ici, et pourtant un verdict de la porte 4 a ete cache").toBe(null);
      // Et le banc nomme ce qui reste DU : la regle n'est pas mesuree sur
      // cette machine, seule sa FORME l'est (clause precedente).
      expect(porte4Bloc().length, "le bloc reel de la porte 4 est introuvable").toBeGreaterThan(50);
      return;
    }
    expect(ERG, "un PowerShell repond : les quatre clauses devaient jouer la regle").not.toBe(null);
    //  16.10.2026, premiere course sur une machine AVEC PowerShell : le cache
    //  joue QUATRE jeux (a, b, c et le jeu combine abc) — la liste ecrite dans
    //  le conteneur sans PowerShell n en comptait que trois, et personne ne
    //  l avait encore mesuree ici.
    expect(Object.keys(ERG).sort(), "les quatre jeux de fixtures ont tous rendu").toEqual(["a", "abc", "b", "c"]);
  });
});
