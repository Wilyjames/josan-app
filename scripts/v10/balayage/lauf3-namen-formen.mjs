// ============================================================
//  LAUF 3 · LE STAGING PASSE AUX FORMES RÉELLES (décision 456, 08.10.2026)
//
//  CE QUE CET OUTIL FAIT. Le monde de test VT2609 portait deux formes que le
//  lecteur de la maison ne reconnaît pas :
//    · quinze noms qui portent leur code (« M01 Jonas Weber »), et
//      `personenName` (src/lib/dispoImport.js) refuse tout nom qui porte un
//      chiffre — ce refus est JUSTE et n'a pas bougé ;
//    · sept A-Nummern en « A-VT2609-9001 », que `ANR_FORMEN` ne coupe pas, et
//      qui partaient donc entières dans le nom du Kunde.
//  Le sol du monde est déjà passé aux formes réelles (« Jonas Weber »,
//  « A9001001 ») ; cet outil fait suivre le STAGING, et lui seul.
//
//  IL NE DÉCIDE RIEN : CE FICHIER EXÉCUTE LA DÉCISION ÉCRITE CI-DESSOUS.
//
//  CE QUI SE RENOMME, ET CE QUI NE SE RENOMME PAS — LE MOTIF.
//  La frontière n'est pas « ancien contre nouveau », elle est « IDENTITÉ
//  contre RÉCIT ».
//    ① L'IDENTITÉ et les IDENTIFIANTS se renomment, parce que l'app les RELIT
//       pour calculer : la fiche du Mitarbeiter (`app:stammdaten`), les
//       cellules de plan (`plan:week:*`, où la paie retrouve l'homme PAR SON
//       NOM, pas par son id), et les A-Nummern des Projekte, des Kunden et des
//       Kästen (`state:projekte`, `state:dokumente`, `state:ln`, …), parce
//       qu'une A-Nummer est le NUMÉRO DE L'AFFAIRE et que l'import de la Dispo
//       s'aiguille sur elle. Une cellule de plan dont le nom ne retrouve plus
//       sa fiche est une ligne de paie orpheline : c'est pour cela que les
//       semaines PASSÉES se renomment aussi, et non seulement les futures.
//    ② LE RÉCIT ne se renomme pas : `state:eventlog`, `state:eventlog_archiv`,
//       `state:notifv2`, `state:msgs`, `chat:konv:*`, et les textes libres
//       d'une Klärung ou d'une Feststellung. Un journal garde les mots qui y
//       ont été posés ; les réécrire falsifierait le registre. « M01 Jonas
//       Weber hat die Schicht bestätigt » reste vrai de l'instant où la phrase
//       a été écrite, et plusieurs sondes vont chercher leur preuve dans ces
//       mots-là, au mot près.
//       08.10.2026 — CETTE FRONTIÈRE PASSE AUSSI À L'INTÉRIEUR D'UN
//       ENREGISTREMENT, et le code le fait maintenant au lieu de le déclarer
//       seulement. Un cas de Klärung porte les deux natures : `name` est
//       l'identité par laquelle l'écran du Lohn et la Freigabe retrouvent
//       l'homme, et `grund`, `frage`, `antwort`, `entscheidung` sont les mots
//       d'une main. `state:lohnklaerung` et `state:lnklaerung` sont donc les
//       deux seules clefs À CHAMPS NOMMÉS (`felder` dans la liste blanche) :
//       seul le nom se renomme, le reste de la valeur est laissé. Jusqu'au
//       08.10 l'en-tête disait cela et le code renommait tout le texte — la
//       déclaration était fausse. Le motif complet est au §3.
//    ③ LES SAUVEGARDES ne se renomment pas (`backup:*`). Une sauvegarde est la
//       PHOTO d'un état passé ; une photo retouchée ferait mentir la
//       restauration.
//  Conséquence assumée, et il faut la dire : après le passage, le journal et la
//  fiche ne portent plus la même orthographe du même homme. C'est le prix d'un
//  registre qui ne se réécrit pas, et c'est le moindre des deux.
//
//  CE QU'IL NE TOUCHE JAMAIS. Un Mitarbeiter qui n'est pas l'un des quinze du
//  monde VT2609 (le staging en porte dix-huit), une A-Nummer qui n'est pas
//  l'une des sept, un autre monde que le staging, et la PRODUCTION : la ref de
//  production est refusée franchement, avant toute lecture.
//
//  TROIS MODES.
//    node scripts/v10/balayage/lauf3-namen-formen.mjs
//        LE PLAN. Rien n'est écrit. Il imprime chaque clef, chaque champ,
//        l'avant et l'après, et compte les occurrences.
//    node scripts/v10/balayage/lauf3-namen-formen.mjs --anwenden
//        ÉCRIT SUR LE STAGING SEULEMENT. Chaque clef remplacée est d'abord
//        copiée sous `backup:lauf3-namen-formen:<clef>:<ts>`. Le passage est
//        IDEMPOTENT : rejoué, il ne trouve plus rien et n'écrit rien.
//    node scripts/v10/balayage/lauf3-namen-formen.mjs --zurueck <ts>
//        LE RETOUR. Il remet chaque clef de cette empreinte à sa valeur
//        d'avant, et ne touche aucune clef que cette empreinte ne nomme pas.
//        IL COMPTE CE QU'IL A REMIS, clef par clef : une clef cible disparue
//        du staging depuis le passage ne se remet pas, et l'outil le DIT au
//        lieu d'imprimer « REMIS. » (§5, réserve c du 08.10).
//
//  TROIS SORTIES NON NULLES. Le code de sortie n'est 0 que si tout ce que
//  l'outil a annoncé a eu lieu : une clef refusée, une clef du plan non
//  écrite, ou une clef du retour non remise le font passer à 1.
//
//  LE JETON NE S'IMPRIME JAMAIS, comme partout dans ce dossier.
// ============================================================
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sql, refs } from "./sql-mondes.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const REPO = join(ici, "..", "..", "..");
const APP_STATE = "public.app_state";
export const PRAEFIX = "backup:lauf3-namen-formen";

