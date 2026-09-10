// ============================================================
//  V10 · L'ECLUSE (couloir D) ET LA FENETRE DE MESURE — les verrous.
//
//  Deux verrous fichiers, deux durees (logik.mjs porte les verdicts
//  purs ; ici vivent les fichiers et l'attente) :
//   · D    : la voie unique du changement, detenue tout un tick (90 min) ;
//   · MESS : la fenetre build/deploy — les couloirs de mesure ne se
//     suspendent que pendant elle. Cet en-tete a longtemps dit
//     « quelques minutes » : c'etait vrai quand le plafond valait 15,
//     il vaut 45 depuis que logik.mjs couvre la course entiere (P2 20
//     min + build/deploy + P5/P7), parce que la fenetre se fermait sous
//     une Porte encore en train de mesurer.
//  Depuis le 29.08, un troisieme : CHROME, le navigateur unique (six
//  mesureurs tournent, un seul Chrome vit ; plafond court, logik.mjs).
//  Un verrou orphelin (verwaist) se REPREND en le disant : un moteur
//  qui meurt ne condamne pas la maison a l'arret, c'est la regle
//  meme du 24h/24.
//
//  Depuis le 02.09 (adaptation du soir) : LA POSE EST ATOMIQUE. Le
//  verdict (« libre ») et l'ecriture du fichier etaient deux gestes
//  separes ; six mesureurs qui sondent CHROME toutes les dix secondes,
//  ou deux Portes nees a cinq minutes d'ecart (n397, K-0128 : deux
//  Portes VIVANTES, chacune croyant tenir MESS seule), pouvaient lire
//  « libre » toutes deux et ecrire chacune son verrou par-dessus
//  l'autre. La pose passe desormais par le drapeau `wx` (le fichier
//  n'existe pas, ou l'ecriture echoue), et un orphelin se reprend par
//  un RENAME — un seul processus gagne le rename, l'autre voit ENOENT
//  et attend son tour. Meme doctrine que mitSchloss du registre (mkdir
//  atomique) : on ne demande pas « est-ce libre ? » puis « je prends »,
//  on prend, et le systeme de fichiers tranche.
//
//  NUIT DU 02 AU 03.09 — CE QUE LA CAMPAGNE A APPRIS A L'ECLUSE.
//  Hors du moteur, 32 agents de mesure (245 defauts, 73 graves,
//  registre K-1452..K-1524 ; dossier des regles K-1525 clos par K-1542)
//  puis 45 agents de reparation ont tourne la meme nuit. C'est la plus
//  forte concurrence que la maison ait jamais posee sur trois fichiers
//  de verrou, et elle a montre trois manques que la pose atomique ne
//  couvrait pas — corriges ici :
//   ① LE RENDU VOLAIT. `gib` ne verifiait que le NOM. La serie prend
//     toujours D sous le nom fixe « serie » (serie.ps1 :
//     schleuse-nimm @("D","serie","$PID")). Un tick qui depasse les 90
//     min devient orphelin, un second le REPREND sous le meme nom — et
//     le premier, en finissant, effacait le verrou tout frais du
//     second. Deux series dans le couloir D, sans une ligne de trace.
//     Desormais la pose delivre une MARQUE (le `seit` ecrit) et `gib`
//     ne rend que le verrou qu'il a lui-meme pose. Les appelants a deux
//     arguments ne changent pas : la marque est retenue en memoire du
//     processus (oeil, schirm, fahrer, porte vivent tout leur tick), et
//     le chemin CLI — un node pour nimm, un autre pour gib — retombe
//     sur le nom seul, comme avant.
//   ② L'ATTENTE POUVAIT NE JAMAIS FINIR. `maxWartenMs` non fini (un
//     `+undefined` d'appelant) donnait `bis = NaN`, et `Date.now() >
//     NaN` est faux pour toujours : boucle sans borne. Un `pollMs` a
//     zero martelait le disque. Les deux sont bornes.
//   ③ L'ATTENTE ABANDONNAIT AVANT LA DELIVRANCE. Le plafond d'attente
//     par defaut valait 30 min pour les trois ecluses, alors que D
//     n'avoue son orphelin qu'a 90 min : celui qui attendait renoncait
//     une heure avant que le verrou ne soit reprenable. Le defaut se
//     lit maintenant sur l'ecluse demandee (son plafond d'age + une
//     marge), jamais sur un nombre unique.
//
//  03.09 (adaptation du soir) — ④ LE RENDU POUVAIT LEVER. `nimm` avait
//   deja appris que la depouille d'un orphelin « ne doit JAMAIS faire
//   echouer la pose » ; le meme geste, pris par l'autre bout, ne l'avait
//   pas appris. Un rmSync refuse par Windows (antivirus, poignee encore
//   ouverte) partait du `finally` de mitSchleuse, ou une exception
//   REMPLACE le resultat du travail deja fait — et l'ecluse restait posee
//   jusqu'a son plafond : 45 min de famine sur MESS (SCHLEUSE_MESS_MAX_MIN),
//   90 sur D. Le rendu ecarte par RENAME, dit ce qu'il n'a pas pu faire,
//   et ne leve plus. Et la MARQUE traverse desormais le pont CLI
//   (`schleuse-gib <art> <wer> [marke]`, moteur-cli) : le chemin de la
//   serie — le seul qui compte en production — n'est plus juge au nom seul.
// ============================================================

