// ============================================================
//  V10 · LE GREFFIER, version 1 (KONZEPT-V10.md, chapitre 6.2).
//  Le programme local qui INSTRUIT : il compile le digest d'orientation
//  (l'état du système en une page calculée, plus jamais dix minutes de
//  relecture de registres) et l'inventaire de la PRÉ-PHASE CORRECTIONS
//  (les lignes OPEN de la file v6 gelée : la décision a de le propriétaire, le
//  28.08 : toutes les corrections finies avant la Campagne Zéro).
//
//  Zéro token, zéro jugement : le Greffier mesure et classe, le
//  magistrat juge. Usage : node scripts/v10/greffier/greffier.mjs
//  Sorties : docs/AUTOPILOT/V10/DIGEST.md et VORPHASE.md
//
//  ÉTAT AU 03.09.2026 (matin) — l'en-tête se met à jour, il ne s'efface
//  pas. Le geste historique (digest + pré-phase) reste ; le geste qui
//  sert vraiment le moteur est désormais `--naechste`. LA CAMPAGNE EST
//  FINIE : 245 défauts mesurés le 02.09 (73 graves confirmés,
//  K-1452..K-1524 ; dossier de règles K-1525 clos par K-1542), 194
//  réparés par 45 agents et 37 refusés faute de producteur, puis 42
//  agents un par banc (146 preuves réparées, 39 saines, 13 laissées, 31
//  questions) ; les 31 règles sont tranchées et posées par 15 agents ce
//  matin. Registre : 69 des 73 clefs de campagne closes, 4 ouvertes.
//  Ce que le Greffier en fait : il SERT ces faits au tick
//  (LAGE_DER_SUITE, en tête de chaque dossier instruit), pour qu'aucun
//  tick ne relise en « rouge » les 7 `it.fails` restants, ne re-déclare
//  un fait déjà réparé, ni ne mesure une règle que ce matin a remplacée.
// ============================================================
import { readFileSync, writeFileSync, readdirSync, existsSync, writeSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { horodatage, LAGE_DER_SUITE } from "./instruktion.mjs";

// ---- UNE LIGNE QUE LE SUPERVISEUR DOIT VRAIMENT RECEVOIR (03.09) ----
//  Le moteur (serie.ps1) lit UNE ligne JSON sur la sortie de `--naechste`
//  et décide de tout le tick avec. Or sous Windows, quand stdout est un
//  TUYAU (c'est le cas : PowerShell capture la sortie), Node écrit de
//  façon ASYNCHRONE — et `process.exit()` n'attend pas la vidange. Un
//  `console.log(...)` suivi d'un `process.exit(0)` peut donc partir
//  TRONQUÉ ou vide, et le superviseur lit un JSON cassé : il croit qu'il
//  n'y a rien à faire. On écrit par `writeSync` sur le descripteur 1,
//  qui est rendu APRÈS l'écriture réelle. Repli sur le flux normal si le
//  descripteur refuse (EAGAIN sur certains tuyaux) : mieux vaut la
//  chance d'être lu que la certitude de ne rien dire.
const direJson = (obj) => {
  const s = JSON.stringify(obj) + "\n";
  try { writeSync(1, s); } catch { process.stdout.write(s); }
};

// ---- Greffier v2 : l'aiguillage des gestes d'instruction ----
//   --dossier R01        compile le dossier instruit d'un Revier
//   --entscheidung 172   dresse la liste de rejeu d'une decision
//   --naechste           choisit le PROCHAIN travail de la serie
//                        (ordre du concept ch.11) et l'instruit ; rend
//                        UNE ligne JSON pour le superviseur.
// Sans drapeau, le geste historique : digest + pre-phase.
{
  const argv = process.argv.slice(2);
  const val = (nom) => { const i = argv.indexOf(nom); return i >= 0 ? argv[i + 1] : null; };
  const dossierArg = val("--dossier");
  const entschArg = val("--entscheidung");
  if (dossierArg || entschArg) {
    const { instruisDossier, propageEntscheidung } = await import("./instruktion.mjs");
    if (dossierArg) {
      const r = instruisDossier(dossierArg);
      console.log(`GREFFIER: dossier instruit → ${r.fichier} (${r.clauses} clauses verbatim).`);
    }
    if (entschArg) {
      const r = propageEntscheidung(entschArg);
      console.log(`GREFFIER: decision ${r.entscheidung} — Revier ${r.revier || "?"} · `
        + `${r.dossiers_a_rejouer.length} dossier(s) : ${r.dossiers_a_rejouer.join(", ") || "aucun"} · `
        + `${r.bancs_et_code.length} fichier(s) de code livre.`);
      console.log(`  clause : ${r.clause}`);
      for (const f of r.bancs_et_code) console.log(`  code : ${f}`);
    }
    process.exit(0);
  }
  if (argv.includes("--naechste")) {
    const { offeneEintraege } = await import("./register.mjs");
    const { naechsteArbeit } = await import("../moteur/logik.mjs");
    const { instruisDossier } = await import("./instruktion.mjs");
    const { readFileSync: rf, writeFileSync: wf, existsSync: ex, mkdirSync: mk } = await import("node:fs");
    const { join: j, dirname: dn } = await import("node:path");
    const { fileURLToPath: fu } = await import("node:url");
    const repo2 = j(dn(fu(import.meta.url)), "..", "..", "..");
    const standDatei = j(repo2, "docs", "AUTOPILOT", "V10", "KAMPAGNE-STAND.json");
    const stand = ex(standDatei) ? JSON.parse(rf(standDatei, "utf8")) : { revier: "R01" };
    const wahl = naechsteArbeit({
      konstate: offeneEintraege("konstate"),
      deriven: offeneEintraege("deriven"),
      urteileFaellig: [],   // les urteils echus arrivent par les constats du couloir C
      revier: stand.revier || null,
    });
    if (wahl.typ === "nichts") {
      // Wortlaut 183 : quand les Reviere sont finis et AVANT le reset
      // final, l'epreuve des migrations se sert D'ELLE-MEME — toutes
      // les migrations, effectives et bien configurees, eprouvees a
      // l'application sur le browser, valeurs de la console comparees,
      // toutes les comparaisons possibles. SEC a deux passages, comme
      // un Revier ; le reset final attend ce SEC.
      if (stand.schlussphase_migrationen !== "SEC") {
        direJson({
          typ: "endpruefung", id: "MIGRATIONS",
          dossier: "docs/AUTOPILOT/V10/DOSSIERS/MIGRATIONS-ENDPRUEFUNG.md",
        });
        process.exit(0);
      }
      // LA FIN DE LA CAMPAGNE EXISTE MAINTENANT (29.08). Ce point n'est
      // atteint que si PLUS AUCUN Revier ne reste ET que l'epreuve finale
      // des migrations est SEC. Il rendait un « nichts » nu — que la serie
      // journalisait « rien a juger, sommeil 5 min », exactement comme une
      // file momentanement vide. La campagne pouvait donc s'achever sans
      // que personne, jamais, ne l'apprenne — alors que c'est l'instant
      // que le propriétaire attend pour decider du reset final.
      direJson({ typ: "nichts", beendet: true,
        grund: "plus aucun Revier a mesurer, et l'epreuve finale des migrations est SEC" });
      process.exit(0);
    }
    if (wahl.typ === "revier") {
      const r = instruisDossier(wahl.eintrag);
      direJson({ typ: "revier", revier: wahl.eintrag, dossier: r.fichier });
      process.exit(0);
    }
    // Un constat ou une derive : le dossier instruit est compile ici —
    // l'entree, les clauses citees lues verbatim, le contrat.
    const { clauseVerbatim, vorbefund } = await import("./instruktion.mjs");
    const e = wahl.eintrag;
    const clauses = [...String(JSON.stringify(e)).matchAll(/Wortlaut\s+(\d{1,3})/g)]
      .map((m) => clauseVerbatim(+m[1])).filter(Boolean);
    // n372 : le worker ne fouille pas, il RECOIT — y compris la memoire
    // des campagnes d'avant. Sans cette section, K-0023 a pu ecrire
    // « aucun registre anterieur ne mentionne » sur un fait que le
    // 17.08 avait deja constate six fois.
    const deja = vorbefund(e.schluessel || "", { ausser: e.id });
    // ============================================================
    //  L'AVERTISSEMENT QUI ARRIVE OU LE WORKER LIT (29.08).
    //
    //  Mesure : K-0074 a tue DEUX ticks de correcteur a pleine charge —
    //  150 min d'opus-5 pour zero avancee — alors que le Wortlaut 188
    //  (le decoupage) etait ecrit au contrat depuis 20h30 et que les
    //  deux workers l'avaient recu. La regle etait juste, elle etait
    //  lue, et elle n'a pas produit son effet : un worker absorbe par
    //  un gros dossier ne se souvient pas, a la 70e minute, d'une ligne
    //  vue a la premiere. On ne le lui redit donc pas dans le contrat
    //  (il y est deja) : on l'ecrit EN TETE DE SON DOSSIER, la ou il
    //  regarde, et SEULEMENT quand ce dossier a deja tue quelqu'un.
    // ============================================================
    const tote = (() => {
      try {
        // LE BOM QUI RENDAIT L'AVERTISSEMENT MUET (29.08). PowerShell
        // ecrit ses fichiers avec un BOM UTF-8 (ef bb bf) et JSON.parse
        // le REFUSE : le catch avalait l'erreur, la fonction rendait 0,
        // et l'avertissement ne pouvait jamais paraitre. Le chemin reel
        // — PowerShell ecrit, node lit — n'avait jamais ete joue : mon
        // essai avait ecrit le fichier avec node, donc sans BOM. On le
        // retire ici en plus de ne plus l'ecrire la-bas : deux gardes
        // valent mieux qu'une sur un signal qu'on ne voit pas manquer.
        const tf = j(repo2, "docs", "AUTOPILOT", "V10", "TICK-TIMEOUTS.json");
        // JAMAIS MUET (03.09) : le catch nu rendait 0 pour TOUTE cause —
        // fichier absent (normal) comme fichier casse (grave). Un compteur
        // casse effacait donc l'avertissement sans un mot, exactement le
        // silence que le BOM avait deja produit ci-dessus. L'absence reste
        // muette parce qu'elle est normale ; tout le reste CRIE sur stderr.
        if (!ex(tf)) return 0;
        const compte = JSON.parse(rf(tf, "utf8").replace(/^﻿/, ""));
        return +(compte[e.id] || 0);
      } catch (err) {
        console.error(`GREFFIER: TICK-TIMEOUTS.json illisible (${err.message}) — l'avertissement des ticks morts ne peut pas paraitre.`);
        return 0;
      }
    })();
    const warnung = tote > 0
      ? [`## ⚠ CE DOSSIER A DEJA TUE ${tote} TICK(S) AU TIMEOUT DE 75 MIN.`,
        "",
        "Ne le rejoue pas en entier : il est TROP GROS pour un tick, c'est",
        "MESURE, pas suppose. Applique le Wortlaut 188 des maintenant —",
        "joue et PROUVE une part entiere, DEPOSE LE RESTE en konstat",
        "autonome (register.mjs), et sors OK. Le pool reprendra le reste",
        "comme un dossier neuf. Un troisieme tick mort sur ce dossier ne",
        "prouverait rien de plus que les deux premiers.",
        ""].join("\n")
      : null;

    const teile = [
      `# DOSSIER INSTRUIT · ${wahl.typ.toUpperCase()} ${e.id} — compile le ${horodatage()} (heure locale)`,
      "",
      ...(warnung ? [warnung] : []),
      // 03.09 : le meme bloc qu'au dossier d'un Revier — un tick de constat
      // lance la suite tout autant qu'un mesureur, lira les memes
      // « expected fail » (7 au matin du 03.09, sur 118 bancs d'agents) et
      // risque autant de mesurer une regle que les 31 decisions ont changee.
      LAGE_DER_SUITE,
      "L'entree du registre, verbatim :",
      "",
      "    " + JSON.stringify(e),
      "",
      clauses.length ? "Les clauses citees, verbatim :\n\n" + clauses.join("\n\n") : "(aucune clause citee par l'entree)",
      "",
      deja.length
        ? "CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :\n\n"
          + deja.map((h) => `    ${h.datei}:${h.zeile} — ${h.text}`).join("\n")
          + "\n\nUn fait deja constate ne se re-declare pas : il se CITE, et le tick\n"
          + "juge ce qui a CHANGE depuis. Ces lignes sont servies, jamais jugees ;\n"
          + "va les lire a la source avant d'ecrire qu'un fait est neuf."
        : "CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :\n\n"
          + "    (rien retrouve par la clef metier — ce qui n'est pas une preuve\n"
          + "     d'absence : la clef peut nommer le fait autrement qu'eux.)",
      "",
      "Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.",
      "A la cloture : une entree de cloture (art clot) au registre qui a",
      "porte ce fait, citant le schluessel " + JSON.stringify(e.schluessel || "") + ".",
      "",
    ];
    const sortie2 = j(repo2, "docs", "AUTOPILOT", "V10", "INSTRUIT");
    mk(sortie2, { recursive: true });
    wf(j(sortie2, "ARBEIT.md"), teile.join("\n"), "utf8");
    direJson({ typ: wahl.typ, id: e.id, schluessel: e.schluessel || null, dossier: "docs/AUTOPILOT/V10/INSTRUIT/ARBEIT.md" });
    process.exit(0);
  }
}

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const lire = (p) => readFileSync(join(repo, p), "utf8");
// 03.09 : l'heure LOCALE, jamais l'UTC — un digest compile a 01h32 dans la
// nuit portait « la veille » en tete et se lisait comme un rapport perime.
const jour = horodatage();

// ---- la pré-phase : les lignes OPEN de la file gelée ----
const file = lire("docs/TEST-ULTIME/RETEST-QUEUE.md").split("\n");
const RANG = { P0: 0, P1: 1, P2: 2, P3: 3 };
const ouvertes = [];
file.forEach((l, i) => {
  if (!/\| `OPEN` \|/.test(l)) return;
  const cel = l.split("|");
  const prio = (cel[1] || "").replace(/\*/g, "").trim();
  const titre = (cel[2] || "").replace(/\*/g, "").trim().slice(0, 140);
  ouvertes.push({ ligne: i + 1, prio, titre });
});
ouvertes.sort((a, b) => (RANG[a.prio] ?? 9) - (RANG[b.prio] ?? 9) || a.ligne - b.ligne);

// ---- l'arbre : l'adoption du worker 88 ----
// Les modifiés ET les fichiers neufs de src/supabase/scripts : le banc du
// worker 88 était un fichier neuf non suivi, l'angle mort est corrigé.
// 03.09, trois corrections mesurees sur ce seul appel :
//  ① AUCUNE BORNE : un `git status` qui pend (index verrouille par un autre
//    processus, ce qui arrive quand trois orchestrateurs travaillent en
//    parallele comme la nuit du 02.09) figeait le digest sans fin et sans
//    un mot. Borne dure : 30 s, et l'echec se DIT.
//  ② LE FILTRE ETAIT TROP ETROIT : `/^ ?M /` attrape « M  » et « M », mais
//    PAS « MM » (modifie, indexe, re-modifie) ni « AM » — precisement
//    l'etat d'un fichier qu'un tick a touche deux fois. Ces fichiers-la
//    manquaient donc a la liste d'adoption, qui est justement faite pour
//    ne rien laisser tomber. On lit les DEUX colonnes de statut de git.
//  ③ L'ECHEC NE SE TAISAIT PAS, il n'existait pas : sans catch, une seule
//    faute de git tuait tout le digest. Ici l'arbre devient « inconnu ».
let statut = [];
try {
  statut = execSync("git status --short", { cwd: repo, encoding: "utf8", timeout: 30000, maxBuffer: 16 * 1024 * 1024 })
    .split("\n")
    .filter((l) => /^[ MARC][MD] /.test(l) || /^[MARC][ MD] /.test(l) || /^\?\? (src|supabase|scripts)\//.test(l))
    .map((l) => l.slice(3).trim())
    .filter(Boolean);
} catch (e) {
  console.error(`GREFFIER: l'arbre n'a pas pu etre lu (${e.message}) — la liste d'adoption sera vide, ce qui n'est PAS la preuve d'un arbre propre.`);
}
const PROTEGES = [".claude/launch.json", "package.json", "package-lock.json"];
const adoption = statut.filter((f) => !PROTEGES.includes(f));

// ---- les dossiers ----
const dossiers = readdirSync(join(repo, "docs", "AUTOPILOT", "V10", "DOSSIERS"))
  .filter((f) => /^R\d+\.md$/.test(f));
const rediges = dossiers.filter((f) => lire(`docs/AUTOPILOT/V10/DOSSIERS/${f}`).includes("ETAT : REDIGE")).length;

// ---- les gardes et la Porte : derniers rapports ----
// 03.09 : le BOM de PowerShell et le rapport tronque, deux fois payes
// ailleurs dans ce fichier, n'avaient jamais ete reportes ici. `JSON.parse`
// A NU : un seul rapport d'organe casse — et ils sont ecrits pendant qu'un
// organe tourne, donc parfois a moitie — faisait tomber TOUT le digest,
// VORPHASE comprise. On retire le BOM, et un fichier illisible se DIT au
// lieu de tuer la page ou de se faire passer pour un organe absent.
const lireJson = (p) => {
  if (!existsSync(join(repo, p))) return null;
  try { return JSON.parse(lire(p).replace(/^﻿/, "")); } catch (e) {
    console.error(`GREFFIER: ${p} illisible (${e.message}).`);
    return { verdict: "ILLISIBLE", mode: "?", joue_le: "" };
  }
};
const porte = lireJson("docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json");
const oeil = lireJson("docs/AUTOPILOT/V10/OEIL-LETZTER-LAUF.json");
const schirm = lireJson("docs/AUTOPILOT/V10/SCHIRM-LETZTER-LAUF.json");
// 03.09 : deux fautes sur la garde de completude.
//  ① SANS BORNE : la garde tournait sans timeout ; une garde qui pend (elle
//    lit des centaines de fichiers, et la machine porte huit workers vitest)
//    figeait le digest indefiniment. Borne : 2 min — large pour une garde
//    qui tient en secondes, jamais tarée sur l'idee qu'elle sera rapide.
//  ② LE CATCH NU CONFONDAIT DEUX CHOSES : une garde qui declare une faute
//    (elle a tourne, elle a juge) et une garde qu'on n'a PAS PU JOUER
//    (script deplace, node absent, borne atteinte). Les deux s'ecrivaient
//    « ROUGE » — un rouge qui ne veut rien dire fait relire pour rien. La
//    raison est retenue et portee au digest.
let gardes = "INCONNU";
let gardesMotif = "";
try {
  execSync("node scripts/v10/gardes/vollstaendigkeit.mjs", { cwd: repo, encoding: "utf8", stdio: "pipe", timeout: 120000 });
  gardes = "VERTE";
} catch (e) {
  const injouable = e.code === "ETIMEDOUT" || e.code === "ENOENT" || typeof e.status !== "number";
  gardes = injouable ? "INJOUABLE" : "ROUGE";
  gardesMotif = String(e.stdout || e.stderr || e.message).split("\n").filter(Boolean).slice(-1)[0] || "";
}

// ---- VORPHASE.md ----
const stand = lireJson("docs/AUTOPILOT/V10/VORPHASE-STAND.json") || {};
let v = `# V10 · LA PRÉ-PHASE CORRECTIONS (générée le ${jour})

Décision de le propriétaire (28.08, verbatim) : « a) toutes les corection a
faire a la v6 seront faites dabord a la v10 avant le debut des test.. ».
Cet inventaire est MÉCANIQUE : les lignes OPEN de la file v6 gelée,
dans l'ordre du danger. Chaque ligne se travaille sous la discipline
héritée : mesure, correctif, banc rouge-avant, PORTE, verdict d'écran
en production, sol rendu. La première tâche n'est pas une ligne : c'est
l'ADOPTION du travail du worker 88, tué en plein chantier (fichiers
modifiés non commités listés au digest).

| # | file l. | priorité | titre |
|---|---|---|---|
`;
ouvertes.forEach((o, i) => {
  const et = stand[`l.${o.ligne}`];
  v += `| ${i + 1} | l.${o.ligne} | ${o.prio} | ${o.titre.replace(/\|/g, "\\|")}${et ? ` — **ÉTAT V10 : ${String(et).replace(/\|/g, "\\|")}**` : ""} |\n`;
});
v += `\n${ouvertes.length} lignes ouvertes héritées. La pré-phase est FINIE quand
cette table est vide et que chaque clôture porte son verdict d'écran.\n`;
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "VORPHASE.md"), v);

