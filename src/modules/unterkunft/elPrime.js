// ============================================================
//  SIM5 · t9 — LE COCHER DE L'EINSATZLEITER PRIME SUR LA DETECTION.
//
//  Wilfrid, 24.10.2026 (correction du concept du 22.10), mot pour mot :
//  « Son cocher PRIME sur la detection automatique. Quand il coche,
//    l'Unterkunft-Manager repertorie celui qui doit avoir l'Unterkunft et le
//    traite (console Unterkunft). La detection automatique n'arrive sur le
//    planning que si elle a ete freigegeben par l'Unterkunftmanager. »
//  Decisions approuvees : ② decocher quelqu'un de deja loge = demande de
//  confirmation + cloture du dossier + manager notifie ; ③ le ROUGE
//  n'apparait que pour « coche mais pas loge » ; vert/ambre toujours visibles.
//
//  CE QUE CE FICHIER AJOUTE, ET CE QU'IL NE REFAIT PAS.
//  Il ajoute DEUX regles et UN geste :
//   · `ukPlanStufe` — la stufe que le PLAN a le droit de montrer. Elle ne
//     calcule aucun besoin : la stufe arrive toute faite (`maHausStatus`,
//     une seule autorite) et cette fonction decide seulement si le plan en
//     parle. C'est la Digue de l'ordre du 24.10 : une presomption de machine
//     ne peint plus de rouge.
//   · `bedarfFreigegeben` — « freigegeben par l'Unterkunftmanager » se LIT du
//     dossier, il ne se stocke pas une seconde fois. L'autorite est
//     `freigabeHinweis` (planFreigabe.js §A15) : c'est elle qui dit depuis le
//     22.10 qu'un Unterkunft est freigegeben, et c'est elle que la personne
//     concernee voit dans ses infos. Un second magasin « freigaben »
//     divergerait du dossier des le premier jour.
//   · `elMarkeSchalten` — le geste de la case, les deux sens. A COCHER il
//     reutilise le producteur du train 8 (`bedarfMelden`) : aucun dossier
//     neuf, aucune cloche neuve, la console du manager (SucheAufgabenTafel)
//     s'allume seule. A DECOCHER il pose la question, clot le dossier par la
//     porte de retour EXISTANTE (`entscheidungZuruecknehmen`, qui exige un
//     motif) et previent QUI PLACE.
//
//  AUCUN JSX, AUCUN REACT : les depots arrivent en arguments (le motif de
//  `bedarfMelden`), la question arrive en fonction (`fragen`) et l'avis en
//  fonction (`melde`). L'ecran peint, ce fichier decide — et le banc
//  (sim5-unterkunft-el-prime) lit tout cela sans ecran, parce que le depot
//  n'a ni jsdom ni testing-library.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { freigabeHinweis, sucheOffen } from "./planFreigabe.js";
import { bedarfMelden, gleicherMann } from "./planBedarf.js";
import { elMarkeFinden, elMarkeGesetzt } from "./elMarke.js";
import { notificationsRepository } from "../notifications/repository.js";

/** L'avis au manager quand un droit est retire. Il va a QUI PLACE, et a lui
 *  seul : c'est son travail qui s'arrete. L'id est DETERMINISTE et porte le
 *  dossier clos — la regle de toutes les cloches de la maison. */
export const UK_ABWAHL_PRAEFIX = "uk-abwahl:";
export const UK_ABWAHL_TYP = "unterkunft_abgewaehlt";
export const UK_ABWAHL_LESER = Object.freeze(["unterkunft"]);

/** UNE REPRISE SANS MOTIF N'EST PAS UNE REPRISE, c'est un effacement — la
 *  regle de `entscheidungZuruecknehmen`. Le motif est donc NOMME ici, une
 *  fois, et il dit qui a retire le droit. */
export const UK_ABWAHL_GRUND = "Von der Einsatzleitung abgewählt — kein Unterkunft-Anspruch mehr.";