// ------------------------------------------------------------
//  1. LA TABLE DES FORMES, LUE DANS LE SOL ET JAMAIS RECOPIÉE À LA MAIN
// ------------------------------------------------------------
// ------------------------------------------------------------
//  08.10.2026 (RÉSERVE a, levée) — UNE FORME QUI NE COLLE PAS SE REFUSE,
//  ELLE NE SE FABRIQUE PAS.
//
//  CE QUI ÉTAIT ÉCRIT : `String(b.anr).replace(/^A900100/, "")`. Un `replace`
//  qui ne trouve pas son motif NE LÈVE PAS : il rend la chaîne entière. Pour
//  une A-Nummer du sol à une autre forme — « A9002001 », la série suivante, ou
//  « A9001010 », un dixième chantier — la ligne produite aurait été
//  « A-VT2609-900A9002001 » → « A9002001 » : un `von` que RIEN ne porte, qui
//  ne remplace donc rien, et qui ne le dit pas. L'outil aurait annoncé sept
//  A-Nummern et n'en aurait passé que six, en silence
//  ([[un-format-qui-ne-colle-pas-se-lit-comme-une-absence]]).
//
//  LA DÉRIVATION EST DONC UNE GARDE, pas un nettoyage de chaîne : la forme
//  attendue est NOMMÉE, le rang se CAPTURE, et une A-Nummer qui ne la porte
//  pas revient `null`. `formenTabelle` ramasse ces refus et lève en les
//  nommant — comme elle lève déjà sur une table vide.
// ------------------------------------------------------------
/** La forme que le sol écrit aujourd'hui pour une A-Nummer : « A900100 »
 *  suivi du rang du chantier (un seul chiffre, les sept du monde VT2609).
 *  C'est la SEULE forme dont on sache dériver l'ancienne. */
export const ANR_SOL_FORM = /^A900100(\d)$/;

/** L'ancienne forme d'une A-Nummer (« A-VT2609-9001 »), dérivée de la
 *  nouvelle. Rend `null` quand la forme du sol ne colle pas : l'appelant
 *  refuse, il ne devine pas.
 *  @param {string} anr  l'A-Nummer telle que le sol la porte
 *  @returns {string|null} */
export function alteAnrForm(anr) {
  const m = ANR_SOL_FORM.exec(String(anr == null ? "" : anr));
  return m ? `A-VT2609-900${m[1]}` : null;
}

/** Les quinze noms et les sept A-Nummern, dans leurs deux formes, déduits du
 *  sol du monde ([[lire-la-forme-chez-son-producteur]]) : l'ancienne forme d'un
 *  nom est `nr` suivi du nom, celle d'une A-Nummer est « A-VT2609-900n ».
 *  @param {object} sol  le contenu de `src/__tests__/vt2609/welt/datensatz.json`
 *  @returns {{von:string,nach:string,art:string,wer:string}[]} */
