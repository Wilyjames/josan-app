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
//
//  ETAT MESURE LE 03.09.2026 AU MATIN, LA CAMPAGNE FINIE (l'en-tete se
//  met a jour, il ne s'efface pas ; l'etat d'avant reste lisible dans les
//  commentaires dates plus bas). Mesure du jour, pas un souvenir :
//  KONSTATE.jsonl = 1675 lignes, 2,89 Mo, dernier id K-1670, 43 faits
//  ENCORE OUVERTS, ZERO mis de cote, zero ligne illisible. Les trois
//  autres registres (DERIVEN, VORAUSSICHT, URTEILE) n'ont pas encore de
//  fichier : ils naissent a la premiere entree, et un registre absent se
//  lit comme vide, jamais comme une panne.
//  Repartition des `art` a cette heure : 366 bericht, 343 zurueckgestellt,
//  330 wiederaufnahme, 310 konstat, 261 clot, 36 eingeordnet,
//  5 berichtigung, 1 vollzug, 23 sans art (entrees d'avant la regle).
//
//  LA CAMPAGNE DES AGENTS EST CLOSE, ET LE REGISTRE LE DIT. 245 defauts
//  mesures le 02.09 par 32 agents (112 juges graves, 73 CONFIRMES par un
//  refutateur — K-1452..K-1524, une clef par fait), le dossier des 59
//  regles K-1525 clos par K-1542, 194 defauts repares par 45 agents et 37
//  refuses faute de producteur (leurs bancs sont devenus SAINS), puis 42
//  agents un par banc : 146 preuves reparees, 39 devenues saines, 13
//  laissees debout, 31 questions de regle — toutes tranchees et posees ce
//  matin. DES 73 CLEFS DE CAMPAGNE, 69 SONT FERMEES ; il en reste QUATRE,
//  toutes de la dette des ecritures muettes : K-1462 et K-1463 (R08 :
//  ouvrir/fermer un mois de paie, et la note de faute, n'atteignent pas le
//  Verlauf), K-1468 et K-1469 (R04 : la correction manuelle d'un compteur
//  d'Urlaub sans humain ni trace, et « Tage zurueckgebucht » promis avant
//  de savoir). Une clef de campagne se ferme par RELECTURE DU BANC — le
//  `it.fails` retourne en `it()` — jamais sur declaration.
//
//  CE QUE LA CAMPAGNE PROUVE A LA BIBLIOTHEQUE : le verrou du 02.09 a tenu
//  seize ecrivains, et la preuve d'un defaut ne passe plus par le registre
//  seul — un defaut d'agent se prouve par un `it.fails(...)` dans
//  src/**/__tests__/agenten-<territoire>-*.test.js (le test PASSE tant que
//  le defaut vit, et se RETOURNE en `it(...)` a la reparation). Ces bancs
//  sont 118 au disque ce matin et il n'y reste que 7 `it.fails` — le
//  registre n'en sait rien et n'a pas a en savoir : il tient le fait, le
//  banc tient la preuve. Un `bericht` qui cite son test agenten reste un
//  bericht.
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
  return readFileSync(p, "utf8").split("\n").filter(Boolean).map((l, i) => {
    try { return JSON.parse(l); }
    catch (e) {
      // 03.09 : une ligne abimee remontait en « Unexpected token » NU —
      // l'appelant (ausgang, moteur-cli, digest) ne savait ni quel registre
      // ni quelle ligne, et l'erreur tombait au milieu d'une ingestion. On
      // ne l'avale pas — une entree perdue en silence serait pire que
      // l'arret — on la NOMME, avec le numero de ligne qui la trouve.
      throw new Error(`Registre ${nom} : ligne ${i + 1} illisible dans ${p} (${e.message}). `
        + "Le banc `pruefeRegisterIntegritaet` la localise a froid ; le registre est append only : "
        + "on repare la ligne, on n'efface pas le fichier.");
    }
  });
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
  // 03.09 (nuit des agents) — DEUX DEFAUTS D'INSTRUMENT SUR CETTE BOUCLE.
  //  (a) `catch { continue; }` autour du statSync avalait TOUTE panne de
  //      lecture du verrou (droits refuses, disque, poignee tenue par un
  //      antivirus sur NTFS), pas seulement le verrou rendu entre-temps —
  //      et repartait au mkdir SANS regarder l'heure ni dormir : une
  //      boucle sans borne, a fond de processeur, sur un verrou qu'on ne
  //      pouvait plus lire. Un tick de 12 minutes s'y perdait entier.
  //  (b) la reprise d'un verrou orphelin repartait elle aussi par
  //      `continue`, hors du controle de duree.
  // Desormais : seul ENOENT (le verrou rendu entre le mkdir et le stat) se
  // retente en silence, toute autre panne remonte ; l'echeance se lit a
  // CHAQUE tour d'attente ; et la reprise d'orphelin garde son retour
  // immediat mais BORNE (cinq reprises d'affilee = quelque chose d'autre
  // ne va pas, on le dit au lieu de tourner).
  let uebernahmen = 0;
  for (;;) {
    try { mkdirSync(schloss); break; }
    catch (e) {
      if (!e || e.code !== "EEXIST") throw e;
      let alter = null;
      try { alter = Date.now() - statSync(schloss).mtimeMs; }
      catch (eStat) { if (!eStat || eStat.code !== "ENOENT") throw eStat; }   // ENOENT : deja rendu entre-temps
      if (alter !== null && alter > SCHLOSS_VERWAIST_MS) {
        try { rmSync(schloss, { recursive: true, force: true }); } catch { /* repris par un autre */ }
        if (++uebernahmen <= 5) continue;
        throw new Error(`Le registre ${nom} : cinq verrous orphelins repris d'affilee (${schloss}) — `
          + "un ecrivain meurt en boucle sous le verrou ; on n'ecrit pas par-dessus.");
      }
      const attente = Date.now() - start;
      if (attente > SCHLOSS_MAX_MS)
        throw new Error(`Le registre ${nom} est verrouille depuis ${Math.round((alter === null ? attente : alter) / 1000)} s `
          + `(${schloss}) : on n'ecrit pas par-dessus.`);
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
  // 03.09 — LA REOUVERTURE D'UNE CLEF CLOSE NE SE FAIT PLUS EN SILENCE.
  //  La campagne a ferme 69 clefs sur 73, chacune par la relecture de son
  //  banc. Une clef close PEUT renaitre — c'est la loi depuis toujours (un
  //  fait peut se reproduire, banc ⑵) et rien ici ne l'interdit. Mais elle
  //  renaissait sans une trace : l'entree neuve ne portait aucun lien vers
  //  la cloture qu'elle annulait, et rien ne le disait a l'ecran. Un tick
  //  qui re-declare un fait deja prouve mort — parce qu'il a mesure
  //  l'ANCIENNE regle, ou lu un banc perime — rouvrait donc une clef de
  //  campagne sans que personne ne l'apprenne. Desormais l'entree porte
  //  `nach_clot` (l'id et la date de la cloture qu'elle rouvre) et la
  //  reouverture CRIE sur stderr. Le registre n'interdit rien : il refuse
  //  seulement d'oublier.
  let wiedereroeffnung = null;
  if (eintrag.schluessel) {
    // La meme regle que `offeneEintraege` — une clef mise de cote n'est
    // PAS dans la file. Sans cette ligne, la garde disait « deja ouvert »
    // d'un fait mis de cote : le refus etait juste, le motif mentait.
    // 03.09 : cette regle etait ECRITE DEUX FOIS (ici et dans
    // `offeneEintraege`) — deux copies a maintenir pour une seule loi. Elle
    // vit maintenant dans `offenAus`, et la garde la calcule sur `alle`,
    // l'UNIQUE lecture faite sous le verrou.
    const offen = offenAus(alle);
    // Wortlaut 186 : l'etat d'une clef est OUVERT, MIS DE COTE, ou CLOS.
    // Chaque art n'a de sens que depuis certains etats — sans quoi un
    // fait mis de cote se ferait re-constater en boucle, ce que la mise
    // de cote existe precisement pour empecher.
    // 03.09 : ici, `zurueckgestellteEintraege(nom)` RELISAIT le fichier —
    // une SECONDE lecture sous le verrou, alors que la doctrine du verrou
    // (« lire, numeroter et ecrire dans UN geste ») dit qu'on lit une fois
    // et qu'on juge sur CETTE lecture. Sur KONSTATE.jsonl (1581 lignes au
    // 03.09) c'etait le fichier entier relu et re-parse a chaque ecriture,
    // verrou tenu — le temps de verrou double pour rien.
    const beiseite = zurueckgestelltAus(alle);
    // `eingeordnet` ne DECLARE pas un fait : il reconnait qu'une entree
    // deja au registre etait un rapport, pas un defaut. Sans cette
    // ligne, la garde du doublon le refusait — et le tri restait
    // impossible sur tout ce qui etait deja depose.
    const neuerFakt = !["clot", "zurueckgestellt", "wiederaufnahme", "eingeordnet"].includes(eintrag.art);
    if (neuerFakt && offen.has(eintrag.schluessel))
      throw new Error(`Deja au registre, ouvert : ${eintrag.schluessel} (${offen.get(eintrag.schluessel).id}). `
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
    if (neuerFakt) {
      const clos = geschlossenAus(alle).get(eintrag.schluessel);
      if (clos) {
        wiedereroeffnung = { id: clos.id, am: clos.am || clos.gemeldet_am || "" };
        console.error(`GREFFIER: ${eintrag.schluessel} ROUVERT — cette clef avait ete close par `
          + `${clos.id}${wiedereroeffnung.am ? " le " + String(wiedereroeffnung.am).slice(0, 16).replace("T", " ") : ""}. `
          + "Verifie que tu as mesure la regle D'AUJOURD'HUI et non celle d'avant sa cloture ; "
          + "si le fait est bien de retour, l'entree le dira par son champ `nach_clot`.");
      }
    }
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
  // (le dossier est deja pose par `mitSchloss`, avant le verrou)
  //
  // 03.09 — L'HORLOGE DU REGISTRE NE S'ECRASE PLUS PAR L'APPELANT.
  // `{ ...eintrag }` s'etalait APRES `am` : un appelant qui portait son
  // propre `am` (ausgang verse des boites de couloir ecrites plus tot)
  // remplacait l'heure du registre par la sienne. Mesure sur
  // KONSTATE.jsonl le 03.09 : 25 lignes portent un `am` ANTERIEUR a la
  // ligne precedente — un registre append only dont les dates reculent.
  // Ce n'est pas cosmetique : moteur-cli lit `e.am` d'une mise de cote
  // pour juger sa MATURITE de reprise (reifeZurWiederaufnahme) ; une
  // date d'origine trop vieille rend un fait « mur » a l'instant meme ou
  // il est mis de cote, et le renvoie dans la file au tour suivant.
  // Le registre date ce qu'il ecrit, quand il l'ecrit ; la date de
  // l'appelant n'est pas perdue, elle devient `gemeldet_am` (constate le).
  const { am: gemeldet, ...rest } = eintrag;
  // Meme doctrine que pour `am` : le lien de reouverture est CALCULE par le
  // registre sur ce qu'il lit, jamais recu de l'appelant — sinon un tick
  // pourrait affirmer rouvrir une cloture qui n'existe pas, ou taire celle
  // qu'il rouvre vraiment.
  delete rest.nach_clot;
  const komplett = {
    id: idAus(alle, nom),
    am: new Date().toISOString(),
    ...(gemeldet ? { gemeldet_am: gemeldet } : {}),
    ...(wiedereroeffnung ? { nach_clot: wiedereroeffnung } : {}),
    ...rest,
  };
  appendFileSync(chemin(nom), JSON.stringify(komplett) + "\n", "utf8");
  return komplett;
  });
}

/** Les faits encore OUVERTS d'un registre (clefs jamais closes). */
// ============================================================
//  LA MISE DE COTE (Wortlaut 186, 28.08) — LE MOTEUR NE BLOQUE PLUS.
//
//  Decision de le propriétaire, verbatim : « le moteur ne doit plus bloquer. s
//  il ya un probleme il doit trancher de telle en sorte qe les test
//  puisses continuer de se faire ». Un fait qu'un tick n'a PAS pu
//  mener au bout ne reste plus en tete de file a se faire rejouer sans
//  fin : il est MIS DE COTE (art `zurueckgestellt`), AVEC SON MOTIF, et
//  la serie prend le travail suivant dans la seconde.
//
//  Mis de cote n'est pas clos : le fait reste vrai, il reste visible
//  (`zurueckgestellteEintraege`), il remonte a le propriétaire, et il REVIENT
//  dans la file des qu'une entree `wiederaufnahme` le reprend — quand
//  sa cause a disparu, ou quand le propriétaire a repondu. Le registre reste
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
//
//  OU EN EST LE TRI, MESURE LE 03.09 AU MATIN : 366 `bericht` et 36
//  `eingeordnet` au registre des constats, contre 310 `konstat`. Le tri
//  n'a pas seche : plus d'une entree sur deux est de la memoire, et le
//  correcteur ne l'ouvre plus. La campagne l'a confirme dans l'autre sens
//  — les 73 defauts GRAVES (K-1452..K-1524) etaient de vrais konstats,
//  chacun tenu par un `it.fails(...)` d'un banc agenten-<territoire>, et
//  69 d'entre eux se sont fermes par le retournement de ce banc.
// ============================================================
const AUS_DER_REIHE = new Set(["clot", "zurueckgestellt", "bericht", "eingeordnet"]);

/** L'AVEU D'UNE MESURE QUI N'A PAS EU LIEU. Volontairement etroit : il vise
 *  la SUBSTITUTION declaree (le code joue a la place de l'ecran, aucun
 *  navigateur ouvert), jamais le simple mot « saturation » — un rapport a le
 *  droit de raconter qu'un tick PRECEDENT a manque de memoire.
 *
 *  03.09 — CE QUE LA GARDE NE VISE PAS. La nuit des agents a introduit une
 *  preuve qui n'est ni un ecran ni une lecture de code : le `it.fails(...)`
 *  d'un banc src/**\/__tests__/agenten-<territoire>-*.test.js, qui PASSE tant
 *  que le defaut vit. Un rapport qui cite un tel banc a bien mesure quelque
 *  chose, et rien ici ne l'attrape : la garde ne lit que l'AVEU d'avoir
 *  remplace l'ecran par une lecture de code. Elle reste donc telle quelle —
 *  un banc n'est toujours pas un navigateur, et les pires defauts vivent
 *  entre le calcul et l'ecran. */
const MESSUNG_ERSETZT = /mesure de code a la place|messung.*statt.*bildschirm|aucun chrome (n'a ete )?lanc|kein chrome gestartet|pas pu mesurer a l'?ecran/i;

// L'ETAT DES CLEFS, CALCULE SUR UNE LECTURE DEJA FAITE (03.09).
//  Une seule loi, un seul code : la garde du doublon (dans `schreibeEintrag`,
//  sous le verrou) et les lecteurs publics lisaient la MEME regle ecrite
//  DEUX FOIS. Deux copies d'une regle finissent toujours par diverger — et
//  celle du verrou relisait en plus le fichier une seconde fois. Ces deux
//  fonctions sont pures : on leur donne la lecture, elles rendent l'etat.
export function offenAus(alle) {
  const offen = new Map();
  for (const e of alle || []) {
    if (!e || !e.schluessel) continue;
    if (AUS_DER_REIHE.has(e.art)) offen.delete(e.schluessel);
    else offen.set(e.schluessel, e);
  }
  return offen;
}

export function zurueckgestelltAus(alle) {
  const beiseite = new Map();
  for (const e of alle || []) {
    if (!e || !e.schluessel) continue;
    if (e.art === "zurueckgestellt") beiseite.set(e.schluessel, e);
    else if (e.art === "clot" || e.art === "wiederaufnahme") beiseite.delete(e.schluessel);
  }
  return beiseite;
}

// ---- LES CLEFS CLOSES (03.09, la campagne finie) ----
//  Troisieme etat, jusqu'ici calcule par personne : une clef dont la
//  DERNIERE entree de vie est un `clot`. On en a 69 sur 73 pour la seule
//  campagne des agents, et elles ont coute une nuit de mesure et deux
//  vagues d'agents. Rendre cet etat calculable est la condition pour que
//  la re-declaration ne passe plus inapercue (voir `schreibeEintrag`).
export function geschlossenAus(alle) {
  const clos = new Map();
  for (const e of alle || []) {
    if (!e || !e.schluessel) continue;
    if (e.art === "clot") clos.set(e.schluessel, e);
    // Seul un fait NEUF fait revivre la clef ; un bericht ou un
    // eingeordnet ne touche pas a sa vie, une mise de cote ne peut pas
    // suivre une cloture (la garde plus haut la refuse deja).
    else if (!AUS_DER_REIHE.has(e.art)) clos.delete(e.schluessel);
  }
  return clos;
}

export function geschlosseneEintraege(nom) {
  return [...geschlossenAus(liesRegister(nom)).values()];
}

export function offeneEintraege(nom) {
  return [...offenAus(liesRegister(nom)).values()];
}

/** Les faits MIS DE COTE et pas encore repris : ni clos, ni dans la
 *  file. Le digest les montre, le propriétaire les voit, et rien ne les oublie. */
/** Les PREUVES du registre : ce que les mesureurs ont depose de VERT.
 *  Elles ne sont pas du travail, elles sont de la memoire — le digest
 *  les montre, le deja-vu les retrouve, le correcteur ne les ouvre pas. */
export function berichte(nom) {
  return liesRegister(nom).filter((e) => e.art === "bericht" || e.art === "eingeordnet");
}

export function zurueckgestellteEintraege(nom) {
  return [...zurueckgestelltAus(liesRegister(nom)).values()];
}

// ---- LES CINQ CICATRICES D'AVANT LE VERROU (03.09) ----
//  Mesure du jour sur le registre REEL : `pruefeRegisterIntegritaet
//  ("konstate")` ne rend PAS une liste vide, et ne la rendra jamais. Elle
//  nomme les cinq collisions d'id du 02.09 (K-1169, K-1257, K-1266,
//  K-1278, K-1299) — celles-la memes qui ont fait naitre le verrou — et
//  leur double en « non monotone ». Un registre append only ne se reecrit
//  pas : ces lignes restent. Le fait a couter deux fois : un tick qui joue
//  ce banc a froid sur le vrai fichier lit dix fautes et croit le registre
//  casse, alors qu'aucune n'est posterieure au verrou. `neueRegisterFautes`
//  rend ce que le banc dit MOINS ces cicatrices datees : vide = sain
//  DEPUIS le verrou, ce qui est la seule question qu'on se pose encore.
export const VOR_SCHLOSS_KOLLISIONEN = {
  konstate: ["K-1169", "K-1257", "K-1266", "K-1278", "K-1299"],
};

/** Le banc d'unicite, rejouable a froid : ids uniques et monotones,
 *  aucune ligne illisible. Rend la liste des fautes (vide = sain).
 *  Sur KONSTATE.jsonl, dix de ces fautes sont HISTORIQUES : voir
 *  `VOR_SCHLOSS_KOLLISIONEN` et `neueRegisterFautes`. */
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
    // 03.09 : un id sans numero lisible (« K-abc ») tombait dans la branche
    // « non monotone » — le banc criait le bon defaut sous le MAUVAIS nom, et
    // `n || 0` faisait ensuite reculer le compteur en silence. Chaque faute
    // porte desormais son propre nom.
    if (!Number.isFinite(n)) { fautes.push(`ligne ${i + 1} : id sans numero lisible (${e.id})`); continue; }
    if (!(n > dernier)) fautes.push(`id non monotone : ${e.id} apres ${dernier}`);
    dernier = Math.max(dernier, n);
  }
  return fautes;
}

/** Les fautes d'integrite POSTERIEURES au verrou du 02.09 : le banc a
 *  froid, moins les cicatrices que l'append only a figees a jamais. Vide
 *  = rien de neuf n'a abime le registre depuis que le verrou existe. */
export function neueRegisterFautes(nom) {
  const alt = VOR_SCHLOSS_KOLLISIONEN[nom] || [];
  return pruefeRegisterIntegritaet(nom).filter((f) => !alt.some((id) => f.includes(id)));
}
