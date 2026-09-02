// ============================================================
//  V10 · L'ARBRE A-T-IL BOUGE PENDANT QUE JE MESURAIS ? (02.09)
//
//  La regle de collision du 28.08 (voir porte.mjs) demande a un TEXTE
//  d'erreur s'il ressemble a un accident de lecture : ENOENT, EBUSY,
//  verrou Windows. Elle attrape ainsi le second des deux rouges
//  fantomes de ce soir-la — le script jetable efface pendant le lint.
//  Elle ne peut pas attraper le premier : un banc qui lit un fichier
//  source pendant qu'un worker le reecrit ne rend pas une erreur
//  d'entree-sortie, il rend une ASSERTION RATEE, un texte comme un
//  autre. Aucun motif de texte ne distinguera jamais cette assertion-la
//  d'un vrai defaut, et il ne faut surtout pas essayer : ce serait
//  desserrer la garde.
//
//  La question a poser n'est pas « a quoi ressemble l'erreur ? » mais
//  « le sol a-t-il bouge sous la mesure ? ». C'est un FAIT, verifiable :
//  on empreinte l'arbre avant la marche, on le relit apres. Si un
//  fichier de code a ete ecrit, reecrit ou efface entre les deux, la
//  mesure ne portait pas sur un etat stable, et son rouge ne prouve
//  rien. On rejoue UNE fois — un vrai defaut echoue deux fois.
//
//  PERIMETRE : le CODE que les marches LISENT, `src/` et `scripts/`,
//  plus les fichiers de configuration a la racine. Deliberement pas
//  `docs/` : c'est la que les marches ECRIVENT (l'Œil et SCHIRM y
//  posent leur rapport pendant leur propre course, le greffier y ecrit
//  en continu), et une garde qui compte les sorties de la marche comme
//  un mouvement de l'arbre se declencherait a chaque rouge de P4 et P5
//  — elle ne mesurerait plus rien. LIMITE ASSUMEE, nommee ici pour ne
//  pas etre oubliee : un banc qui asserte sur un fichier de `docs/`
//  reecrit en cours de marche reste donc hors de cette garde. Aucun
//  fantome de cette famille n'a ete mesure a ce jour ; le jour ou il
//  le sera, c'est ici qu'il faudra revenir.
//  (02.09, seconde main : `scripts/` non plus n'est pas entier — le
//  navigateur des marches et les jetables en sortent. Le detail, et la
//  mesure qui l'a paye, sont sur `zaehlt` juste dessous.)
// ============================================================
import { spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import { join } from "node:path";

/** Le perimetre : ce que les marches LISENT, jamais ce qu'elles ECRIVENT.
 *
 *  02.09, SECONDE MAIN — LA MEME REGLE AVAIT UNE MOITIE OUBLIEE. L'en-tete
 *  ci-dessus ecarte `docs/` parce que les marches y posent leur rapport en
 *  courant. Mais deux marches ecrivent AILLEURS aussi, et sous `scripts/` :
 *
 *   · P4 (l'Oeil) et P5 (SCHIRM) pilotent un Chrome dont le profil est un
 *     COULOIR. Mesure du jour (sonde K-0997) : UNE page de
 *     josan-cockpit.de chargee dans un couloir neuf fait bouger 176
 *     fichiers — Cookies, Cache, Crashpad, journaux.
 *
 *     TROISIEME MAIN, 02.09, ET ELLE CORRIGE LES DEUX PREMIERES : le pool
 *     ne pose PAS ce couloir sous `scripts/`. Il le pose HORS de l'arbre,
 *     `~/JosanV10/couloirs/profil-<Revier>` (profil-couloir.mjs l.34,
 *     chemin absolu passe par JOSAN_V10_PROFIL, serie.ps1 l.335). Les 209
 *     fichiers mesures ici venaient de la SONDE elle-meme, qui avait donne
 *     a Chrome un chemin RELATIF : elle a fabrique le couloir qu'elle
 *     croyait observer, puis generalise depuis son propre accident.
 *
 *     L'exclusion RESTE, et le banc la garde — non parce que le pool ecrit
 *     la, mais parce qu'une sonde peut y retomber, et que ce jour-la elle
 *     ferait rejouer TOUT rouge de P4/P5 en le declarant non attribuable,
 *     la reprise NOMMANT des fichiers de cache Chrome comme cause. C'est
 *     mot pour mot le « elle ne mesurerait plus rien » que l'en-tete
 *     interdit pour docs/. Le depot l'ignore desormais (.gitignore l.49),
 *     ce qui coupe la meme racine plus haut : un couloir tombe ici ne
 *     salit plus l'arbre et n'atteint plus le lint integral de P1.
 *
 *   · les JETABLES : `scripts/v10/tmp` et les `_tmp-*` ou qu'ils vivent.
 *     eslint les ignore deja (eslint.config.js, n400) : aucune marche ne
 *     les LIT, donc leur mouvement ne peut rien rougir — et six workers en
 *     ecrivent sans arret pendant une Porte.
 *
 *  ON N'ECARTE QUE CELA, ET NOMMEMENT : tout `src/` et le reste de
 *  `scripts/` restent dans le perimetre, le banc le garde. Ce qui sort ici
 *  n'est pas « ce qui fait du bruit », c'est ce qu'aucune marche ne lit. */
export function zaehlt(pfad) {
  // Ce que la marche ecrit ELLE-MEME sous scripts/ : son navigateur et ses
  // jetables. Voir l'en-tete ci-dessus pour la mesure qui l'a paye.
  if (pfad.startsWith("scripts/v10/couloirs/")) return false;
  if (pfad.startsWith("scripts/v10/tmp/")) return false;
  if (/(^|\/)_tmp-/.test(pfad)) return false;
  if (pfad.startsWith("src/") || pfad.startsWith("scripts/")) return true;
  // A la racine, la configuration seule (eslint.config.js, vite.config.js,
  // package.json ...). Les captures `v10-*.jpeg` y tombent aussi : elles
  // sont des SORTIES de tick, leur extension les ecarte.
  return !pfad.includes("/") && /\.(js|mjs|cjs|json|ts)$/i.test(pfad);
}

/** La marque d'un fichier : ce qui change des qu'on l'ecrit. `ABWESENT`
 *  vaut marque a part entiere — un fichier efface a bouge, lui aussi. */
function marke(voll) {
  try { const s = statSync(voll); return `${s.mtimeMs}:${s.size}`; }
  catch { return "ABWESENT"; }
}

/** L'empreinte de l'arbre, ou `null` si git n'a pas repondu. On ne
 *  parcourt pas le disque : git connait deja tout ce qui n'est pas a sa
 *  place, et il exclut ce qui est ignore (dist/, node_modules/). */
export function abdruck(repo) {
  const r = spawnSync("git", ["status", "--porcelain=v1", "-z", "--untracked-files=all"],
    { cwd: repo, encoding: "utf8", shell: false });
  if (r.status !== 0) return null;
  const stuecke = (r.stdout || "").split("\0");
  const m = new Map();
  for (let i = 0; i < stuecke.length; i++) {
    const e = stuecke[i];
    if (!e) continue;
    const xy = e.slice(0, 2);
    const pfad = e.slice(3);
    // En `-z`, un renommage porte SON ANCIEN NOM dans l'element suivant :
    // il faut le sauter, sinon on le lirait comme un statut.
    if (xy[0] === "R" || xy[0] === "C") i++;
    if (!zaehlt(pfad)) continue;
    m.set(pfad, marke(join(repo, pfad)));
  }
  // 02.09, QUATRIEME MAIN — LA GARDE COMPARAIT DEUX INSTANTS, PAS UN
  // INTERVALLE. Mesure du soir meme : la Porte de cadence a rougi sur P2
  // pendant que j'ecrivais deux sondes et un banc, puis je les ai COMMITES
  // avant la fin de la marche. Au debut de P2 ces fichiers n'etaient pas
  // encore touches ; a la fin ils etaient commites, donc absents de
  // `git status` — les deux empreintes etaient IDENTIQUES et la garde n'a
  // rien vu. La Porte a donc declare ROUGE un arbre qui avait bel et bien
  // bouge sous elle (le banc rejoue seul passe, et la suite complete aussi).
  //
  // Un commit PENDANT la mesure est un mouvement, meme quand le travail
  // sort de `git status` en y entrant. On empreinte donc aussi la TETE :
  // elle ne peut pas revenir a sa valeur d'avant en cours de marche.
  const tete = spawnSync("git", ["rev-parse", "HEAD"], { cwd: repo, encoding: "utf8", shell: false });
  m.set("HEAD", tete.status === 0 ? (tete.stdout || "").trim() : "INCONNUE");
  return m;
}

/** Ce qui a bouge depuis l'empreinte `vorher`. Rend `null` quand on ne
 *  PEUT PAS savoir (git muet, ou pas d'empreinte de depart) : l'appelant
 *  doit alors le DIRE, pas le deviner. Le repli de la Porte vaut ici
 *  aussi — une garde qui echoue doit couter du temps, jamais de la
 *  couverture. */
export function gewandert(repo, vorher) {
  const nachher = abdruck(repo);
  if (!nachher || !vorher) return null;
  const namen = new Set([...vorher.keys(), ...nachher.keys()]);
  return [...namen].filter((n) => vorher.get(n) !== nachher.get(n)).sort();
}