export function formenTabelle(sol) {
  const out = [];
  for (const m of sol.mitarbeiter || []) {
    // Le sol écrit le code sous `code` (et `testRolle`) ; le générateur le
    // nomme `nr`. On lit les trois, chez leur producteur, plutôt que d'en
    // deviner un seul et de rendre une table vide en silence.
    const nr = m.code || m.testRolle || m.nr;
    if (!nr || !m.name) continue;
    out.push({ von: `${nr} ${m.name}`, nach: m.name, art: "name", wer: m.id });
  }
  const unpassend = [];
  for (const b of sol.baustellen || []) {
    if (!b.anr) continue;
    const von = alteAnrForm(b.anr);
    if (!von) { unpassend.push(`${b.key || "?"} = « ${b.anr} »`); continue; }
    out.push({ von, nach: b.anr, art: "anr", wer: b.key });
  }
  // UNE FORME QUI NE COLLE PAS EST UN REFUS NOMMÉ, jamais une ligne muette.
  if (unpassend.length) {
    throw new Error(`l'ancienne forme de ${unpassend.length} A-Nummer(s) du sol ne se dérive pas : `
      + `la forme attendue est ${ANR_SOL_FORM.source} (« A900100 » suivi du rang du chantier) et le sol porte `
      + `${unpassend.join(", ")}. Rien n'est passé : un « von » dérivé au hasard ne remplacerait rien `
      + `et ne le dirait pas. Nommer la nouvelle forme ici avant de rejouer l'outil.`);
  }
  // Une table qui ne remplace rien serait un outil qui ne fait rien en
  // silence : on le dit tout de suite.
  if (!out.length) throw new Error("la table des formes est vide : le sol ne porte ni nr ni anr");
  return out;
}

export const SOL = () => JSON.parse(readFileSync(join(REPO, "src/__tests__/vt2609/welt/datensatz.json"), "utf8"));

// ------------------------------------------------------------
//  2. LES CLEFS QUE L'ON TOUCHE — UNE LISTE BLANCHE, PAS UNE LISTE NOIRE
// ------------------------------------------------------------
//  Une liste noire laisse passer la clef qu'on n'a pas prévue ; une liste
//  blanche refuse ce qu'on n'a pas nommé. Le RÉCIT et les SAUVEGARDES ne sont
//  donc pas « exclus » : ils ne sont simplement jamais nommés ici.
export const ERLAUBTE_SCHLUESSEL = Object.freeze([
  { muster: /^app:stammdaten$/, wozu: "les quinze fiches : l'identité" },
  { muster: /^plan:week:/, wozu: "les cellules de plan, passées et futures : la paie y retrouve l'homme par son nom" },
  { muster: /^plan:praesenz:/, wozu: "la présence de la semaine, écrite par nom" },
  { muster: /^state:projekte$/, wozu: "les Projekte : l'A-Nummer de l'affaire" },
  { muster: /^state:dokumente$/, wozu: "les Kästen et les documents : l'A-Nummer" },
  { muster: /^state:ln$/, wozu: "les Leistungsnachweise : l'A-Nummer et l'homme" },
  { muster: /^state:lnanfragen$/, wozu: "les demandes de LN" },
  { muster: /^state:rechnreg$/, wozu: "le registre des Rechnungen : l'A-Nummer" },
  { muster: /^state:finanzen$/, wozu: "les finances par affaire : l'A-Nummer" },
  { muster: /^state:anwesen$/, wozu: "la présence, écrite par nom" },
  { muster: /^state:material$/, wozu: "les sorties de Material, au nom du destinataire" },
  { muster: /^state:fuelreq$/, wozu: "les Kraftstoff-Anfragen, au nom du demandeur" },
  { muster: /^state:tankbelegzuordnung$/, wozu: "les Tankbelege, au nom et à l'A-Nummer" },
  { muster: /^state:fuhrpark$/, wozu: "le parc, au nom du conducteur" },
  { muster: /^state:unterkunft$/, wozu: "les logements, au nom de l'occupant" },
  { muster: /^state:unterkunft_entscheidungen$/, wozu: "les décisions d'Unterkunft, au nom" },
  { muster: /^state:fahrgemeinschaften$/, wozu: "les Fahrgemeinschaften, au nom" },
  { muster: /^state:fahrgemeinschaft_vorschlaege$/, wozu: "les propositions de FG, au nom" },
  { muster: /^state:fahrgemeinschaft_probleme$/, wozu: "les problèmes de FG, au nom" },
  { muster: /^state:fahrgemeinschaft_papierkorb$/, wozu: "la corbeille des FG, au nom" },
  { muster: /^state:antraege$/, wozu: "les Anträge, au nom du demandeur" },
  { muster: /^state:sonstige_antraege$/, wozu: "les Anträge Sonstiges, au nom" },
  { muster: /^state:planungsfaelle$/, wozu: "les cas de planification, au nom" },
  // 08.10.2026 (RÉSERVE b, levée) — LES DEUX SEULES CLEFS À CHAMPS NOMMÉS.
  // Un cas de Klärung porte les DEUX natures dans le même enregistrement :
  // `name` est l'identité que l'écran relit pour retrouver l'homme, et
  // `grund`, `frage`, `antwort`, `entscheidung` sont les mots qu'une main a
  // écrits. `felder` dit lesquels se renomment ; tout le reste de la valeur
  // est laissé au signe près. Le motif entier est en tête de fichier.
  { muster: /^state:lohnklaerung$/, wozu: "les Klärungen du Lohn : le NOM de l'homme, jamais les textes libres",
    felder: ["name"] },
  { muster: /^state:lnklaerung$/, wozu: "les Klärungen du LN : le NOM de l'homme, jamais les textes libres",
    felder: ["name"] },
  { muster: /^state:lohnfreigabe$/, wozu: "la Freigabe du Lohn, au nom" },
  { muster: /^state:lohnexporte$/, wozu: "les exports du Lohn, au nom" },
  { muster: /^state:bueroabschluss$/, wozu: "la clôture du bureau, au nom" },
  { muster: /^state:monatsabschluss$/, wozu: "la clôture du mois, au nom" },
  { muster: /^state:dokumentationen$/, wozu: "les Dokumentationen, au nom" },
  { muster: /^state:psaq$/, wozu: "la file PSA, au nom" },
  { muster: /^state:warueck$/, wozu: "les retours de Warnmittel, au nom" },
  { muster: /^state:sakrakanal$/, wozu: "le canal Sakra, au nom" },
  { muster: /^state:verwaltung$/, wozu: "les positions de la Verwaltung, au nom" },
]);