/**
 * CE QUE LE PLAN A LE DROIT DE MONTRER.
 *
 * Trois lectures, dans cet ordre, et rien de plus :
 *  ① UN LIT EXISTE (`uh`) — le fait se voit TOUJOURS : vert (`vorhanden`) ou
 *    ambre (`andere_baustelle`, le fait du n°149). Decision ③ : vert et ambre
 *    toujours visibles ; la case n'y touche pas, elle ne cache jamais un lit.
 *  ② BERECHTIGT — l'homme a DROIT a un logement et n'en a pas. Le cocher de
 *    l'Einsatzleiter PRIME : il vaut meme contre un « nicht_notwendig » rendu
 *    par la machine, parce que c'est LUI qui connait l'engagement. Le droit
 *    arrive tout fait (`elBerechtigt`) : le « ou » entre la marque et la
 *    Freigabe ne s'ecrit qu'une fois, et pas ici.
 *
 *    CE « fehlt » NE PEINT PLUS RIEN SUR LE PLAN, et c'est voulu depuis le
 *    hotfix f57c34cf9 (Wilfrid, 24.10 a 13 h 22, captures de production a
 *    l'appui, APRES la pose de la KW 44) : « le signal la ne doit etre la que
 *    si le unterkunft a ete attribue manuellement a un mitarbeiter ». Le
 *    signe des maisons ne parle donc QUE d'une attribution reelle, et
 *    `ukPlanAnzeige` est tari pour tout etat derive. La decision ③ du matin
 *    (« le rouge pour coche-mais-pas-loge ») est donc PERIMEE par son mot de
 *    13 h 22 — un mandat ne survit pas a la reponse de celui qui l'a donne.
 *
 *    CE QUE CE « fehlt » SERT ENCORE, et pourquoi il reste : il ne peint pas,
 *    il COMPTE et il DECLENCHE. Trois lecteurs vivent dessus : la banniere et
 *    les deux compteurs du plan (`hausStufeSeau` → « fall »), qui disent au
 *    planificateur combien d'hommes attendent un lit ; le geste 🔍 du Kasten
 *    (`bedarfKnopfZeigen`) ; et l'infobulle de la cellule. Le chemin complet
 *    de « coche mais pas loge » reste donc entier — la case cochee, le
 *    dossier A15 que `elMarkeSchalten` pose, la console Unterkunft →
 *    Entscheidung, et le repere ⛽ (Wortlaut 269 ③ / 273 ③) — mais plus
 *    AUCUNE maison rouge sur le plan.
 *  ③ NI L'UN NI L'AUTRE — la detection automatique reste dans la console du
 *    manager et n'arrive pas au planning : `null`, le plan se tait.
 *    « pruefung » n'est PAS un besoin detecte mais une adresse MANQUANTE :
 *    l'ambre reste, sinon « 0 Fall » se lirait « tout le monde est loge »
 *    alors que la phrase vraie est « je ne sais pas pour quatre personnes ».
 *
 * `null` plutot que « nicht_notwendig » : taire un besoin n'est pas affirmer
 * qu'il n'y en a pas. L'infobulle de la cellule (`stufeText[stufe]`) dirait
 * sinon « Wohnt nah — keine Unterkunft notwendig » a propos d'un homme qui
 * habite loin, et l'ecran mentirait. `hausStufeSeau` rend « kein » sur
 * `null`, donc les trois compteurs du plan se taisent de la meme facon.
 *
 * @returns {string|null} la stufe a peindre, ou `null` quand le plan se tait.
 */
export function ukPlanStufe({ stufe = null, uh = null, berechtigt = false } = {}) {
  const s = clean(stufe) || null;
  if (uh) return s;
  if (berechtigt === true) return "fehlt";
  return s === "fehlt" ? null : s;
}

/** L'UNTERKUNFTMANAGER A-T-IL FREIGEGEBEN POUR CE COUPLE (personne, chantier) ?
 *
 *  L'autorite est `freigabeHinweis` : un dossier `wahl:"unterkunft"` vivant,
 *  nomme, non repris — exactement ce que la personne concernee voit comme
 *  « Unterkunft freigegeben » depuis le 22.10. Pas de second magasin.
 *  @param {Array} dossiers  les decisions du depot
 *  @param {object|string} maRef  `{ maId, name }` ou un ref nu */
export function bedarfFreigegeben(dossiers, maRef, baustelle) {
  const bs = clean(baustelle);
  if (!bs) return false;
  return (Array.isArray(dossiers) ? dossiers : []).some((e) => e && !!freigabeHinweis(e)
    && gleicherName(e.baustelle, bs) && gleicherMann(e, maRef));
}

/**
 * A-T-IL DROIT A UN LOGEMENT ? UNE SEULE REPONSE, ET UN SEUL ENDROIT.
 *
 * Wilfrid, 24.10.2026, suite de l'ordre : la case du Kasten se montre cochee
 * des que le droit EXISTE — que l'Einsatzleiter l'ait dit (la marque) ou que
 * l'Unterkunftmanager l'ait freigegeben (le dossier). UNE case, UN fait :
 * autrement l'ecran peignait le rouge avec la case DECOCHEE, et l'oeil lisait
 * deux verites pour un seul homme.
 *
 * C'est le SEUL endroit ou ce « ou » s'ecrit. La cellule du plan et
 * `ukPlanStufe` lisent la meme reponse, donc le rouge et la case ne peuvent
 * plus se contredire — et le jour ou une troisieme voix accorde un droit, une
 * ligne suffit (la lecon du n°99 : deux calculs pour un meme objet finissent
 * toujours par ne plus dire pareil).
 *
 * @param {object} p
 * @param {Array} p.marken  les marques du depot (`unterkunftElMarkeRepository`)
 * @param {Array} p.dossiers  les decisions du depot
 * @param {object|string} p.maRef  `{ maId, name }` ou un ref nu
 */
export function elBerechtigt({ marken = [], dossiers = [], maRef = null, baustelle = "" } = {}) {
  return elMarkeGesetzt(marken, maRef, baustelle) || bedarfFreigegeben(dossiers, maRef, baustelle);
}

