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
//           passe au worker par JOSAN_V10_PROFIL.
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
rmSync(COULOIR, { recursive: true, force: true });
mkdirSync(join(COULOIR, "Default", "Network"), { recursive: true });

for (const parts of PORTEURS) {
  const de = join(MAITRE, ...parts);
  if (!existsSync(de)) continue;           // absent chez le maitre : rien a porter
  try { cpSync(de, join(COULOIR, ...parts), { recursive: true }); }
  catch { /* un fichier verrouille par un Chrome vivant : le couloir vaut quand meme */ }
}

console.log(COULOIR);