import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, renameSync, statSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import process from "node:process";
import { schleuseVerdikt, SCHLEUSE_D_MAX_MIN, SCHLEUSE_MESS_MAX_MIN, SCHLEUSE_CHROME_MAX_MIN } from "./logik.mjs";

// USERPROFILE, jamais AppData : la virtualisation MSIX (27.08) — un
// verrou ecrit depuis l'app Claude n'atterrissait pas dans le monde
// que la serie reelle lit.
const MAISON = process.env.JOSAN_V10_SCHLEUSE_DIR
  || join(homedir(), "JosanV10", "schleuse");

const REGELN = {
  D: { datei: "D.lock", maxMin: SCHLEUSE_D_MAX_MIN },
  MESS: { datei: "MESS.lock", maxMin: SCHLEUSE_MESS_MAX_MIN },
  CHROME: { datei: "CHROME.lock", maxMin: SCHLEUSE_CHROME_MAX_MIN },
};

// 02.09 (soir) : un fichier de verrou ILLISIBLE n'est pas forcement corrompu —
// il peut etre en train de s'ecrire (writeFileSync ouvre, puis ecrit : un
// lecteur qui passe entre les deux voit un fichier vide). Pendant dix secondes
// apres sa derniere ecriture il vaut « tenu par ? » ; au-dela, il avoue
// (seit: "illisible") et le verdict le reprend, comme avant.
const ILLISIBLE_GNADE_MS = 10000;

// 03.09 : le poll ne descend jamais sous un quart de seconde — un appelant
// qui passe `pollMs: 0` (ou un nombre absent) transformait l'attente en
// boucle de lecture disque sur une machine deja a 7,2 Go.
const POLL_MIN_MS = 250;

// 03.09 : marge par-dessus le plafond d'age de l'ecluse demandee. Attendre
// EXACTEMENT le plafond, c'est renoncer a l'instant ou le verrou devient
// reprenable ; cinq minutes suffisent a le prendre au tour d'apres.
const WARTEN_MARGE_MS = 5 * 60000;

// 11.09.2026 — l'écluse PAR PROFIL de la campagne VT2609 : « CHROME-<profil> »
// dérive de CHROME (même plafond), avec son propre fichier de verrou. Cinq
// voies, cinq profils Chrome, cinq navigateurs en même temps (schirm.mjs,
// JOSAN_V10_KAMPAGNE=1). Toute autre écluse inconnue reste refusée.
const regel = (art) => REGELN[art] || (String(art).startsWith("CHROME-") ? { datei: `${art}.lock`, maxMin: REGELN.CHROME.maxMin } : null);
const chemin = (art) => {
  const r = regel(art);
  if (!r) throw new Error(`Ecluse inconnue : ${art}`);
  return join(MAISON, r.datei);
};

