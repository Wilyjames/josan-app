// ============================================================
//  V10 · LES REGISTRES DU GREFFIER (concept 6.2 et 11) — BIBLIOTHEQUE.
//
//  « Le Greffier gagne quatre registres : le registre des derives, le
//  journal de Voraussicht, le livre des jugements, et le referentiel de
//  l'Oeil. Tous suivent la discipline des registres de campagne :
//  append only quand il le faut, index qui fait foi, bancs d'unicite,
//  la lecon des collisions de numeros apprise deux fois. »
//
//  Le referentiel de l'Oeil existe deja (OEIL-MANIFEST.json, tenu par
//  l'instrument). Les trois autres vivent ici, en JSONL append only :
//  une ligne = une entree, jamais reecrite, jamais supprimee. L'id est
//  monotone par registre (D-0001, V-0001, U-0001) et la bibliotheque
//  REFUSE le doublon et le saut en arriere — c'est le banc d'unicite
//  incorpore a l'ecriture, pas un controle apres coup.
//
//  QUI ECRIT : les organes de la phase D (Confronteur, Vigile, Juge).
//  La bibliotheque ne juge rien : elle tient le registre.
// ============================================================

import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
// Le banc ecrit dans un bac a sable (JOSAN_V10_REGISTER_DIR) : les
// registres reels ne recoivent JAMAIS une entree d'essai.
const DOSSIER = process.env.JOSAN_V10_REGISTER_DIR
  || join(repo, "docs", "AUTOPILOT", "V10", "REGISTER");

export const REGISTER = {
  deriven: { datei: "DERIVEN.jsonl", praefix: "D" },      // famille (iv) : le livre ment sur le monde
  voraussicht: { datei: "VORAUSSICHT.jsonl", praefix: "V" }, // famille (v) : le futur casse une promesse
  urteile: { datei: "URTEILE.jsonl", praefix: "U" },      // famille (vi) : la regle rate sa prediction
  // Le moteur (KONZEPT-MOTEUR, fige 27.08) : les CONSTATS de la ronde —
  // ce que les couloirs A/B/C ont vu et que la serie doit juger. Meme
  // discipline : append only, schluessel dedouble, le Greffier seul ecrit.
  konstate: { datei: "KONSTATE.jsonl", praefix: "K" },
};

const chemin = (nom) => {
  const r = REGISTER[nom];
  if (!r) throw new Error(`Registre inconnu : ${nom} (connus : ${Object.keys(REGISTER).join(", ")})`);
  return join(DOSSIER, r.datei);
};