/** LES DOSSIERS QUE LE MANAGER CHERCHE ENCORE pour ce couple — ceux qu'un
 *  retrait doit clore, et eux seuls. « Vivant » est le verdict de
 *  `sucheOffen` : un sejour reserve ou termine ne se reprend pas d'une case. */
export function abwahlDossiers(dossiers, maRef, baustelle) {
  const bs = clean(baustelle);
  if (!bs) return [];
  return (Array.isArray(dossiers) ? dossiers : []).filter((e) => e && sucheOffen(e)
    && gleicherName(e.baustelle, bs) && gleicherMann(e, maRef) && clean(e.id));
}

const standardMelde = async (n) => {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[unterkunft] el-marke", e); }
};

/**
 * LE GESTE DE LA CASE, LES DEUX SENS.
 *
 * COCHER : la marque est posee, puis le dossier A15 part au manager par le
 * producteur du train 8. Recocher ne double rien — `bedarfDejaOffen` garde la
 * porte, et le statut rendu le dit (`bedarf: "laeuft"`).
 *
 * DECOCHER : rien a retirer et rien a clore ⇒ `"nichts"`, aucun avis, aucune
 * trace. Sinon, et SEULEMENT si l'homme est deja loge (decision ②), la
 * question est posee AVANT la moindre ecriture ; un refus ne touche a rien.
 * Puis la marque part, chaque dossier en recherche est clos avec son motif,
 * et le manager est prevenu — dans cet ordre : on ne previent pas d'un fait
 * qui n'est pas encore ecrit.
 *
 * @param {object} p
 * @param {object} p.markeRepo  `unterkunftElMarkeRepository`
 * @param {object} p.entscheidungRepo  `unterkunftEntscheidungRepository`
 * @param {boolean} p.gesetzt  l'etat VOULU de la case
 * @param {boolean} p.logiert  l'homme a-t-il un lit ce jour-la
 * @param {object|null} p.dossier  le dossier A15 (`bedarfDossierVomPlan`)
 * @param {Function|null} p.fragen  la question de la maison — `() => Promise<boolean>`
 * @returns {Promise<{status:"leer"|"gesetzt"|"nichts"|"abgebrochen"|"abgewaehlt",
 *   bedarf?:string, eintrag?:object|null, geschlossen:string[]}>}
 */
export async function elMarkeSchalten({
  markeRepo, entscheidungRepo, maId = "", name = "", baustelle = "",
  gesetzt = false, logiert = false, dossier = null, akteur = "",
  fragen = null, melde = standardMelde,
} = {}) {
  const bs = clean(baustelle);
  const wer = clean(name);
  const id = clean(maId);
  if (!bs || (!wer && !id)) return { status: "leer", geschlossen: [] };
  const ref = { maId: id, name: wer };

  if (gesetzt === true) {
    await markeRepo.setzen({ maId: id, name: wer, baustelle: bs, gesetzt: true }, akteur);
    const r = dossier
      ? await bedarfMelden({ repo: entscheidungRepo, dossier, akteur })
      : { status: "leer", eintrag: null };
    return { status: "gesetzt", bedarf: r.status, eintrag: r.eintrag, geschlossen: [] };
  }

  const da = elMarkeFinden(await markeRepo.liste(), ref, bs);
  const offen = abwahlDossiers(await entscheidungRepo.liste(), ref, bs);
  if (!da && !offen.length) return { status: "nichts", geschlossen: [] };

  // UN HOMME DEJA LOGE NE SE RETIRE PAS D'UN GESTE DISTRAIT (decision ②).
  // La question vient de l'ecran — la boite de la maison, jamais un
  // `confirm()` du navigateur : celui-ci disparait dans une WebView native et
  // ne peut pas dire CE QU'ON PERD (lib/frage.js).
  if (logiert === true && typeof fragen === "function") {
    const ok = await fragen();
    if (ok !== true) return { status: "abgebrochen", geschlossen: [] };
  }

  if (da) await markeRepo.setzen({ maId: id, name: wer, baustelle: bs, gesetzt: false }, akteur);
  const geschlossen = [];
  for (const e of offen) {
    await entscheidungRepo.entscheidungZuruecknehmen({ id: e.id, grund: UK_ABWAHL_GRUND,
      akteur: clean(akteur) || null });
    geschlossen.push(e.id);
    await melde({
      an: "dispo:" + UK_ABWAHL_LESER[0],
      typ: UK_ABWAHL_TYP,
      prioritaet: "warnung",
      id: UK_ABWAHL_PRAEFIX + e.id,
      titel: `Unterkunft abgewählt: ${bs}`,
      text: `${wer || id} — ${bs}. ${UK_ABWAHL_GRUND}`
        + (logiert === true ? " Der Mitarbeiter ist noch untergebracht — Belegung prüfen." : ""),
      ziel: { view: "unterkunft" },
    });
  }
  return { status: "abgewaehlt", geschlossen };
}