/** LE RÉCIT ET LES SAUVEGARDES, nommés POUR MÉMOIRE : cet outil ne les touche
 *  pas, et c'est un choix, pas un oubli. Lire le motif en tête de fichier. */
//  Les clefs du journal sont celles que leur PRODUCTEUR nomme, src/lib/verlauf.js
//  (`EVENTLOG_KEY`, `EVENTLOG_ARCHIV_KEY`, `EVENTLOG_ARCHIV_TAG_PRAEFIX`,
//  `EVENTLOG_ARCHIV_STAND_KEY`) : depuis la clause 480 l'archive se découpe en
//  tranches par jour, et une liste qui ne connaîtrait que les deux anciennes
//  clefs se lirait comme un oubli. Elles ne sont de toute façon pas dans la
//  liste blanche ci-dessus, donc jamais touchées ; ce qui se joue ici est
//  l'HONNÊTETÉ de ce que l'outil déclare ne pas toucher.
export const ERZAEHLUNG_UNBERUEHRT = Object.freeze([
  "backup:*", "state:eventlog", "state:eventlog_archiv",
  "state:eventlog_archiv_tag_*", "state:eventlog_archiv_stand",
  "state:notifv2", "state:msgs", "chat:konv:*",
]);

/** L'entrée de la liste blanche qui nomme cette clef, ou `undefined`. */
export const eintragFuer = (key) => ERLAUBTE_SCHLUESSEL.find((x) => x.muster.test(String(key)));

/** La clef est-elle de celles que l'on touche ? */
export const schluesselErlaubt = (key) => !!eintragFuer(key);

/** Les champs nommés d'une clef, ou `null` quand la clef se renomme en entier. */
export const felderVon = (key) => { const e = eintragFuer(key); return (e && e.felder) || null; };

// ------------------------------------------------------------
//  3. LE CŒUR, PUR : CE QUI CHANGERAIT, ET RIEN D'AUTRE
// ------------------------------------------------------------
/** Le remplacement des formes dans UN texte. Rend le texte et le compte par
 *  forme — `anzahl: 0` n'est jamais rendu. Fonction pure. */
function formenInText(roh, tabelle) {
  let neu = roh;
  const ersetzungen = [];
  for (const f of tabelle) {
    // Un compte franc : on ne devine pas, on découpe sur la forme exacte.
    const stuecke = neu.split(f.von);
    if (stuecke.length === 1) continue;
    ersetzungen.push({ ...f, anzahl: stuecke.length - 1 });
    neu = stuecke.join(f.nach);
  }
  return { neu, ersetzungen };
}

/** Additionne deux listes de comptes par forme, sur la clef `von`. */
function comptesAddieren(ziel, zusatz) {
  for (const f of zusatz) {
    const deja = ziel.find((x) => x.von === f.von);
    if (deja) deja.anzahl += f.anzahl; else ziel.push({ ...f });
  }
}