/** Lit toutes les entrees d'un registre, dans l'ordre d'ecriture. */
export function liesRegister(nom) {
  const p = chemin(nom);
  if (!existsSync(p)) return [];
  return readFileSync(p, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
}

/** Le prochain id monotone (D-0001, D-0002, ...). L'index qui fait foi
 *  est le FICHIER lui-meme : on relit avant de numeroter, jamais un
 *  compteur en memoire — la lecon des collisions, apprise deux fois. */
export function naechsteId(nom) {
  return idAus(liesRegister(nom), nom);
}

/** L'id suivant a partir d'une lecture DEJA faite (02.09 : sous verrou, on
 *  lit une fois et on numerote sur CETTE lecture, jamais sur une autre). */
export function idAus(alle, nom) {
  const { praefix } = REGISTER[nom] || {};
  if (!praefix) throw new Error(`Registre inconnu : ${nom}`);
  const max = (alle || []).reduce((m, e) => {
    const n = parseInt(String(e.id || "").split("-")[1], 10);
    return Number.isFinite(n) && n > m ? n : m;
  }, 0);
  return `${praefix}-${String(max + 1).padStart(4, "0")}`;
}

// ---- LE VERROU D'ECRITURE (02.09) ----
//  Cinq collisions d'id au registre des constats (K-1169, K-1257, K-1266,
//  K-1278, K-1299) : deux processus relisaient le meme fichier a 8 ms
//  d'ecart, calculaient le meme max+1, et s'ajoutaient l'un derriere
//  l'autre. « Relire avant de numeroter » ne suffit pas quand seize
//  ecrivains relisent en meme temps : lire, numeroter et ecrire doivent
//  tenir dans UN geste que personne d'autre ne traverse. Un dossier
//  <registre>.lock pose par mkdir (atomique sur NTFS comme ailleurs),
//  meme doctrine que l'ecluse : un verrou de plus de 60 s est orphelin et
//  se reprend ; passe 30 s d'attente, on refuse d'ecrire par-dessus
//  plutot que de mentir.
const SCHLOSS_MAX_MS = 30000;
const SCHLOSS_VERWAIST_MS = 60000;
function schlafe(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }

export function mitSchloss(nom, fn) {
  if (!REGISTER[nom]) throw new Error(`Registre inconnu : ${nom}`);
  mkdirSync(DOSSIER, { recursive: true });
  const schloss = chemin(nom) + ".lock";
  const start = Date.now();
  for (;;) {
    try { mkdirSync(schloss); break; }
    catch (e) {
      if (!e || e.code !== "EEXIST") throw e;
      let alter = 0;
      try { alter = Date.now() - statSync(schloss).mtimeMs; } catch { continue; }   // deja rendu entre-temps
      if (alter > SCHLOSS_VERWAIST_MS) { try { rmSync(schloss, { recursive: true, force: true }); } catch { /* concurrent */ } continue; }
      if (Date.now() - start > SCHLOSS_MAX_MS)
        throw new Error(`Le registre ${nom} est verrouille depuis ${Math.round(alter / 1000)} s (${schloss}) : on n'ecrit pas par-dessus.`);
      schlafe(20 + Math.floor(Math.random() * 30));
    }
  }
  try { return fn(); }
  finally { try { rmSync(schloss, { recursive: true, force: true }); } catch { /* deja rendu */ } }
}

/** Ajoute une entree. L'id est attribue ICI (jamais par l'appelant) ;
 *  le doublon de `schluessel` (la clef metier du fait, si fournie et
 *  encore OUVERTE) est refuse : une derive deja au registre ne se
 *  re-declare pas, elle se met a jour par une entree de CLOTURE qui la
 *  cite. Append only : on n'efface rien, on ecrit la suite. */
export function schreibeEintrag(nom, eintrag = {}) {
  if (!eintrag || typeof eintrag !== "object") throw new Error("Entree vide.");
  if (eintrag.id) throw new Error("L'id est attribue par le registre, jamais par l'appelant.");
  // 02.09 : lire, numeroter et ecrire sous UN verrou (voir mitSchloss).
  return mitSchloss(nom, () => {
  const alle = liesRegister(nom);
  if (eintrag.schluessel) {
    // La meme regle que `offeneEintraege` — une clef mise de cote n'est
    // PAS dans la file. Sans cette ligne, la garde disait « deja ouvert »
    // d'un fait mis de cote : le refus etait juste, le motif mentait.
    const offen = new Map();
    for (const e of alle) {
      if (e.schluessel) {
        if (AUS_DER_REIHE.has(e.art)) offen.delete(e.schluessel);
        else offen.set(e.schluessel, e.id);
      }
    }
    // Wortlaut 186 : l'etat d'une clef est OUVERT, MIS DE COTE, ou CLOS.
    // Chaque art n'a de sens que depuis certains etats — sans quoi un
    // fait mis de cote se ferait re-constater en boucle, ce que la mise
    // de cote existe precisement pour empecher.
    const beiseite = new Set(zurueckgestellteEintraege(nom).map((e) => e.schluessel));
    // `eingeordnet` ne DECLARE pas un fait : il reconnait qu'une entree
    // deja au registre etait un rapport, pas un defaut. Sans cette
    // ligne, la garde du doublon le refusait — et le tri restait
    // impossible sur tout ce qui etait deja depose.
    const neuerFakt = !["clot", "zurueckgestellt", "wiederaufnahme", "eingeordnet"].includes(eintrag.art);
    if (neuerFakt && offen.has(eintrag.schluessel))
      throw new Error(`Deja au registre, ouvert : ${eintrag.schluessel} (${offen.get(eintrag.schluessel)}). `
        + "Une entree de cloture (art:'clot') le citera ; jamais un doublon.");
    if (neuerFakt && beiseite.has(eintrag.schluessel))
      throw new Error(`Deja au registre, MIS DE COTE : ${eintrag.schluessel}. `
        + "Il ne se re-constate pas — une entree art:'wiederaufnahme' le remet dans la file quand sa cause a disparu.");
    if (eintrag.art === "clot" && !offen.has(eintrag.schluessel) && !beiseite.has(eintrag.schluessel))
      throw new Error(`Rien a clore : ${eintrag.schluessel} n'est ni ouvert ni mis de cote.`);
    if (eintrag.art === "zurueckgestellt") {
      if (!offen.has(eintrag.schluessel))
        throw new Error(`Rien a mettre de cote : ${eintrag.schluessel} n'est pas dans la file.`);
      if (!String(eintrag.grund || "").trim())
        throw new Error("Une mise de cote EXIGE son motif (champ `grund`) — un refus sans motif n'existe pas.");
      if (!String(eintrag.was_weiter || "").trim())
        throw new Error("Une mise de cote EXIGE de dire CE QUI LA LEVERAIT (champ `was_weiter`) — sinon elle est un oubli.");
    }
    if (eintrag.art === "wiederaufnahme" && !beiseite.has(eintrag.schluessel))
      throw new Error(`Rien a reprendre : ${eintrag.schluessel} n'est pas mis de cote.`);
    // UNE MESURE QUI N'A PAS EU LIEU N'EST PAS UN TEST VERT (29.08).
    //
    // Mesure du jour : ONZE rapports du registre avouent, dans leur propre
    // texte, avoir remplace l'ecran par une lecture de code faute de
    // memoire — « MESURE DE CODE A LA PLACE », « AUCUN Chrome lance ». Ils
    // etaient comptes parmi les tests qui passent. C'est exactement ce que
    // la doctrine interdit : un banc n'est pas un navigateur, et les pires
    // defauts vivent entre le calcul et l'ecran.
    //
    // Le fait reste VRAI et il doit vivre : la rubrique n'a pas ete jouee.
    // C'est donc un konstat, qui entre dans la file et sera rejoue quand la
    // machine ira mieux — pas un rapport, qui la ferait disparaitre.
    if (eintrag.art === "bericht" && MESSUNG_ERSETZT.test(String(eintrag.was || ""))) {
      const aveu = (String(eintrag.was).match(MESSUNG_ERSETZT) || [""])[0];
      throw new Error(
        `Ce rapport avoue lui-meme n'avoir PAS mesure a l'ecran (« ${aveu} »), et un rapport `
        + "affirme qu'un test PASSE. Une mesure remplacee par une lecture de code n'est pas un "
        + "test vert : c'est une rubrique qui reste a jouer. Depose-la en art:'konstat' avec ce "
        + "que tu as pu lire et ce qui manque — elle entrera dans la file et sera rejouee quand "
        + "la machine ira mieux. Rien de ton travail n'est perdu, il change seulement de nature.");
    }
  }
  mkdirSync(DOSSIER, { recursive: true });
  const komplett = { id: idAus(alle, nom), am: new Date().toISOString(), ...eintrag };
  appendFileSync(chemin(nom), JSON.stringify(komplett) + "\n", "utf8");
  return komplett;
  });
}

/** Les faits encore OUVERTS d'un registre (clefs jamais closes). */
// ============================================================
//  LA MISE DE COTE (Wortlaut 186, 28.08) — LE MOTEUR NE BLOQUE PLUS.
//
//  Decision de Wilfrid, verbatim : « le moteur ne doit plus bloquer. s
//  il ya un probleme il doit trancher de telle en sorte qe les test
//  puisses continuer de se faire ». Un fait qu'un tick n'a PAS pu
//  mener au bout ne reste plus en tete de file a se faire rejouer sans
//  fin : il est MIS DE COTE (art `zurueckgestellt`), AVEC SON MOTIF, et
//  la serie prend le travail suivant dans la seconde.
//
//  Mis de cote n'est pas clos : le fait reste vrai, il reste visible
//  (`zurueckgestellteEintraege`), il remonte a Wilfrid, et il REVIENT
//  dans la file des qu'une entree `wiederaufnahme` le reprend — quand
//  sa cause a disparu, ou quand Wilfrid a repondu. Le registre reste
//  append only : on n'efface pas, on ecrit la suite.
// ============================================================
// ============================================================
//  UN RAPPORT N'EST PAS UN CONSTAT (29.08) — LE TRI QUI SOULAGE.
//
//  Mesure qui l'a motive : 73 entrees dans la file du correcteur, dont
//  la plupart n'etaient PAS des defauts — « test-73-joue-et-vert »,
//  « a1-matrice-complete-vertes-a-lecran ». Des PREUVES deposees par
//  les mesureurs, precieuses, mais qui se faisaient passer pour du
//  travail : le correcteur ouvrait chaque entree pour decouvrir quatre
//  fois sur cinq qu'il n'y avait rien a corriger. Du temps de juge
//  depense a trier.
//
//  `bericht` : une preuve. Elle entre au registre, se relit, se cite —
//  et n'entre JAMAIS dans la file de travail.
//  `eingeordnet` : le classement APRES COUP d'un konstat qui etait en
//  realite un rapport. Le registre est append only : on ne reecrit pas
//  l'entree, on ecrit qu'elle a ete reconnue pour ce qu'elle est.
//  Ni l'un ni l'autre ne CLOT quoi que ce soit : rien n'est juge ici,
//  rien n'est efface, et un vrai defaut mal classe se re-constate.
// ============================================================
const AUS_DER_REIHE = new Set(["clot", "zurueckgestellt", "bericht", "eingeordnet"]);

/** L'AVEU D'UNE MESURE QUI N'A PAS EU LIEU. Volontairement etroit : il vise
 *  la SUBSTITUTION declaree (le code joue a la place de l'ecran, aucun
 *  navigateur ouvert), jamais le simple mot « saturation » — un rapport a le
 *  droit de raconter qu'un tick PRECEDENT a manque de memoire. */
const MESSUNG_ERSETZT = /mesure de code a la place|messung.*statt.*bildschirm|aucun chrome (n'a ete )?lanc|kein chrome gestartet|pas pu mesurer a l'?ecran/i;

export function offeneEintraege(nom) {
  const offen = new Map();
  for (const e of liesRegister(nom)) {
    if (!e.schluessel) continue;
    if (AUS_DER_REIHE.has(e.art)) offen.delete(e.schluessel);
    else offen.set(e.schluessel, e);
  }
  return [...offen.values()];
}

/** Les faits MIS DE COTE et pas encore repris : ni clos, ni dans la
 *  file. Le digest les montre, Wilfrid les voit, et rien ne les oublie. */
/** Les PREUVES du registre : ce que les mesureurs ont depose de VERT.
 *  Elles ne sont pas du travail, elles sont de la memoire — le digest
 *  les montre, le deja-vu les retrouve, le correcteur ne les ouvre pas. */
export function berichte(nom) {
  return liesRegister(nom).filter((e) => e.art === "bericht" || e.art === "eingeordnet");
}

export function zurueckgestellteEintraege(nom) {
  const beiseite = new Map();
  for (const e of liesRegister(nom)) {
    if (!e.schluessel) continue;
    if (e.art === "zurueckgestellt") beiseite.set(e.schluessel, e);
    else if (e.art === "clot" || e.art === "wiederaufnahme") beiseite.delete(e.schluessel);
  }
  return [...beiseite.values()];
}

/** Le banc d'unicite, rejouable a froid : ids uniques et monotones,
 *  aucune ligne illisible. Rend la liste des fautes (vide = sain). */
export function pruefeRegisterIntegritaet(nom) {
  const fautes = [];
  const p = chemin(nom);
  if (!existsSync(p)) return fautes;
  const vus = new Set();
  let dernier = 0;
  for (const [i, ligne] of readFileSync(p, "utf8").split("\n").filter(Boolean).entries()) {
    let e;
    try { e = JSON.parse(ligne); } catch { fautes.push(`ligne ${i + 1} illisible`); continue; }
    if (!e.id) { fautes.push(`ligne ${i + 1} sans id`); continue; }
    if (vus.has(e.id)) fautes.push(`id en collision : ${e.id}`);
    vus.add(e.id);
    const n = parseInt(String(e.id).split("-")[1], 10);
    if (!(n > dernier)) fautes.push(`id non monotone : ${e.id} apres ${dernier}`);
    dernier = Math.max(dernier, n || 0);
  }
  return fautes;
}