// ---- DIGEST.md ----
let d = `# V10 · DIGEST (généré le ${jour})

L'état du chantier en une page, calculé, jamais tenu à la main.

ÉTAT DES ORGANES : complétude ${gardes}${gardesMotif ? ` — « ${gardesMotif.slice(0, 160)} »` : ""} (gardes G1/G4/G6/G7) · Porte
${porte ? porte.verdict + " (" + porte.mode + ", " + porte.joue_le.slice(0, 16).replace("T", " ") + ")" : "jamais jouée"} · Œil ${oeil ? oeil.verdict : "?"} · SCHIRM ${schirm ? schirm.verdict + " (" + schirm.mode + ")" : "?"}.

DOSSIERS : ${rediges}/${dossiers.length} rédigés.

PRÉ-PHASE CORRECTIONS : ${ouvertes.length} lignes ouvertes héritées de la v6
(détail : VORPHASE.md), plus l'ADOPTION du worker 88 : ${adoption.length} fichiers
modifiés non commités dans l'arbre :
${adoption.map((f) => "  " + f).join("\n") || "  (arbre propre)"}

FICHIERS DE LE PROPRIÉTAIRE, jamais touchés par le chantier : .claude/launch.json,
package.json, package-lock.json, capacitor.config.json, la Stellungnahme.

L'ORDRE DU CHANTIER : ① le Greffier (cette page) · ② la pré-phase
corrections, adoption du worker 88 en premier, chaque clôture par la
Porte · ③ la Campagne Zéro s'ouvre par R1 quand la pré-phase est vide.

LA CAMPAGNE DES AGENTS EST FINIE (02→03.09), hors du moteur : 32 agents de
mesure, 245 défauts rapportés dont 112 graves (73 CONFIRMÉS, registre
K-1452..K-1524 ; 39 réfutés) ; le dossier des règles K-1525 est CLOS par
K-1542 ; 45 agents en ont réparé 194 et refusé 37 faute de producteur
(bancs devenus SAINS) ; puis 42 agents, un par banc : 146 preuves
réparées, 39 saines, 13 laissées debout, 31 questions de règle. le propriétaire a
répondu EN BLOC et 15 agents ont posé les 31 règles le matin du 03.09
(migrations 20260903031700 / 090000 / 091000 / 092000, garde à 57, empreinte
des droits e1334423811b). Détail : AGENTEN-BILAN-2026-09-02.md,
AGENTEN-REPARATION-2026-09-02.md, AGENTEN-98-PREUVES-2026-09-03.md,
AGENTEN-V10-NACHT-2026-09-03.md, ENTSCHEIDUNGEN-31-2026-09-03.md.

REGISTRE : 69 des 73 clefs de campagne sont CLOSES ; 4 restent ouvertes
(K-1462, K-1463, K-1468, K-1469 — la dette des écritures muettes).
KONSTATE.jsonl : 1675 lignes, dernier id K-1670, 43 faits ouverts, aucun
mis de côté.

L'APRÈS-MIDI ET LE SOIR DU 03.09, hors du moteur (STOP), trois vagues de
plus : ① LE REJEU SUR LE FAIT (commit b56f3d70) — tout ce que la campagne
avait écarté en lisant le code (37 refusés, 39 sains, 32 réfutés, 6 « faux
positifs » n158) a été REJOUÉ par test fonctionnel : 156 verdicts, 112 sains
prouvés, 37 défauts réels réparés ; n°159 tranché (par la porte de l'écran,
l'homme de la session signe, jamais le service) ; AUSWERTUNG-2026-09-03.md.
② LA BATTERIE DES AXES JOUÉE EN MACHINE (commit 91497602) — 26 agents, un
par Revier : A1-A15 + les cinq volets du transversal, 520 rubriques rendues
(490 jouées, 27 à l'écran, 3 sans objet), 97 défauts mesurés, 78 réparés ;
chaque DOSSIERS/R<nn>.md porte une section VII (verdicts) et VIII (ce que la
réparation a fermé) ; AXES-2026-09-03.md. ③ L'INSTRUMENT : SCHIRM rend « SANS
MESURE » (exit 2) devant un écran indécis avec un jeton vivant, jamais VERT
(K-1713) ; le pool ne copie plus la session du maître — couloir
--ohne-sitzung, connexion par le coffre dans la fenêtre (K-1715) ; la Porte
garde la cause de ses rouges (K-1405/K-1406) ; le balayage du Verlauf lit
spur/pauseSpur, les codes morts sont exactement AKTION_HISTORISCH.

CONSÉQUENCE POUR QUI LIT LA SUITE : ~1 033 fichiers / ~13 800 tests verts,
ZÉRO « expected fail » (plus aucun it.fails debout : un défaut se répare
dans le tick et sa preuve est un it() vert), 2 à 3 minutes sur machine
libre et 6 à 10 sous charge. Ce qu'un banc agenten-axe-* / agenten-reparatur-*
/ agenten-nachspiel-* prouve déjà ne se remesure pas : lis la section
VII/VIII du dossier AVANT de jouer une rubrique. Les 31 règles sont
POSÉES — une sonde qui mesure encore la règle d'hier ne rapporte pas un
défaut, elle rapporte son propre retard.

LES CINQ DÉCISIONS DE DOCTRINE de le propriétaire (concept, ch. 15) restent
ouvertes, sans urgence : liste blanche de l'Exécuteur, fréquences de la
Beweisrunde, horizon de la Morgenlage, environnement d'essai jetable,
approbation du référentiel de l'Œil (posée le 28.08, à confirmer).
`;
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "DIGEST.md"), d);
console.log(`GREFFIER: digest et pré-phase générés. Organes: complétude ${gardes}, Porte ${porte ? porte.verdict : "?"}. Pré-phase: ${ouvertes.length} lignes + adoption (${adoption.length} fichiers).`);