// ------------------------------------------------------------
//  08.10.2026 (RÉSERVE b, levée) — LE CODE ET L'EN-TÊTE SE SONT MIS D'ACCORD.
//
//  CE QUI NE S'ACCORDAIT PAS. L'en-tête déclare depuis le premier jour que
//  « les textes libres d'une Klärung ou d'une Feststellung ne se renomment
//  pas » — c'est du RÉCIT, et un registre ne se réécrit pas. Or
//  `state:lohnklaerung` et `state:lnklaerung` étaient dans la liste blanche, et
//  le remplacement portait sur LA VALEUR ENTIÈRE de la clef : la `frage` de
//  l'Einsatzleitung et l'`entscheidung` du Lohn se faisaient réécrire comme le
//  reste. La déclaration était fausse, exactement de la forme du registre des
//  migrations qui ment.
//
//  LA DÉCISION, ET SON MOTIF. Les champs de NOM seulement — pas tout le texte.
//  Un cas de Klärung porte les deux natures dans le même enregistrement : le
//  champ `name` est l'IDENTITÉ (`src/modules/lohn/klaerung.js#anlegen` : c'est
//  par `x.name` que `offeneFaelle` reconnaît le cas déjà ouvert, et par lui que
//  l'écran du Lohn et la Freigabe retrouvent l'homme), tandis que `grund`,
//  `frage`, `antwort`, `entscheidung` sont les mots qu'une main a posés à une
//  heure donnée. Retirer les deux clefs de la liste blanche aurait laissé des
//  cas orphelins que la Freigabe ne rattache plus à personne ; tout renommer
//  aurait falsifié le dossier. La frontière de l'en-tête — IDENTITÉ contre
//  RÉCIT — passe donc ICI AUSSI, à l'intérieur de l'enregistrement, et non
//  seulement entre les clefs.
//
//  CE QUE CELA COÛTE, ET IL FAUT LE DIRE. Une clef à champs nommés se
//  RÉ-SÉRIALISE : on analyse sa valeur, on ne touche que les champs nommés, et
//  on réécrit du JSON. L'espacement d'origine n'est donc pas garanti au signe
//  près sur ces deux clefs — seule la DONNÉE l'est, et le banc le prouve en
//  comparant les deux arbres champ par champ. Les trente-deux autres clefs
//  gardent le découpage sur la chaîne entière, exact au signe.
//
//  ET UNE VALEUR QUI N'EST PAS DU JSON NE SE RENOMME PAS EN ENTIER PAR DÉFAUT.
//  Ce serait le repli le plus dangereux de tous : la garde tomberait
//  silencieusement et les textes libres repartiraient. Le plan rend alors un
//  REFUS NOMMÉ, que `main` imprime et n'écrit jamais
//  ([[refus-motif-obligatoire]], [[garde-fou-cache-manque]]).
// ------------------------------------------------------------
/** Remplace les formes dans les seuls champs `felder` d'une valeur JSON,
 *  à toute profondeur. Rend le compte par forme. Fonction pure. */
function formenInFeldern(wert, felder, tabelle, ersetzungen, proben) {
  if (Array.isArray(wert)) return wert.map((x) => formenInFeldern(x, felder, tabelle, ersetzungen, proben));
  if (wert && typeof wert === "object") {
    const out = {};
    for (const [k, v] of Object.entries(wert)) {
      if (felder.includes(k) && typeof v === "string") {
        const r = formenInText(v, tabelle);
        if (r.ersetzungen.length) {
          comptesAddieren(ersetzungen, r.ersetzungen);
          // UN EXTRAIT PRIS LÀ OÙ LE REMPLACEMENT A EU LIEU, et nulle part
          // ailleurs. Sans cela, l'extrait d'une clef à champs nommés se
          // serait pris sur la PREMIÈRE occurrence de la forme dans la valeur
          // entière — donc souvent dans une `frage` qui n'a pas changé, et
          // l'outil aurait MONTRÉ un remplacement qu'il ne fait pas.
          for (const f of r.ersetzungen) {
            if (!proben.some((x) => x.von === f.von)) proben.push({ von: f.von, feld: k, vorher: v, nachher: r.neu });
          }
        }
        out[k] = r.neu;
      } else out[k] = formenInFeldern(v, felder, tabelle, ersetzungen, proben);
    }
    return out;
  }
  return wert;
}

/** Le plan d'une seule clef. Fonction PURE : aucune base, aucune horloge.
 *  Rend `null` quand rien ne change — c'est ce qui rend le passage idempotent.
 *  Rend `{ key, refus, grund }` quand la clef nomme des champs et que sa
 *  valeur n'est pas du JSON : rien ne s'écrit, et on dit pourquoi.
 *  @param {string} key
 *  @param {string} text   la valeur, telle que `app_state.value` la porte
 *  @param {{von:string,nach:string,art:string,wer:string}[]} tabelle */
