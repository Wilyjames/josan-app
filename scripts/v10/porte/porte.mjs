// ============================================================
//  V10 · LA PORTE — plus rien n'entre en production sans preuve
//  (KONZEPT-V10.md, chapitre 6.1). Elle rejoue le patrimoine entier,
//  dans l'ordre, et s'arrête au premier rouge : un build qui casse une
//  preuve NE PART PAS. Le défaut du 12.08 (un build rouge parti en
//  production) devient physiquement impossible.
//
//  Les étapes, sérielles :
//   P1  eslint, propre ;
//   P2  la suite vitest COMPLÈTE (bancs de campagne + banc génératif) ;
//   P3  le build, code de sortie lu sans tube (la leçon du 12.08) ;
//   P4  l'Œil : la matrice contre le référentiel, lois L1..L4 ;
//   P5  SCHIRM en local : le ticket ;
//   P6  SEULEMENT avec --deploy : deploy-guard puis wrangler deploy ;
//   P7  après un déploiement : SCHIRM --produktion — sur les surfaces
//       qu'il JOUE réellement, et il dit lesquelles il saute (n373).
//
//  Sans --deploy, la Porte s'arrête après P5 : « VERTE, prêt à
//  déployer ». Elle n'invente aucun droit : elle exécute la discipline
//  que la campagne payait à la main.
//
//  Usage :
//    node scripts/v10/porte/porte.mjs             (contrôle, sans envoi)
//    node scripts/v10/porte/porte.mjs --deploy    (contrôle puis envoi)
// ============================================================
import { spawnSync } from "node:child_process";
import { writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const DEPLOY = process.argv.includes("--deploy");

const rapport = { joue_le: new Date().toISOString(), mode: DEPLOY ? "DEPLOY" : "CONTROLE", etapes: [], verdict: "VERTE" };

/** Une marche SAUTEE porte son motif au rapport et a l'ecran, comme un
 *  refus (regle du 09.08). Sauter en silence, ce serait retirer une
 *  garde et laisser le mot « VERTE » promettre ce qu'il ne mesure plus. */
function sautMitGrund(nom, motif) {
  console.log(`  ${nom} ... SAUTEE — ${motif}`);
  rapport.etapes.push({ nom, ok: true, uebersprungen: true, motif, duree_s: 0 });
  return true;
}

// ============================================================
//  LA COLLISION N'EST PAS UN DEFAUT (28.08, deux mesures).
//
//  Six workers modifient l'arbre pendant que la Porte le lit. Deux
//  rouges FANTOMES l'ont prouve le meme soir : vitest rouge sur un test
//  qu'un worker ECRIVAIT (vert deux minutes plus tard, sans qu'une
//  ligne bouge), puis eslint rouge en ENOENT sur un script JETABLE cree
//  puis supprime pendant le lint. Aucun des deux n'etait un defaut, et
//  chacun a bloque tout deploiement.
//
//  LA REGLE : une marche qui echoue sur une SIGNATURE DE COLLISION se
//  rejoue UNE fois. Un vrai defaut echoue deux fois — il ne guerit pas
//  parce qu'on regarde a nouveau. La reprise est ECRITE au rapport :
//  elle ne se cache pas, sinon elle deviendrait le moyen de faire
//  passer un rouge intermittent pour un vert.
// ============================================================
// 29.08 — « UNKNOWN: unknown error, open » est le VERROU DE FICHIER de
// Windows : un test ecrit docs/AUTOPILOT/V10/INSTRUIT/R01.md a l'instant ou
// un mesureur du pool ecrit le meme fichier. Mesure du jour : rouge en
// suite complete, VERT quand le test est rejoue seul. Le signe manquait a
// cette liste, donc la Porte n'aurait pas rejoue : elle aurait bloque un
// deploiement sain. Le motif reste etroit a dessein — un verrou nomme, pas
// un « UNKNOWN » general, qui ferait rejouer de vrais rouges.
const KOLLISION = /ENOENT|no such file or directory|EBUSY|EPERM.*open|UNKNOWN.*open|file changed as we read|cannot find module.*tmp/i;

// ============================================================
//  02.09 — LA REGLE CI-DESSUS NOMMAIT DEUX CAS ET N'EN TENAIT QU'UN.
//
//  `KOLLISION` est un motif de TEXTE : il attrape le second fantome du
//  28.08 (ENOENT sur un jetable efface pendant le lint), jamais le
//  premier — « vitest rouge sur un test qu'un worker ECRIVAIT ». Celui-la
//  ne rend pas d'erreur d'entree-sortie : il rend une assertion ratee,
//  un texte ordinaire. Et il ne FAUT PAS l'attraper par le texte, sous
//  peine de laisser passer de vrais defauts (le banc ㊻ le garde).
//
//  MESURE QUI L'A PAYE : Porte de 13:30:33Z ce jour, P2 vitest ROUGE,
//  aucune reprise, sur une assertion du banc n429 qui lit une chaine
//  presente et dans HEAD et dans l'arbre — donc non falsifiable par le
//  code, seulement par la lecture du fichier pendant qu'un worker
//  vivant le reecrivait (mtime 13:37:56Z, en pleine marche). Rejoue
//  seul a 13:41:34Z, sans qu'une ligne bouge : 11/11 VERT. Un
//  deploiement sain est reste bloque. C'est le fait K-0105, « la Porte
//  est ROUGE au rejeu de cadence », mis de cote cinq fois.
//
//  LA SECONDE SIGNATURE EST UN FAIT, PAS UNE RESSEMBLANCE : l'arbre
//  a-t-il bouge PENDANT la marche ? On l'empreinte avant, on le relit
//  apres (scripts/v10/porte/baumbewegung.mjs). Rien n'est desserre :
//  la reprise reste UNE, un vrai defaut echoue toujours deux fois, et
//  elle s'ECRIT au rapport en nommant les fichiers qui ont bouge.
// ============================================================
const { abdruck, gewandert } = await import("./baumbewegung.mjs");
const OHNE_GIT = "git n'a pas repondu : impossible de dire si l'arbre a bouge — on rejoue plutot que de bloquer";

function etape(nom, commande, args, options = {}) {
  const debut = Date.now();
  process.stdout.write(`  ${nom} ... `);
  const vorher = abdruck(repo);
  let r = spawnSync(commande, args, {
    cwd: repo, shell: true, encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024, ...options,
  });
  let reprise = null;
  const texte = (r.stdout || "") + (r.stderr || "");
  const bewegt = r.status === 0 ? [] : gewandert(repo, vorher);
  if (r.status !== 0 && (KOLLISION.test(texte) || bewegt === null || bewegt.length)) {
    const signe = (texte.match(KOLLISION) || [""])[0]
      || (bewegt === null ? OHNE_GIT : `l'arbre a bouge pendant la mesure (${bewegt.length} fichier(s))`);
    process.stdout.write(`(collision « ${signe} » — on rejoue une fois) `);
    r = spawnSync(commande, args, {
      cwd: repo, shell: true, encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024, ...options,
    });
    reprise = { motif: signe, verdict_apres: r.status === 0 ? "vert" : "ROUGE",
      ...(bewegt === null ? { attribution: "INCONNUE" }
        : bewegt.length ? { attribution: "SUR", gewandert: bewegt.slice(0, 12) } : {}) };
  }
  const duree = Math.round((Date.now() - debut) / 1000);
  const ok = r.status === 0;
  const queue = ((r.stdout || "") + (r.stderr || "")).split("\n").filter(Boolean).slice(-8).join("\n");
  rapport.etapes.push({ nom, ok, exit: r.status, duree_s: duree, queue: queue.slice(0, 2000), ...(reprise ? { reprise } : {}) });
  if (reprise) console.log(`     ↳ rejouee apres collision (« ${reprise.motif} ») — ${reprise.verdict_apres}`);
  console.log(ok ? `vert (${duree}s)` : `ROUGE (exit ${r.status}, ${duree}s)`);
  if (!ok) {
    rapport.verdict = "ROUGE";
    console.log("  --- dernières lignes ---");
    console.log(queue.split("\n").map((l) => "  | " + l).join("\n"));
  }
  return ok;
}

console.log(`PORTE V10 — ${rapport.mode} — ${rapport.joue_le}`);

// KONZEPT-MOTEUR (fige 27.08), couloir D : la Porte est la SEULE voie
// build/deploy — elle prend la fenetre de mesure (SCHLEUSE_MESS) pour
// toute sa course, et les couloirs A/B/C du moteur se suspendent
// pendant qu'un build change sous eux. Sans moteur en marche, le
// verrou est libre et ne coute rien. Un verrou orphelin se reprend en
// le disant (la regle du 24h/24 : un moteur mort ne condamne rien).
const { nimmWennFrei, gib } = await import("../moteur/schleuse.mjs");
// LE NOM DU DETENTEUR EST UNIQUE PAR PROCESSUS (29.08). Deux Portes
// peuvent vivre en meme temps — la seconde attend son tour, c'est
// correct. Mais toutes deux s'appelaient « porte » : `gib` verifie le
// NOM, pas le pid, si bien que la seconde, en sortant (abandon, erreur,
// fin d'attente), LIBERAIT LE VERROU DE LA PREMIERE. Le pool se
// remettait alors a ecrire pendant qu'une Porte mesurait encore — et
// les rouges fantomes revenaient par cette porte-la. Mesure : deux
// processus porte.mjs vivants a 02h08 (pid 24532 et 7964).
const MOI = `porte-${process.pid}`;
const mess = await nimmWennFrei("MESS", MOI);
if (!mess.genommen) {
  console.error("PORTE: la fenetre de mesure ne s'est pas liberee — abandon propre.");
  process.exit(3);
}
if (mess.verwaist) console.log(`  (verrou orphelin repris : ${mess.grund})`);
process.on("exit", () => { try { gib("MESS", MOI); } catch { /* rien */ } });

// ============================================================
//  n373 (27.08) — « VERDICT PRODUCTION » ETAIT UN MOT PLUS GRAND QUE
//  SA MESURE (la famille du n368 : un mot sans son sujet).
//
//  La Porte appelait SCHIRM sans --profil. Or une sonde `braucht:
//  "sitzung"` sans profil ne rougit pas : elle est SAUTEE, avec son
//  motif, et le rapport reste VERT. Au 27.08, quatre des huit sondes
//  sont des sondes d'ecran authentifie — Nachweis, Lohn-Monat,
//  Stundenloehne, Konditionen : TOUTE la paie. Ce correctif NOMME (la
//  marche dit ce qu'elle a joue et ce qu'elle a saute) — geste
//  toujours actif pour toute sonde qui resterait sautee.
//
//  Wortlaut 180 (Q20, branche b, 27.08 soir) — LE PROFIL EST BRANCHE.
//  Rendu possible par le Wortlaut 179 : la sonde qui portait n371 en
//  assertion rouge VOULUE porte desormais le SOLL correct (Urlaub non
//  paye hors Vollzeit EST la regle, Buero compris) et repasse au vert
//  d'elle-meme. Brancher --profil ne ferme donc plus la Porte sur rien.
// ============================================================
const PROFIL_V10 = join(homedir(), "JosanV10", "profil");

// ============================================================
//  K-0087 (29.08) — LA PORTE ATTESTAIT LE RAPPORT D'UN AUTRE.
//
//  `SCHIRM-LETZTER-LAUF.json` etait le fichier de TOUT LE MONDE : la
//  ronde du couloir A y ecrit toutes les 10 minutes, P5 et P7 y
//  ecrivaient aussi. Mesure du 29.08 07:09, dans PORTE-LETZTER-LAUF.json :
//    { marche: "P5", mode: "PRODUKTION", gespielt: 1 }
//    { marche: "P7", mode: "PRODUKTION", gespielt: 1 }
//  P5 lance `--serveur` : son mode ne PEUT PAS etre PRODUKTION, et un
//  lauf complet joue 35 sondes, pas une. Les deux lignes etaient la
//  copie d'un rapport etranger, celui d'un tick de mesure de 02:05.
//  La marche disait vrai sur son propre code de sortie, et faux sur ce
//  qu'elle avait mesure — le pire des deux mondes.
//
//  DEUX MOITIES DE GARDE. Chaque marche NOMME son fichier (P5 et P7
//  n'ecrivent plus au meme endroit, et plus au meme endroit que la
//  ronde) ; et chaque marche VERIFIE qu'elle relit bien le sien, par le
//  mode qu'elle a demande. Un rapport qu'on ne peut pas attribuer ne
//  s'atteste pas : il se DIT, avec son motif.
//
//  Le verdict de la marche, lui, reste le code de sortie de SCHIRM : ce
//  releve DECRIT ce qui a ete joue, il ne juge pas. Un releve qui ne
//  sait pas de qui il parle doit se taire en le disant, pas eteindre un
//  deploiement sain.
// ============================================================
const SCHIRM_P5 = "SCHIRM-PORTE-P5.json";
const SCHIRM_P7 = "SCHIRM-PORTE-P7.json";
const mitSchirmRapport = (nom) => ({ env: { ...process.env, JOSAN_V10_SCHIRM_RAPPORT: nom } });

function schirmBefund(marche, fichier, modeErwartet) {
  let r;
  try { r = JSON.parse(readFileSync(join(repo, "docs", "AUTOPILOT", "V10", fichier), "utf8")); }
  catch (e) {
    const motif = `rapport ${fichier} introuvable ou ILLISIBLE (${String(e.message).slice(0, 90)})`;
    console.log(`     ↳ ${marche} : cette marche a joue, mais je ne peux RIEN dire de ce qu'elle a mesure — ${motif}`);
    rapport.schirm_befund = [...(rapport.schirm_befund || []), { marche, attribution: "IMPOSSIBLE", motif }];
    return;
  }
  if (r.mode !== modeErwartet) {
    const motif = `le rapport ${fichier} porte le mode « ${r.mode} » alors que ${marche} a demande « ${modeErwartet} »`
      + ` — appel releve : « ${r.aufruf || "inconnu"} », joue le ${r.joue_le || "?"}. Ce rapport n'est PAS celui de cette marche.`;
    console.log(`     ↳ ${marche} : attribution REFUSEE — ${motif}`);
    rapport.schirm_befund = [...(rapport.schirm_befund || []), { marche, attribution: "REFUSEE", motif }];
    return;
  }
  const saut = (r.sondes || []).filter((s) => s.verdict === "UEBERSPRUNGEN");
  const joue = (r.sondes || []).length - saut.length;
  const compte = { marche, attribution: "SUR", rapport: fichier, mode: r.mode, joue_le: r.joue_le, gespielt: joue, uebersprungen: saut.map((s) => ({ sonde: s.nom, motif: s.motif })) };
  rapport.schirm_befund = [...(rapport.schirm_befund || []), compte];
  if (saut.length) {
    console.log(`     ↳ ${joue} sonde(s) jouee(s), ${saut.length} SAUTEE(S) — cette marche ne mesure PAS :`);
    // La sonde porte son nom sous `nom` (schirm.mjs) : `sonde` n'existe
    // que dans le releve remonte au rapport ci-dessus. Le premier jet
    // imprimait quatre « undefined » — un correctif sur les mots sans
    // sujet qui, lui-meme, ne nommait personne.
    for (const s of saut) console.log(`        · ${s.nom} — ${s.motif}`);
  } else {
    console.log(`     ↳ ${joue} sonde(s) jouee(s), aucune sautee.`);
  }
}

// ============================================================
//  CE QUI A CHANGÉ DEPUIS LE DERNIER LAUF VERT (28.08) — la Porte
//  cessait de refaire, au tarif du correcteur, ce que la ronde fait
//  déjà gratuitement en continu. Mesure : 8,8 min de Porte par tick,
//  dont 94 s d'eslint sur TOUT le dépôt et 141 s d'Œil, même quand le
//  tick n'avait touché qu'une migration SQL.
//
//  LE PÉRIMÈTRE EST ANCRÉ, jamais deviné : le SHA du dernier lauf VERT
//  est écrit au rapport, et l'on compare à lui — plus le non-committé.
//  Tout ce qui a bougé depuis la dernière fois que la Porte a dit vert
//  est donc couvert, y compris à travers plusieurs commits d'un tick.
//
//  ET LE REPLI EST TOUJOURS L'INTÉGRALE : pas d'ancre connue, un git
//  qui bronche, un doute quelconque → on relit TOUT. Une optimisation
//  qui échoue doit coûter du temps, jamais de la couverture.
// ============================================================
function seitLetztemGruen() {
  const anker = (() => {
    try {
      const alt = JSON.parse(readFileSync(join(repo, "docs", "AUTOPILOT", "V10", "PORTE-LETZTER-LAUF.json"), "utf8"));
      // 02.09 : l ancre ne depend PLUS du verdict du dernier lauf. Un lauf
      // rouge ne pose jamais d ancre (voir la fin du fichier) : il RECOPIE
      // la precedente, qui reste donc le dernier etat prouve VERT. La
      // condition `alt.verdict === "VERTE"` la jetait des le premier rouge,
      // et la Porte relisait TOUT (472 s d eslint mesurees ce jour) tant
      // qu un vert n etait pas revenu -- sous charge, jamais. Le perimetre
      // reste « tout ce qui a bouge depuis le dernier vert prouve ».
      return /^[0-9a-f]{7,40}$/.test(alt.commit_gruen || "") ? alt.commit_gruen : null;
    } catch { return null; }
  })();
  if (!anker) return { alles: true, grund: "aucune ancre verte connue — on relit tout" };
  const lauf = (args) => {
    const r = spawnSync("git", args, { cwd: repo, encoding: "utf8", shell: false });
    if (r.status !== 0) return null;
    return (r.stdout || "").split("\n").map((s) => s.trim()).filter(Boolean);
  };
  const commite = lauf(["diff", "--name-only", `${anker}..HEAD`]);
  const arbeit = lauf(["diff", "--name-only", "HEAD"]);
  const ungefolgt = lauf(["ls-files", "--others", "--exclude-standard"]);
  if (commite === null || arbeit === null || ungefolgt === null)
    return { alles: true, grund: "git n'a pas répondu — on relit tout" };
  return { alles: false, dateien: [...new Set([...commite, ...arbeit, ...ungefolgt])], anker };
}

const geaendert = seitLetztemGruen();
if (geaendert.alles) console.log(`  (périmètre : INTÉGRAL — ${geaendert.grund})`);
else console.log(`  (périmètre : ${geaendert.dateien.length} fichier(s) depuis ${geaendert.anker.slice(0, 8)})`);
rapport.perimeter = geaendert.alles ? { integral: true, grund: geaendert.grund } : { anker: geaendert.anker, dateien: geaendert.dateien.length };

// Le lint ne vaut que pour le code LIVRÉ (src, scripts) : les brouillons
// d'archive v6 sous docs/AUTOPILOT/local ne partent pas en production.
const lintbar = geaendert.alles ? null
  : geaendert.dateien.filter((f) => /^(src|scripts)\/.*\.(js|jsx|mjs|cjs)$/.test(f) && existsSync(join(repo, f)));

// L'Œil est une matrice VISUELLE. Si RIEN de src/ n'a bougé, le build
// est identique au pixel près et le rejouer ne peut rien apprendre.
// Le test est volontairement grossier — TOUT src/, pas seulement les
// .jsx : styles.js est un .js, et un fichier « logique » peut nourrir
// un rendu. On saute peu, mais on ne saute jamais à tort.
const uiBeruehrt = geaendert.alles || geaendert.dateien.some((f) => f.startsWith("src/"));

const suite = [
  () => {
    if (lintbar && lintbar.length === 0)
      return sautMitGrund("P1 eslint", "aucun fichier .js/.jsx de src ou scripts n'a change depuis le dernier lauf vert (la ronde garde la couverture complete)");
    const args = lintbar ? ["eslint", ...lintbar] : ["eslint", "src", "scripts"];
    return etape(lintbar ? `P1 eslint (${lintbar.length} fichier(s) touche(s))` : "P1 eslint (code livré, INTEGRAL)", "npx", args);
  },
  () => etape("P2 vitest (suite complète)", "npx", ["vitest", "run"]),
  () => etape("P3 build", "npm", ["run", "build"]),
  () => {
    if (!uiBeruehrt)
      return sautMitGrund("P4 l'Œil", "aucun fichier de src/ n'a change depuis le dernier lauf vert : le build est identique, la matrice visuelle ne peut rien apprendre");
    return etape("P4 l'Œil (matrice vs référentiel)", "node", ["scripts/v10/oeil/oeil.mjs", "--serveur"]);
  },
  () => { const ok = etape("P5 SCHIRM (ticket local)", "node", ["scripts/v10/schirm/schirm.mjs", "--serveur"], mitSchirmRapport(SCHIRM_P5)); schirmBefund("P5", SCHIRM_P5, "LOKAL"); return ok; },
];
let vert = true;
for (const s of suite) { if (!s()) { vert = false; break; } }

if (vert && DEPLOY) {
  vert = etape("P6a deploy-guard", "node", ["scripts/deploy-guard.mjs", "produktion"])
      && etape("P6b wrangler deploy", "npx", ["wrangler", "deploy"])
      && (() => { const ok = etape("P7 SCHIRM (production, ecrans authentifies compris — voir le detail)", "node", ["scripts/v10/schirm/schirm.mjs", "--produktion", "--profil", PROFIL_V10], mitSchirmRapport(SCHIRM_P7)); schirmBefund("P7", SCHIRM_P7, "PRODUKTION"); return ok; })();
  if (!vert) rapport.verdict = "ROUGE";
}

// L'ANCRE : un lauf VERT pose le commit qu'il a valide, et c'est LUI
// que la Porte suivante prendra pour mesurer ce qui a change. Un lauf
// ROUGE n'ancre RIEN — sinon on batirait le perimetre du prochain tick
// sur un etat qui n'a jamais ete prouve.
if (rapport.verdict === "VERTE") {
  const r = spawnSync("git", ["rev-parse", "HEAD"], { cwd: repo, encoding: "utf8", shell: false });
  if (r.status === 0) rapport.commit_gruen = (r.stdout || "").trim();
} else {
  // On RECOPIE l'ancre precedente : elle reste le dernier etat prouve,
  // et le prochain lauf mesurera donc depuis lui, pas depuis ce rouge.
  try {
    const alt = JSON.parse(readFileSync(join(repo, "docs", "AUTOPILOT", "V10", "PORTE-LETZTER-LAUF.json"), "utf8"));
    if (alt.commit_gruen) rapport.commit_gruen = alt.commit_gruen;
  } catch { /* pas d'ancre a reporter */ }
}

const sortie = join(repo, "docs", "AUTOPILOT", "V10");
mkdirSync(sortie, { recursive: true });
writeFileSync(join(sortie, "PORTE-LETZTER-LAUF.json"), JSON.stringify(rapport, null, 2));
console.log(`\nPORTE: ${rapport.verdict}${rapport.verdict === "VERTE" && !DEPLOY ? " — prêt à déployer (relancer avec --deploy)" : ""}`);
console.log("Rapport: docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json");
process.exitCode = rapport.verdict === "VERTE" ? 0 : 1;