// 03.09 · LA MARQUE DE POSE, par ecluse, en memoire de CE processus.
//  Ce que `gib` doit prouver n'est pas « je m'appelle comme le verrou »
//  mais « c'est bien MA pose qui est encore la ». Le `seit` ecrit sert
//  de marque : il est unique par pose (horloge a la milliseconde) et
//  deja dans le fichier, donc rien de neuf a stocker sur le disque.
//  Vide dans le chemin CLI (nimm et gib sont deux node differents) —
//  la, `gib` retombe sur le nom seul, exactement comme avant.
const MEINE_MARKEN = new Map();

function liesLock(art) {
  const p = chemin(art);
  if (!existsSync(p)) return null;
  let roh;
  try { roh = JSON.parse(readFileSync(p, "utf8")); }
  catch {
    let mtime = NaN;
    try { mtime = statSync(p).mtimeMs; } catch { /* retire entre-temps : illisible, donc repris */ }
    if (Number.isFinite(mtime) && Date.now() - mtime < ILLISIBLE_GNADE_MS)
      return { wer: "?", seit: new Date(mtime).toISOString(), illisible: true };
    return { seit: "illisible" };
  }
  // 03.09 : un fichier qui contient « null », « 12 » ou « "x" » est du JSON
  // valide et n'est pas un verrou. Sans ce filtre, `inhalt.wer` sur un nombre
  // ne levait rien et le verdict jugeait un objet qui n'existait pas.
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return { seit: "illisible" };
  return roh;
}

/** LE PORTEUR VIT-IL ENCORE ? (n°433) `kill(pid, 0)` ne tue rien : il
 *  demande. ESRCH = plus personne. EPERM = quelqu'un, hors de portee,
 *  donc VIVANT. Toute autre reponse est un « je ne sais pas » — et un
 *  doute ne libere jamais un verrou (voir schleuseVerdikt). Windows
 *  reutilise les pid : un porteur mort dont le numero a ete redonne
 *  passe pour vivant — c'est le plafond d'age qui tranche alors. */
export function lebtProzess(pid) {
  if (!Number.isFinite(pid) || pid <= 0) return null;
  if (pid === process.pid) return true;
  try { process.kill(pid, 0); return true; }
  catch (e) {
    if (e && e.code === "ESRCH") return false;
    if (e && e.code === "EPERM") return true;
    return null;
  }
}

/** Le verdict, a l'instant : { frei, verwaist?, wer?, alterMin? }. */
export function pruefe(art, jetztMs = Date.now(), lebtPid = lebtProzess) {
  return schleuseVerdikt(liesLock(art), jetztMs, regel(art).maxMin, lebtPid);
}

/** Prendre l'ecluse. Rend true si prise (ou reprise d'un verrou
 *  orphelin, en le journalisant chez l'appelant via le retour).
 *  03.09 : le retour porte `marke` — le `seit` ecrit. Le rendre a `gib`
 *  prouve la propriete meme quand le nom est partage (« serie »). */