export function planFuerSchluessel(key, text, tabelle) {
  if (!schluesselErlaubt(key)) return null;
  const roh = String(text == null ? "" : text);
  const felder = felderVon(key);

  if (felder) {
    let baum;
    try { baum = JSON.parse(roh); } catch (e) {
      // Un repli « alors on renomme tout » rouvrirait la porte que cette garde
      // ferme. On refuse, et le motif nomme la clef et les champs attendus.
      return { key, refus: "kein_json", felder,
        grund: `${key} ne se renomme QUE dans ses champs ${felder.map((f) => `« ${f} »`).join(", ")} `
          + `(les textes libres d'une Klärung sont du récit et ne se réécrivent pas), mais sa valeur ne `
          + `s'analyse pas comme du JSON : ${String((e && e.message) || e).slice(0, 120)}. `
          + `Rien n'est écrit sur cette clef — renommer toute la valeur falsifierait la frage, l'antwort `
          + `et l'entscheidung du dossier.` };
    }
    const ersetzungen = [], proben = [];
    const neuBaum = formenInFeldern(baum, felder, tabelle, ersetzungen, proben);
    if (!ersetzungen.length) return null;
    const nachher = JSON.stringify(neuBaum);
    return { key, vorher: roh, nachher, ersetzungen, felder, proben,
      laenge: { vorher: roh.length, nachher: nachher.length } };
  }

  const { neu, ersetzungen } = formenInText(roh, tabelle);
  if (!ersetzungen.length) return null;
  return { key, vorher: roh, nachher: neu, ersetzungen,
    laenge: { vorher: roh.length, nachher: neu.length } };
}

/** Le plan complet, sur une liste de clefs déjà lues. Fonction PURE. */
export function planBauen(eintraege, tabelle) {
  const plan = [];
  for (const e of eintraege) {
    const p = planFuerSchluessel(e.key, e.value, tabelle);
    // Un refus n'est pas un plan : il ne porte ni `nachher` ni compte, et
    // `planBauen` ne doit JAMAIS le rendre là où un appelant écrirait.
    if (p && !p.refus) plan.push(p);
  }
  return plan;
}

/** Les refus du même passage, séparés des plans : une clef à champs nommés
 *  dont la valeur ne s'analyse pas. Ils s'impriment et ne s'écrivent pas. */
export function refuseBauen(eintraege, tabelle) {
  const out = [];
  for (const e of eintraege) {
    const p = planFuerSchluessel(e.key, e.value, tabelle);
    if (p && p.refus) out.push(p);
  }
  return out;
}

/** Un extrait qui MONTRE le remplacement : les quarante signes autour de la
 *  première occurrence, avant et après. Sans cela « 133 occurrences » ne dit
 *  pas ce qui a été touché. */
export function auszug(p, f) {
  if (!p || p.refus || typeof p.vorher !== "string") return null;
  // Une clef à champs nommés rend l'extrait DU CHAMP qui a changé : prendre
  // la première occurrence de la forme dans la valeur entière montrerait
  // souvent une `frage` que l'outil ne touche pas
  // ([[une-marque-se-choisit-la-ou-elle-manque]]).
  if (p.proben) {
    const pr = p.proben.find((x) => x.von === f.von);
    return pr ? { vorher: `${pr.feld}: ${pr.vorher}`, nachher: `${pr.feld}: ${pr.nachher}` } : null;
  }
  const i = p.vorher.indexOf(f.von);
  if (i < 0) return null;
  const a = Math.max(0, i - 40), b = Math.min(p.vorher.length, i + f.von.length + 40);
  return { vorher: p.vorher.slice(a, b), nachher: p.vorher.slice(a, i) + f.nach + p.vorher.slice(i + f.von.length, b) };
}

// ------------------------------------------------------------
//  4. LA PORTE : STAGING SEULEMENT, PRODUCTION REFUSÉE
// ------------------------------------------------------------
const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;

/** La production est refusée AVANT toute lecture, et le motif est nommé.
 *  Une garde s'écrit comme le processus : on ne compare pas un nom de monde,
 *  on compare la REF, parce que c'est la ref qui décide où la requête part. */
export function portePruefen(env, R = refs) {
  if (env !== "staging") throw new Error(`cet outil n'écrit que sur le staging ; monde demandé : « ${env} »`);
  if (!R.staging) throw new Error("la ref du staging est inconnue : .env doit porter VITE_SUPABASE_URL_STAGING");
  // 08.10.2026 — la clef de sql-mondes.mjs est `production` ; cette garde
  // lisait `produktion`, qui n'existe pas, et ne pouvait donc jamais tomber.
  const prod = R.production || R.produktion;
  if (!prod) throw new Error("la ref de la production est inconnue : impossible de prouver que le staging n'est pas elle, refus");
  if (R.staging === prod)
    throw new Error("la ref du staging et celle de la production sont la MÊME : refus, rien ne part");
  return R.staging;
}

