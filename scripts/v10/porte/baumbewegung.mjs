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
//
//  03.09, SIXIEME MAIN — LA NUIT QUI A LE PLUS FAIT BOUGER L'ARBRE, ET CE
//  QU'ELLE APPREND A CETTE GARDE. Le 02.09 au soir, HORS moteur : 32 agents
//  de mesure ont rapporte 245 defauts (73 graves confirmes, K-1452..K-1524 ;
//  le dossier des regles K-1525 est clos par K-1542), puis 45 agents de
//  reparation en ont repare la quasi-totalite
//  (docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md). Trois consequences ici,
//  et aucune ne desserre quoi que ce soit :
//
//  (03.09, SEPTIEME MAIN — LA CAMPAGNE EST FINIE, ET LE CHIFFRE FINAL EST
//  PLUS GROS QUE CELUI CI-DESSUS. Le compte arrete : 245 defauts mesures,
//  194 REPARES, 37 refuses — scenario sans producteur, leurs preuves sont
//  devenues des tests SAINS. Puis 42 agents, un par banc : 146 preuves
//  reparees, 39 saines, 13 laissees, 31 questions. Puis, ce matin, 15
//  agents d'IMPLEMENTATION posant les 31 regles tranchees en bloc par
//  le propriétaire — territoires DISJOINTS, 111 points, et quatre migrations. Ce
//  dernier geste est le PLUS DUR pour cette garde : quinze agents ecrivant
//  en meme temps sous src/ pendant qu'une Porte lit, c'est le cas (1) du
//  28.08 multiplie par quinze. Rien n'est desserre pour autant — la
//  reprise reste UNE, et un vrai defaut echoue toujours deux fois.)
//
//   · les bancs des agents s'ecrivent `src/**/__tests__/agenten-<territoire>
//     -*.test.js` — donc DANS `src/`, donc DANS le perimetre, et c'est
//     voulu : un agent qui retourne un `it.fails(...)` en `it(...)` pendant
//     que P2 court reecrit un fichier que P2 est en train de LIRE. C'est mot
//     pour mot le cas (1) du 28.08, celui qu'aucun motif de texte n'attrape.
//     Cette nuit-la est la premiere ou ce cas est devenu ordinaire.
//
//   · le VERDICT reste le code de sortie, jamais un comptage : la suite
//     compte des « expected fail » (les `it.fails` qui prouvent un defaut
//     encore ouvert — 469 le 02.09, 98 a 00:46Z, 7 le 03.09 au matin) et ce
//     ne sont PAS des rouges. Cette garde ne lit aucun
//     bilan, elle ne compare que des marques de fichiers — elle ne peut donc
//     pas s'y tromper, et il ne faut jamais lui donner ce role.
//
//   · les LISTES de travail des agents (docs/AUTOPILOT/V10/INSTRUIT/AGENTEN/
//     FIX-ARBEITSLISTE.json et -2.json) vivent sous `docs/` : hors perimetre,
//     comme tout ce que les marches ecrivent. La limite assumee ci-dessus
//     tient toujours, et n'a toujours pas ete payee par un fantome.
// ============================================================
import { spawnSync } from "node:child_process";
import { statSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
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
 *     `~/JosanV10/couloirs/profil-<Revier>` (les deux renvois ci-apres
 *     glissent a chaque main : verifies le 03.09 au matin, c'est
 *     scripts/v10/oeil/profil-couloir.mjs l.42, `const COULOIR =
 *     join(homedir(), "JosanV10", "couloirs", …)` — l.38 est le profil
 *     MAITRE, un autre chemin —, et le chemin absolu passe par
 *     JOSAN_V10_PROFIL en serie.ps1 l.406, la ligne qui compose `$psi` ;
 *     le renvoi disait l.393). Les 209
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
 *     CINQUIEME MAIN, 02.09 au soir : le meme accident (chemin relatif,
 *     K-0997) a fabrique deux couloirs a la RACINE du depot, `R08/` et
 *     `UserswilfrJosanV10profil/`, ignores depuis (.gitignore l.53-54).
 *     `zaehlt` les laissait deja dehors — a la racine, seul un FICHIER de
 *     configuration compte, jamais un dossier. C'est ecrit ici pour que
 *     le prochain couloir tombe ailleurs ne soit pas reinstruit : un
 *     profil Chrome se donne en chemin ABSOLU sous ~/JosanV10/couloirs/.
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
 *  vaut marque a part entiere — un fichier efface a bouge, lui aussi.
 *
 *  03.09, SIXIEME MAIN — LE CATCH AVALAIT LE MOTIF. Un fichier VERROUILLE
 *  (EBUSY, EPERM : Windows, et six workers qui ecrivent pendant une Porte)
 *  rendait EXACTEMENT la meme marque qu'un fichier EFFACE. Deux ignorances
 *  differentes lues comme un seul fait : « absent » d'un cote de l'empreinte
 *  et lisible de l'autre nomme un mouvement qui peut n'etre qu'un verrou, et
 *  la cause ne paraissait NULLE PART — la reprise ecrivait « src/X.jsx a
 *  bouge » sans jamais dire d'ou elle le tenait. On garde le repli (une
 *  MARQUE, jamais une exception qui tuerait l'empreinte entiere), mais on DIT
 *  laquelle : `ABWESENT` pour ENOENT seul, `UNLESBAR:<code>` sinon. Deux
 *  lectures verrouillees de suite restent egales entre elles — on n'invente
 *  pas un mouvement qu'on n'a pas vu. */
function marke(voll) {
  try { const s = statSync(voll); return `${s.mtimeMs}:${s.size}`; }
  catch (e) { return e && e.code && e.code !== "ENOENT" ? `UNLESBAR:${e.code}` : "ABWESENT"; }
}

// ------------------------------------------------------------
//  03.09, SIXIEME MAIN — LA GARDE N'AVAIT PAS DE BORNE, ALORS QUE LA MARCHE
//  QU'ELLE JUGE EN A UNE.
//
//  `porte.mjs` borne chaque marche (ZEITBUDGET_MIN = 20 min, tare sur la
//  suite telle qu'elle est le 03.09 au matin : 790 fichiers, ~10 975 tests
//  verts et 7 « expected fail », P2 de 6 a 10 min sous charge — 2 a 3
//  machine libre) et lui donne 64 Mo de tampon. Ses DEUX appels a git
//  n'avaient ni l'un ni
//  l'autre, et ils tournent HORS de ce budget — dans `etape`, avant le
//  `spawnSync` mesure et apres lui :
//
//   · SANS `timeout` : un `.git/index.lock` laisse par un git tue (la Porte
//     abat des processus par leur parent, `waisenFaellen`) fait attendre
//     `git status` sans fin. La Porte ne rend alors jamais la main, et la
//     borne de 30 min de la ronde est le seul filet — absent d'une Porte
//     lancee a la main ou par le routeur, ce que l'en-tete du budget de
//     porte.mjs dit deja mot pour mot.
//
//   · SANS `maxBuffer` : Node coupe a 1 Mo. `--untracked-files=all` liste
//     CHAQUE fichier non suivi, et l'accident K-0997 en a pose des centaines
//     a la racine (`R08/`, `UserswilfrJosanV10profil/` — 176 fichiers pour
//     UNE page chargee dans un couloir neuf). Tampon depasse = git abattu,
//     statut nul, empreinte `null` : la garde repond « je ne sais pas » a
//     tout, et CHAQUE rouge se rejoue en `attribution: INCONNUE`. Une garde
//     qui ne sait plus rien coute une Porte de plus a chaque echec — c'est
//     le « elle ne mesurerait plus rien » que l'en-tete interdit.
//
//  Le budget est genereux (2 min pour un `git status`) : il ne juge rien, il
//  empeche seulement l'attente infinie. Un depassement rend un statut non nul,
//  donc `null`, donc l'ignorance DITE — jamais devinee.
// ------------------------------------------------------------
const GIT_ZEIT_MS = 120000;
const GIT_PUFFER = 64 * 1024 * 1024;
const git = (repo, args) => spawnSync("git", args,
  { cwd: repo, encoding: "utf8", shell: false, timeout: GIT_ZEIT_MS, maxBuffer: GIT_PUFFER });

/** L'empreinte de l'arbre, ou `null` si git n'a pas repondu. On ne
 *  parcourt pas le disque : git connait deja tout ce qui n'est pas a sa
 *  place, et il exclut ce qui est ignore (dist/, node_modules/). */
export function abdruck(repo) {
  const r = git(repo, ["status", "--porcelain=v1", "-z", "--untracked-files=all"]);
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
  //
  // 03.09, SIXIEME MAIN — « INCONNUE » ETAIT UNE IGNORANCE DEVINEE. Quand
  // `rev-parse` echouait (verrou sur le depot apparu entre les deux appels,
  // branche encore sans commit), les deux empreintes portaient la MEME chaine
  // « INCONNUE » : elles se comparaient EGALES, et la garde affirmait que la
  // tete n'avait pas bouge alors qu'elle n'avait pas su la lire. C'est
  // exactement le defaut que la quatrieme main venait de payer, remis a
  // l'envers. La doctrine de ce fichier ne connait qu'un repli : ne pas savoir
  // se DIT (`null`), l'appelant rejoue et l'ECRIT (`attribution: INCONNUE` au
  // rapport de la Porte). On ne l'ecrit donc plus dans l'empreinte.
  const tete = git(repo, ["rev-parse", "HEAD"]);
  if (tete.status !== 0) return null;
  m.set("HEAD", (tete.stdout || "").trim());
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

// ============================================================
//  03.09 — CE FICHIER PORTE UNE FAMILLE, PAS UN SEUL GESTE.
//
//  Son nom dit « le mouvement de l'arbre », et c'etait son unique contenu
//  le 02.09. Mais la doctrine qu'il incarne est plus large que son nom :
//  une reprise ne s'autorise QUE sur un FAIT verifiable, jamais sur la
//  ressemblance d'un texte d'erreur. Le mouvement de l'arbre en est un.
//  Le REJEU des deux fantomes deposes le 02.09 en a etabli deux autres,
//  et ils vivent ici pour la meme raison — pour rester mesurables un par
//  un, hors d'une Porte qu'aucun banc ne peut importer (porte.mjs prend
//  la fenetre MESS des sa premiere ligne executee) :
//
//   · n436 (K-1405) — LE SOL DE P4 EST-IL A NOUS ? L'Œil sert son
//     `vite preview` sur 4173 et, si le port repond deja, il REUTILISE le
//     serveur d'autrui (oeil.mjs, « serveur deja a l'ecoute, il est
//     reutilise ») alors que chaque proprietaire tue le sien en `finally`.
//     Six mesureurs tournent : le serveur emprunte meurt sous la marche et
//     les `goto` suivants tombent. « Le port repondait-il AVANT que la
//     Porte commence ? » est un fait, pas une ressemblance.
//
//   · n437 (K-1406) — LE BANC ROUGE LANCE-T-IL UN PROCESSUS EXTERNE ?
//     n398 ne recopie pas la regle, il l'EXECUTE : un `powershell.exe`
//     NEUF par cas de test. Sous des centaines de fichiers en workers
//     paralleles et une ronde qui marche a cote, la creation de processus
//     se refuse, et le banc rougit une fois puis passe seul et en suite
//     calme. Ici encore, on ne demande pas a quoi l'erreur RESSEMBLE : on
//     lit la SOURCE du banc rouge et on constate qu'il lance un processus.
//
//  RIEN N'EST DESSERRE. La reprise reste UNE, un vrai defaut echoue
//  toujours deux fois, et chaque signature s'ECRIT au rapport avec son
//  motif. Un banc a processus qui rougit DEUX fois est un vrai rouge.
// ============================================================

/** L'extrait que la Porte garde d'une marche ROUGE. n436 : elle gardait
 *  `slice(-8)`, les HUIT DERNIERES lignes — or sur un echec node comme sur
 *  un echec vitest, le MESSAGE est en TETE et le bruit en QUEUE. Deux
 *  mesures du 02.09 l'ont paye : le P4 mort dans `page.goto` dont le
 *  rapport ne garde que la pile, et le P6b qui commence AU MILIEU d'une
 *  phrase de wrangler (« Common causes: ... fetch failed »).
 *
 *  On garde les DEUX bouts, et on dit ce qu'on jette : jamais un extrait
 *  plus court qu'avant, jamais une coupure muette. Quand la sortie tient
 *  dans le budget, elle passe ENTIERE. (03.09) */
export const KOPF_ZEILEN = 12;
export const SCHWANZ_ZEILEN = 12;
export function kopfUndSchwanz(ausgabe, kopf = KOPF_ZEILEN, schwanz = SCHWANZ_ZEILEN) {
  const zeilen = String(ausgabe || "").split("\n").filter(Boolean);
  if (zeilen.length <= kopf + schwanz) return zeilen.join("\n");
  const weg = zeilen.length - kopf - schwanz;
  return [...zeilen.slice(0, kopf),
    `  … ${weg} ligne(s) omise(s) au milieu (la Porte garde la TETE, qui nomme la cause, et la QUEUE — n436) …`,
    ...zeilen.slice(-schwanz)].join("\n");
}

/** Le sol de P4 repond-il DEJA ? Vrai = un serveur d'autrui tient le port,
 *  l'Œil le REUTILISERA, et son proprietaire peut le tuer sous la marche.
 *  Une erreur reseau (ECONNREFUSED) vaut « libre » : c'est la reponse
 *  normale d'un port que personne ne tient. On ne devine rien, on frappe.
 *  (03.09, n436) */
export async function bodenBesetzt(url, msFrist = 1500) {
  try { await fetch(url, { signal: AbortSignal.timeout(msFrist) }); return true; }
  catch { return false; }
}

// ============================================================
//  n436, REJEU DU 03.09 (13 h) — « PROPRE A LA PORTE » ETAIT UNE
//  DECLARATION, PAS UN FAIT.
//
//  Le geste pose ce matin prenait le sol ainsi : `bodenBesetzt` dit-il
//  libre ? alors on lance `vite preview --port 4173 --strictPort`, puis on
//  frappe jusqu'a ce que QUELQU'UN reponde, et on annonce « sol PROPRE a
//  la Porte ». Deux trous, rejoues a la commande et MESURES :
//
//   ① « LIBRE » ETAIT UNE REPONSE HTTP, PAS UN PORT LIBRE. Un socket qui
//      accepte la connexion et se TAIT (un serveur qui monte encore, un
//      vite d'autrui juste ne, un tunnel) fait jeter `fetch` : la Porte
//      lisait « libre ». Mesure du 03.09 : sur un `net.createServer` muet,
//      `bodenBesetzt` rend false en 1,5 s — et un bind sur le meme port
//      rend EADDRINUSE. Le port etait PRIS.
//
//   ② UN SERVEUR MORT-NE PASSAIT POUR LE NOTRE. `--strictPort` fait sortir
//      vite AUSSITOT quand le port est deja tenu. La boucle d'attente ne
//      regardait QUE le port : elle voyait repondre le serveur D'AUTRUI et
//      la Porte annoncait `eigen: true`, pid a l'appui. Le fantome du
//      02.09 revenait alors ENTIER — le proprietaire tue son serveur sous
//      P4 — et, pire que le 02.09, SANS signature de reprise, puisque la
//      Porte croyait tenir le sol.
//
//  LE REMEDE TIENT DANS LA MEME DOCTRINE QUE TOUT CE FICHIER : on ne
//  demande pas « a quoi cela ressemble », on etablit un FAIT.
//   · le port se choisit LIBRE en le PRENANT : un bind reussi est un fait,
//     EADDRINUSE en est un autre, et l'erreur inconnue se DIT (`null`) ;
//   · le sol n'est PROPRE que si NOTRE processus est encore VIVANT quand
//     le port repond. Mort = sol emprunte, avec le motif, donc reprise UNE
//     comme pour l'arbre qui bouge.
//
//  CE QUE CELA NE FERME PAS, et c'est dit pour ne pas le redecouvrir : le
//  bind de controle est relache avant que vite prenne le port. Un tiers
//  peut se glisser dans cet intervalle — mais ce cas-la tombe desormais
//  dans ② et se DIT, au lieu de se faire passer pour un sol propre.
// ============================================================

/** Le port est-il LIBRE ? On ne frappe pas, on PREND : un bind qui reussit
 *  est un fait, `EADDRINUSE`/`EACCES` en sont d'autres. Toute autre erreur
 *  rend `null` — ne pas savoir se DIT. (03.09, n436) */
export function portFrei(port, host = "127.0.0.1", msFrist = 3000) {
  return new Promise((res) => {
    const s = createServer();
    let fertig = false;
    const fin = (v) => { if (fertig) return; fertig = true; clearTimeout(uhr); try { s.close(); } catch { /* deja ferme */ } res(v); };
    const uhr = setTimeout(() => fin(null), msFrist);
    s.once("error", (e) => fin(e.code === "EADDRINUSE" || e.code === "EACCES" ? false : null));
    s.listen(port, host, () => { s.close(() => fin(true)); });
  });
}

/** Un enfant lance est-il ENCORE VIVANT ? `exitCode`/`signalCode` sont des
 *  faits que node pose sur l'objet des qu'il a recolte la sortie. */
export const lebtNoch = (proc) => !!proc && proc.exitCode === null && proc.signalCode === null && proc.killed !== true;

/** PRENDRE LE SOL DE P4. Rend `{ eigen: true, proc, pid }` seulement si le
 *  port a ete prouve libre, que NOTRE serveur a ete lance, qu'il est
 *  ENCORE VIVANT et que le sol repond. Sinon `{ eigen: false, grund }` — et
 *  un `grund` vaut signature de reprise chez l'appelant.
 *
 *  `starten` est injecte : c'est la seule maniere pour un banc de mesurer
 *  ce geste sans monter un vite. Tout le reste (le port, le bind, la
 *  reponse HTTP) est REEL dans le banc comme dans la Porte. (03.09, n436) */
const totGrund = (proc, port) => `le serveur de la Porte est MORT aussitot (sortie ${proc.exitCode ?? proc.signalCode}) — le port ${port} a ete pris entre le bind de controle et le lancement ; le sol est a autrui (n436 ②)`;

export async function solNehmen({ port, url, host = "127.0.0.1", starten,
  versuche = 40, takt = 250, frist = 500, besetzt = bodenBesetzt, frei = portFrei } = {}) {
  if (await besetzt(url)) {
    return { eigen: false, grund: `un serveur repondait deja sur ${url} AVANT P4 : l'Œil va le REUTILISER (oeil.mjs) et son proprietaire peut le tuer sous la marche` };
  }
  const libre = await frei(port, host);
  if (libre === false)
    return { eigen: false, grund: `le port ${port} est PRIS (bind refuse) alors que rien ne repond en HTTP sur ${url} — un serveur d'autrui y monte ou s'y tait ; la Porte ne peut pas prendre ce sol (n436 ①)` };
  if (libre === null)
    return { eigen: false, grund: `la Porte n'a PAS PU savoir si le port ${port} etait libre (bind sans reponse) — sol tenu pour emprunte, on ne devine pas` };
  let proc = null;
  try { proc = starten(); }
  catch (e) { return { eigen: false, grund: `le serveur de la Porte n'a pas pu etre lance (${String(e && e.message).slice(0, 90)}) — l'Œil montera le sien` }; }
  if (!proc) return { eigen: false, grund: "le serveur de la Porte n'a pas pu etre lance — l'Œil montera le sien" };
  for (let i = 0; i < versuche; i++) {
    // ② L'ORDRE COMPTE : on demande D'ABORD si NOTRE serveur vit. Repondre
    // n'est un titre de propriete que si le repondeur est le notre.
    if (!lebtNoch(proc)) return { eigen: false, proc, grund: totGrund(proc, port) };
    // Et VIVANT APRES la reponse, aussi : un enfant meurt en quelques
    // dizaines de millisecondes, une reponse HTTP en prend autant. Sans ce
    // second regard, un `vite` mort-ne pendant la frappe rendrait le
    // serveur d'autrui pour le notre — le defaut ② remis a l'endroit.
    if (await besetzt(url, frist)) {
      if (!lebtNoch(proc)) return { eigen: false, proc, grund: totGrund(proc, port) };
      return { eigen: true, proc, pid: proc.pid };
    }
    await new Promise((res) => setTimeout(res, takt));
  }
  return { eigen: false, proc, tot: true,
    grund: `le serveur de la Porte n'a pas repondu sur ${url} en ${Math.round((versuche * (takt + frist)) / 1000)} s — l'Œil montera le sien` };
}

/** Les bancs que vitest a declares ROUGES, tels que son rapporteur les
 *  ecrit. Deux formes dans la MEME sortie (relevee le 03.09 sur une sonde
 *  jetable, `npx vitest run` — le banc rejoue la mesure) :
 *    « ❯ scripts/v10/tmp/x.test.js (1 test | 1 failed) 9ms »
 *    « FAIL  scripts/v10/tmp/x.test.js > sonde jetable > echoue expres »
 *  La seconde suffirait ; on lit les deux, parce qu'un rapporteur qui
 *  change de forme ne doit pas rendre la Porte muette sur QUI a rougi.
 *  Les chemins sont rendus en barres avant, comme vitest les ecrit.
 *  (03.09, n437 : « le rouge dit lequel ») */
export function roteBancs(ausgabe) {
  const texte = String(ausgabe || "").replace(FARBEN, "");
  const trouves = new Set();
  for (const m of texte.matchAll(FAIL_ZEILE)) trouves.add(m[1].replace(/\\/g, "/"));
  for (const m of texte.matchAll(PFEIL_ZEILE)) trouves.add(m[1].replace(/\\/g, "/"));
  return [...trouves].sort();
}
const FARBEN = new RegExp(String.fromCharCode(27) + "\\[[0-9;]*m", "g");
const DATEI = "([\\w./\\\\@+-]+\\.(?:test|spec)\\.[jt]sx?)";
const FAIL_ZEILE = new RegExp("(?:^|\\s)FAIL\\s+" + DATEI, "gm");
const PFEIL_ZEILE = new RegExp("^\\s*(?:❯|>)\\s+" + DATEI + "\\s+\\([^)]*\\d+ failed[^)]*\\)", "gm");

/** Ce banc lance-t-il un PROCESSUS EXTERNE ? On LIT sa source — c'est un
 *  fait sur le fichier, pas une ressemblance sur un message. Rend `null`
 *  quand on ne PEUT PAS savoir (banc illisible, chemin hors du depot) :
 *  ne pas savoir se DIT, l'appelant l'ecrit au rapport. (03.09, n437) */
//  06.11.2026 (lot rouges-toleres, n436 rouge à 114/657) : la signature
//  lisait `db.exec(` (PGlite) et `re.exec(` (RegExp) comme un lancement de
//  processus — 93 des 114 bancs « à processus » n'en lançaient aucun. Un
//  APPEL DE MÉTHODE (précédé d'un point) n'est pas `exec` de child_process :
//  celui-là s'importe, et `child_process` reste dans la signature. Le seuil
//  du banc (0,17) n'a pas bougé ; c'est la lecture qui était trop large.
const PROZESS = /(?<![.\w$])(?:spawnSync|execSync|execFileSync|spawn|exec)\s*\(|child_process|powershell(?:\.exe)?\b|taskkill/i;
export function startetProzess(repo, datei) {
  // Un chemin qui sort du depot ne se lit pas : la sortie de vitest est du
  // TEXTE, et un texte n'a pas le droit de designer un fichier ailleurs.
  const rel = String(datei || "").replace(/\\/g, "/");
  if (!rel || rel.startsWith("/") || rel.includes("..") || /^[a-zA-Z]:/.test(rel)) return null;
  try { return PROZESS.test(readFileSync(join(repo, rel), "utf8")); }
  catch { return null; }
}