export function nimm(art, wer, pid = process.pid) {
  const v = pruefe(art);
  if (!v.frei) return { genommen: false, ...v };
  mkdirSync(MAISON, { recursive: true });
  const p = chemin(art);
  // 02.09 : le pid ecrit est celui du PORTEUR (la serie), pas du node
  // ephemere qui pose le verrou pour elle — sans quoi lebtProzess rendait
  // ESRCH des la pose et le verdict disait « orphelin » a tort.
  const traeger = Number.isFinite(+pid) && +pid > 0 ? +pid : process.pid;
  // 02.09 (soir) : un orphelin se reprend par un RENAME, atomique — un seul
  // gagnant. Celui qui perd voit ENOENT et NE touche PAS au verrou tout
  // frais du gagnant (avant : les deux effacaient-ecrivaient, les deux tenaient).
  if (v.verwaist && existsSync(p)) {
    const beiseite = `${p}.${process.pid}.verwaist`;
    try { renameSync(p, beiseite); }
    catch (e) {
      if (e && e.code === "ENOENT")
        return { genommen: false, frei: false, wer: "?", alterMin: 0, grund: "l'orphelin vient d'etre repris par un autre — on attend son tour" };
      throw e;
    }
    // 03.09 : la depouille de l'orphelin n'est plus un verrou — sa
    // suppression ne doit donc JAMAIS faire echouer la pose. Windows la
    // refuse parfois (antivirus, poignee encore ouverte) ; avant, cette
    // exception remontait et l'ecluse restait vide alors que le rename
    // l'avait deja liberee. Le motif est retenu et rendu, pas avale.
    try { rmSync(beiseite, { force: true }); }
    catch (e) { v.reste = `depouille non effacee (${(e && e.code) || e}) : ${beiseite}`; }
  }
  // 02.09 (soir) : `wx` — cree OU echoue, jamais par-dessus. EEXIST veut
  // dire qu'un autre a pose entre notre verdict et notre ecriture : c'est
  // lui qui tient. Toute autre erreur est une panne reelle et se voit.
  const marke = new Date().toISOString();
  try {
    writeFileSync(p, JSON.stringify({ wer, pid: traeger, seit: marke }), { encoding: "utf8", flag: "wx" });
  } catch (e) {
    if (!e || e.code !== "EEXIST") throw e;
    const jetzt = liesLock(art) || {};
    // 03.09 : l'age rendu se LIT sur le verrou qui gagne, il ne se declare
    // plus a zero — un refus qui ment sur l'age fait attendre a l'aveugle.
    const seit = Date.parse(jetzt.seit || "");
    const alterMin = Number.isFinite(seit) ? Math.round((Date.now() - seit) / 60000) : 0;
    return { genommen: false, frei: false, wer: jetzt.wer || "?", alterMin, grund: "pose perdue au coude-a-coude — un autre tient" };
  }
  MEINE_MARKEN.set(art, marke);
  return { genommen: true, verwaist: v.verwaist || false, grund: v.grund, marke, reste: v.reste };
}

/** Rendre l'ecluse. Seul celui qui la tient PAR SON NOM la rend — le
 *  vol de verrou est un defaut (banc ⑧). Un verrou illisible n'a pas de
 *  nom : personne ne le rend, le verdict le reprend.
 *
 *  03.09 · ET PAR SA MARQUE, quand on l'a. Le nom seul ne suffisait pas :
 *  la serie prend D sous « serie » a chaque tick, donc un tick devenu
 *  orphelin effacait, en finissant, le verrou d'un tick suivant qui
 *  portait le meme nom. `marke` est le `seit` rendu par `nimm` ; a
 *  defaut, celle que ce processus a retenue en posant. Quand il n'y en a
 *  aucune (nimm et gib dans deux node differents, chemin moteur-cli), le
 *  nom reste le seul juge — on ne casse pas ce qui marchait. */