const lesen = (liste) => sql("staging",
  `select key, value::text as value from ${APP_STATE} where ${liste.map((k) => `key = ${sqlText(k)}`).join(" or ")}`);

async function schluesselListe() {
  const r = await sql("staging", `select key from ${APP_STATE} order by key`);
  return r.map((x) => x.key).filter(schluesselErlaubt);
}

// ------------------------------------------------------------
//  5. LES TROIS MODES
// ------------------------------------------------------------
const arg = (nom) => { const i = process.argv.indexOf(nom); return i > 0 ? (process.argv[i + 1] || true) : null; };

async function main() {
  const anwenden = process.argv.includes("--anwenden");
  const zurueck = arg("--zurueck");
  portePruefen("staging");

  if (zurueck && zurueck !== true) {
    // ============================================================
    //  08.10.2026 (RÉSERVE c, levée) — UN RETOUR QUI N'ÉCRIT RIEN LE DIT.
    //
    //  CE QUI ÉTAIT ÉCRIT : `update … a set value = b.value from … b where
    //  a.key = <cible> and b.key = <sauvegarde>`. Un `update … from` dont la
    //  jointure ne trouve AUCUNE ligne côté `a` réussit : zéro ligne touchée,
    //  aucune erreur. Si la clef cible a disparu du staging entre le passage
    //  et le retour — un semis rejoué, un Werksreset, une cascade — l'outil
    //  nommait la clef, n'écrivait rien, et imprimait « REMIS. » tout de même.
    //  La sauvegarde restait là, intacte, et personne ne savait que l'état
    //  d'avant n'était pas revenu ([[doctrine-b-ecriture-echouee]]).
    //
    //  IL COMPTE ET IL DIT. `returning a.key` rend UNE ligne par écriture
    //  réellement faite : zéro ligne est un fait, pas un succès. Chaque clef
    //  porte son verdict, le bilan nomme les manquantes, et le code de sortie
    //  n'est plus 0 quand une seule a manqué — un correctif qu'on croit posé
    //  et qui n'est pas posé est le pire des deux états.
    // ============================================================
    const lignes = await sql("staging",
      `select key from ${APP_STATE} where key like ${sqlText(`${PRAEFIX}:%:${zurueck}`)} order by key`);
    if (!lignes.length) { console.log(`aucune sauvegarde à l'empreinte « ${zurueck} » : rien à remettre`); return; }
    console.log(`RETOUR à l'empreinte « ${zurueck} » — ${lignes.length} clef(s) :`);
    const remises = [], manquantes = [];
    for (const l of lignes) {
      const ziel = String(l.key).slice(`${PRAEFIX}:`.length, -(`:${zurueck}`).length);
      if (!anwenden) { console.log(`  ${ziel}`); continue; }
      const r = await sql("staging",
        `update ${APP_STATE} a set value = b.value from ${APP_STATE} b `
        + `where a.key = ${sqlText(ziel)} and b.key = ${sqlText(l.key)} returning a.key`);
      const n = Array.isArray(r) ? r.length : 0;
      if (n === 1) { remises.push(ziel); console.log(`  ✓ ${ziel} — remise`); }
      else if (n === 0) { manquantes.push(ziel);
        console.log(`  ✗ ${ziel} — RIEN ÉCRIT : cette clef n'existe plus sur le staging, sa sauvegarde est restée intacte`); }
      else { remises.push(ziel); console.log(`  ⚠ ${ziel} — ${n} lignes touchées pour une seule clef (à regarder)`); }
    }
    if (!anwenden) { console.log("PLAN seulement — ajouter --anwenden pour remettre."); return; }
    console.log("");
    console.log(`${remises.length} clef(s) remise(s) sur ${lignes.length} nommée(s) par l'empreinte.`);
    if (manquantes.length) {
      console.log(`${manquantes.length} clef(s) N'ONT PAS ÉTÉ REMISES, parce qu'elles ont disparu du staging : ${manquantes.join(", ")}.`);
      console.log(`L'état d'avant n'est donc PAS entièrement revenu. Les sauvegardes « ${PRAEFIX}:<clef>:${zurueck} » sont toujours là et le retour peut se rejouer après un semis.`);
      process.exitCode = 1;
      return;
    }
    console.log("REMIS — toutes les clefs de l'empreinte ont retrouvé leur valeur d'avant.");
    return;
  }

  const tabelle = formenTabelle(SOL());
  console.log(`LA TABLE DES FORMES — ${tabelle.filter((x) => x.art === "name").length} noms, ${tabelle.filter((x) => x.art === "anr").length} A-Nummern :`);
  for (const f of tabelle) console.log(`  ${f.art.padEnd(5)} ${f.wer.padEnd(5)} « ${f.von} » → « ${f.nach} »`);
  console.log("");
  console.log(`LE RÉCIT ET LES SAUVEGARDES NE SONT PAS TOUCHÉS : ${ERZAEHLUNG_UNBERUEHRT.join(", ")}`);
  console.log("");

  const clefs = await schluesselListe();
  const eintraege = clefs.length ? await lesen(clefs) : [];
  const plan = planBauen(eintraege, tabelle);
  // LES REFUS SE DISENT AVANT LE PLAN, et ils ne s'écrivent jamais : une clef
  // à champs nommés dont la valeur ne s'analyse pas. Les taire reviendrait à
  // compter comme « rien à faire » une clef qu'on n'a pas su lire.
  const refus = refuseBauen(eintraege, tabelle);
  if (refus.length) {
    console.log(`${refus.length} clef(s) REFUSÉE(S) — rien ne sera écrit sur elles :`);
    for (const r of refus) console.log(`  ✗ ${r.key} : ${r.grund}`);
    console.log("");
  }
  if (!plan.length) {
    console.log(refus.length
      ? "AUCUNE CLEF À PASSER (hors les refus ci-dessus) : aucune clef permise ne porte encore une ancienne forme."
      : "RIEN À FAIRE : aucune clef permise ne porte encore une ancienne forme (le passage est idempotent).");
    if (refus.length) process.exitCode = 1;
    return;
  }
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  let total = 0;
  const ungeschrieben = [];
  for (const p of plan) {
    const n = p.ersetzungen.reduce((s, f) => s + f.anzahl, 0);
    total += n;
    console.log(`${p.key} — ${n} occurrence(s), ${p.laenge.vorher} → ${p.laenge.nachher} signes`
      + (p.felder ? ` · champs nommés : ${p.felder.join(", ")} (le reste de la valeur n'est pas touché)` : ""));
    for (const f of p.ersetzungen) {
      console.log(`  ${f.art} ${f.wer} : « ${f.von} » → « ${f.nach} » ×${f.anzahl}`);
      const a = auszug(p, f);
      if (a) { console.log(`      avant  …${a.vorher}…`); console.log(`      après  …${a.nachher}…`); }
    }
    if (anwenden) {
      await sql("staging", `insert into ${APP_STATE} (key, value) select ${sqlText(`${PRAEFIX}:${p.key}:${ts}`)}, value from ${APP_STATE} where key = ${sqlText(p.key)} on conflict (key) do nothing`);
      // Même garde que le retour : un update qui ne touche aucune ligne
      // réussit. On compte, et une clef disparue entre la lecture et
      // l'écriture se dit au lieu de passer pour écrite.
      const r = await sql("staging",
        `update ${APP_STATE} set value = ${sqlText(p.nachher)} where key = ${sqlText(p.key)} returning key`);
      if (!Array.isArray(r) || r.length !== 1) {
        ungeschrieben.push(p.key);
        console.log(`  ✗ RIEN ÉCRIT sur ${p.key} : ${Array.isArray(r) ? r.length : 0} ligne(s) touchée(s) — la clef a disparu entre la lecture et l'écriture`);
      }
    }
  }
  console.log("");
  console.log(`${plan.length} clef(s), ${total} occurrence(s).`);
  if (anwenden) {
    console.log(`ÉCRIT sur le STAGING : ${plan.length - ungeschrieben.length} clef(s) sur ${plan.length}. Sauvegardes sous « ${PRAEFIX}:<clef>:${ts} ».`);
    console.log(`Retour : node scripts/v10/balayage/lauf3-namen-formen.mjs --zurueck ${ts} --anwenden`);
    if (ungeschrieben.length) {
      console.log(`${ungeschrieben.length} clef(s) du plan N'ONT PAS ÉTÉ ÉCRITES : ${ungeschrieben.join(", ")}.`);
      process.exitCode = 1;
    }
  } else {
    console.log("PLAN seulement — RIEN N'A ÉTÉ ÉCRIT. Ajouter --anwenden.");
  }
  if (refus.length) process.exitCode = 1;
}

// Importé par un banc, ce fichier n'exécute rien.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => { console.error(String(e && e.message ? e.message : e)); process.exit(1); });
}
