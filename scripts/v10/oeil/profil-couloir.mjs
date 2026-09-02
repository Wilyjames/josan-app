// ============================================================
//  V10 · LE COULOIR DE PROFIL (Wortlaut 187 — le parallelisme).
//
//  Un profil Chrome ne s'ouvre QUE par un navigateur a la fois : c'est
//  la seule ressource physiquement exclusive de la mesure. Six mesureurs
//  exigent donc six couloirs — mais ils exigent AUSSI la meme session,
//  sinon ils ne voient que l'ecran de connexion.
//
//  CE QU'ON COPIE, ET POURQUOI SI PEU : la session vit dans le Local
//  Storage (leveldb) et les cookies, pas dans les 300 Mo de cache, de
//  vignettes et d'historique du profil. Copier le profil entier six fois
//  couterait des minutes et deux gigaoctets pour rien. On copie donc le
//  strict porteur de session — quelques mega-octets, une seconde.
//
//  LE MAITRE RESTE LE MAITRE : c'est lui que Wilfrid connecte a la main
//  (fenetre-anmeldung) et que le coffre repare (sitzung-coffre). Les
//  couloirs en DERIVENT, toujours ; ils ne se connectent jamais eux-memes
//  et ne renvoient jamais rien vers le maitre. Un couloir perime se
//  refait en une seconde, il ne se repare pas.
//
//  Usage : node scripts/v10/oeil/profil-couloir.mjs <nom>   (ex. R7)
//  Sortie : le CHEMIN du couloir sur stdout, rien d'autre — la serie le
//           passe au worker par JOSAN_V10_PROFIL. Tout le reste (avis,
//           refus, motifs) part sur stderr : stdout est un chemin, pas un
//           journal.
//
//  K-0997 — CE CHEMIN EST ABSOLU, ET IL DOIT LE RESTER. Un appelant qui
//  reconstruit un chemin RELATIF a fabrique des profils la ou il se
//  trouvait : un dossier `R08/` et un `UserswilfrJosanV10profil/` sont nes
//  a la racine du depot. Le couloir se donne toujours tel qu'il sort d'ici,
//  sous ~/JosanV10/couloirs, jamais recompose ailleurs.
// ============================================================
import { cpSync, mkdirSync, existsSync, rmSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import process from "node:process";

const MAITRE = join(homedir(), "JosanV10", "profil");
const nom = (process.argv[2] || "").replace(/[^A-Za-z0-9_-]/g, "");
if (!nom) { console.error("profil-couloir : un nom de couloir est attendu (ex. R7)"); process.exit(2); }

const COULOIR = join(homedir(), "JosanV10", "couloirs", `profil-${nom}`);

// Ce qui PORTE la session, et rien d'autre. Chrome recree tout le reste.
const PORTEURS = [
  ["Default", "Local Storage"],
  ["Default", "Session Storage"],
  ["Default", "Network", "Cookies"],
  ["Default", "Network", "Cookies-journal"],
  ["Default", "Preferences"],
  ["Local State"],
];

if (!existsSync(MAITRE)) {
  console.error(`profil-couloir : le profil maitre n'existe pas (${MAITRE}) — joue d'abord fenetre-anmeldung.mjs`);
  process.exit(3);
}


// LE COULOIR ORPHELIN (29.08). Un couloir se refait a chaque LANCEMENT —
// mais celui dont le mesureur est mort n'est jamais relance, et il reste
// plein sur le disque pour toujours. Mesure : 185 Mo dormaient dans six
// couloirs, dont un couloir de correcteur ponctuel a 54 Mo. On balaye donc
// ici, au moment ou l'on en cree un : tout couloir que PLUS RIEN n'a touche
// depuis le plafond du mesureur (75 min) + une marge appartient a un worker
// mort. Un Chrome encore vivant tient ses fichiers : la suppression echoue
// alors partiellement, et c'est tres bien — on le DIT, on ne l'avale pas.
const ORPHELIN_MIN = 90;
function balayeOrphelins(sauf) {
  const base = join(homedir(), "JosanV10", "couloirs");
  if (!existsSync(base)) return;
  for (const d of readdirSync(base)) {
    const p = join(base, d);
    if (p === sauf) continue;
    let age;
    try { age = (Date.now() - statSync(p).mtimeMs) / 60000; }
    catch (e) { console.error(`profil-couloir : ${d} illisible (${e.code}) — laisse en place.`); continue; }
    if (age < ORPHELIN_MIN) continue;
    try { rmSync(p, { recursive: true, force: true }); console.error(`profil-couloir : couloir orphelin efface (${d}, ${Math.round(age)} min sans vie).`); }
    catch (e) { console.error(`profil-couloir : ${d} refuse de partir (${e.code}) — un Chrome y vit peut-etre encore.`); }
  }
}

balayeOrphelins(COULOIR);

// Le couloir se REFAIT a chaque appel : une session fraiche du maitre,
// jamais un etat qui a derive tout seul depuis hier.
// 03.09 : un Chrome encore vivant DANS ce couloir tient ses fichiers, et
// rmSync jette alors un EBUSY brut. Le motif se dit — un couloir qu'on n'a
// pas pu refaire porte peut-etre la session d'hier, et le mesureur qui
// tombera sur l'ecran de connexion doit pouvoir remonter jusqu'ici.
try { rmSync(COULOIR, { recursive: true, force: true }); }
catch (e) { console.error(`profil-couloir : ${COULOIR} n'a pas pu etre refait a neuf (${e.code}) — un Chrome y vit peut-etre encore ; l'ancien etat reste dessous.`); }
mkdirSync(join(COULOIR, "Default", "Network"), { recursive: true });

// 03.09 — UN COULOIR SANS SESSION N'EST PAS UNE ERREUR VISIBLE, ET C'EST LE
// PIEGE. Le catch d'ici avalait tout : quand « Local Storage » ou les
// cookies ne se copiaient pas (fichier verrouille par le Chrome du maitre,
// disque plein), le couloir sortait quand meme, le mesureur ouvrait
// l'ecran de connexion, et sa mesure rendait « l'app est cassee » sur une
// app qui allait tres bien. On copie toujours au mieux — mais ce qui a
// manque se DIT, et ce qui porte la session se dit plus fort.
const SESSION = new Set(["Local Storage", "Cookies"]);
const manques = [];
for (const parts of PORTEURS) {
  const de = join(MAITRE, ...parts);
  const quoi = parts[parts.length - 1];
  if (!existsSync(de)) {                   // absent chez le maitre : rien a porter
    if (SESSION.has(quoi)) manques.push(`${quoi} (absent chez le maitre)`);
    continue;
  }
  try { cpSync(de, join(COULOIR, ...parts), { recursive: true }); }
  catch (e) {
    // un fichier verrouille par un Chrome vivant : le couloir vaut quand
    // meme, mais on nomme ce qui n'a pas suivi.
    console.error(`profil-couloir : ${quoi} non copie (${e.code}).`);
    if (SESSION.has(quoi)) manques.push(`${quoi} (${e.code})`);
  }
}
if (manques.length) {
  console.error(`profil-couloir : ATTENTION — le couloir ${nom} part SANS son porteur de session : ${manques.join(", ")}. `
    + "Le mesureur ne verra que l'ecran de connexion ; ce n'est pas un defaut de l'app. "
    + "Refaire le maitre : fenetre-anmeldung.mjs, ou sitzung-coffre.mjs.");
}

console.log(COULOIR);