export function gib(art, wer, marke = MEINE_MARKEN.get(art)) {
  const inhalt = liesLock(art);
  if (!inhalt) { MEINE_MARKEN.delete(art); return true; }
  if (inhalt.wer !== wer) return false;
  if (marke && inhalt.seit && inhalt.seit !== marke) return false;
  // 03.09 (adaptation du soir) · UN RENDU NE LEVE JAMAIS. Meme famille que
  //  la depouille de l'orphelin dans `nimm` (« sa suppression ne doit JAMAIS
  //  faire echouer la pose ») — prise par l'autre bout, et jamais traitee.
  //  Windows refuse parfois un rmSync (antivirus, poignee encore ouverte) :
  //  l'exception partait alors du `finally` de mitSchleuse, ou elle REMPLACE
  //  le resultat — ou l'exception — du travail deja fait, et l'ecluse restait
  //  posee jusqu'a son plafond : 45 min de famine sur MESS, 90 sur D, pour un
  //  fichier qu'on avait le droit d'effacer. On ecarte donc d'abord par un
  //  RENAME (l'ecluse est libre a l'instant meme, c'est cela qui compte), on
  //  efface la depouille si on peut, et on rend `false` plutot que de lever.
  try { rmSync(chemin(art), { force: true }); }
  catch (e) {
    const beiseite = `${chemin(art)}.${process.pid}.gegeben`;
    try {
      renameSync(chemin(art), beiseite);
      try { rmSync(beiseite, { force: true }); } catch { /* depouille : le plafond d'age n'en juge plus, elle n'est plus un verrou */ }
    } catch (e2) {
      if (!e2 || e2.code !== "ENOENT") {
        console.error(`schleuse: ${art} NON RENDUE (${(e && e.code) || e}) — le verrou reste au sol jusqu'a son plafond `
          + `(${regel(art).maxMin} min), ou il sera repris comme orphelin. Rien n'est leve : le travail garde son resultat.`);
        return false;
      }
    }
  }
  MEINE_MARKEN.delete(art);
  return true;
}

/** Le plafond d'attente par defaut d'une ecluse : son propre plafond
 *  d'age, plus la marge. 03.09 : attendre moins que ca, c'est renoncer
 *  avant que le verrou ne devienne reprenable (D avouait son orphelin a
 *  90 min quand l'attente abandonnait a 30). */
export function standardWartenMs(art) {
  const r = regel(art);
  return (r ? r.maxMin * 60000 : 30 * 60000) + WARTEN_MARGE_MS;
}

/** Attendre que l'ecluse soit libre, puis la prendre. Poll doux.
 *  02.09 (soir) : `pid` se passe comme a nimm — le porteur reel, quand
 *  celui qui attend n'est pas celui qui tiendra.
 *  03.09 : les deux bornes sont GARDEES. Un `maxWartenMs` non fini
 *  donnait `bis = NaN` et une comparaison toujours fausse — l'attente
 *  ne finissait jamais ; un `pollMs` a zero martelait le disque. */
export async function nimmWennFrei(art, wer, { pollMs = 5000, maxWartenMs, pid = process.pid } = {}) {
  const takt = Math.max(POLL_MIN_MS, Number.isFinite(+pollMs) ? +pollMs : 5000);
  const frist = Number.isFinite(+maxWartenMs) && +maxWartenMs >= 0 ? +maxWartenMs : standardWartenMs(art);
  const bis = Date.now() + frist;
  for (; ;) {
    const r = nimm(art, wer, pid);
    if (r.genommen) return r;
    if (Date.now() > bis) return { genommen: false, aufgegeben: true, ...r };
    await new Promise((res) => setTimeout(res, takt));
  }
}

/** Prendre, faire, RENDRE — le rendu dans un `finally`, toujours.
 *  03.09 : la nuit des 45 reparateurs a rappele la regle du sol de
 *  l'Oeil (on restaure dans un finally, jamais apres le dernier
 *  `await`) : les appelants rendent CHROME a une ligne precise, et une
 *  exception entre la prise et cette ligne laissait le jeton pose
 *  jusqu'au plafond — vingt-cinq minutes de famine pour cinq mesureurs.
 *  Ici la prise, le travail et le rendu tiennent ensemble, avec la
 *  MARQUE de la pose : on ne rend que le verrou qu'on a pose.
 *  Rend { genommen:false, ... } sans appeler `fn` si l'ecluse ne vient
 *  pas ; sinon { genommen:true, wert } — et `fn` peut lire la prise
 *  (verwaist, grund) pour la journaliser. */
export async function mitSchleuse(art, wer, fn, opts = {}) {
  const j = await nimmWennFrei(art, wer, opts);
  if (!j.genommen) return j;
  try {
    return { ...j, wert: await fn(j) };
  } finally {
    gib(art, wer, j.marke);
  }
}
