// ============================================================
//  Repository Todo — le coin todo d'un profil PARTAGE le store des todos
//  du module koordination (state:koordination.todos). Source unique de
//  vérité : une tâche assignée par le Teamleiter/GF (koordination) arrive
//  chez le porteur (todo) ; l'organisation qu'il propose ici remonte à
//  l'Überwachung (koordination). On délègue donc tout le CRUD à
//  koordinationRepository et on ajoute la seule brique propre au coin :
//  l'ÜBERNEHMEN d'un Vorschlag auto (avec vorschlagKey d'idempotence).
//
//  29.09.2026 — MISSION D2 (F6), concept update 8 : LES RAPPELS. Deuxième
//  brique propre à ce module, et la seule qui écrive hors du magasin des
//  tâches. Voir `aufgabeErinnerungenSenden` plus bas.
// ============================================================
import { koordinationRepository, KOORD_KEY } from "../koordination/repository.js";
import { sGet, sSet } from "../../lib/storage.js";
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { logEreignis, ohneWarten, verlaufAkteur } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
import { clean } from "../../lib/format.js";
import { neueVorschlaege } from "./logic.js";
import { aufgabenErinnerungen, erinnerungsId } from "./aufgabe.js";
import { ohneServerDoppel } from "./serverErinnerung.js";   // M13 05.12 : double cloche client + serveur (T44), option A

export { KOORD_KEY };

/** Le registre des rappels déjà partis : `{ <aufgabeId>: "<jour ISO>" }`.
 *  Sidecar propre à ce module — une seule porte l'écrit, et sa sœur l'efface
 *  (« une file par clé : tous les écrivains », 29.09). */
export const ERINNERUNG_KEY = "state:aufgabenerinnerung";

// ------------------------------------------------------------
//  BUGS-947 JOSAN-V2-F20 / S195-2 — LE REGISTRE DES RELANCES RETIREES.
//
//  CE QUI ETAIT MESURE. `aufgabeErinnerungenZuruecknehmen` effacait l'entree
//  du registre (`delete buch[ziel]`). La prochaine ouverture du meme jour
//  relisait le registre, n'y trouvait plus rien, comptait donc la tache comme
//  « neuve » — et la boucle d'envoi, qui parcourait TOUT ce qui etait echu
//  (S194-8), renvoyait la cloche. Le retrait etait annonce fait, avec son
//  motif au journal, et la relance revenait dans la minute.
//
//  POURQUOI UNE SECONDE CLEF ET PAS UN DRAPEAU DANS LA PREMIERE. Le registre
//  des relances parties est une LECTURE PUBLIQUE (`erinnerungsBuch`, « relance
//  le … ») dont la forme est `{ <aufgabeId>: "<jour ISO>" }` et dont le banc
//  verifie qu'une entree retiree DISPARAIT. On ne change pas ce contrat : les
//  paires tache+jour retirees vivent a cote, dans leur propre clef.
//
//  UN JOUR NEUF EST UNE RELANCE NEUVE. Le retrait ne vaut que pour SON jour :
//  demain, la tache toujours en retard sonne de nouveau — c'est la promesse
//  « le jour vit dans le TEXTE » du 29.09, pas un silence definitif.
// ------------------------------------------------------------
/** Les relances RETIREES, par tâche et par jour : `{ <aufgabeId>: "<jour ISO>" }`. */
export const ERINNERUNG_ZURUECK_KEY = "state:aufgabenerinnerung-zurueck";

const LEER = { todos: [], ziele: [], berichte: [] };

/** Trace best-effort au Verlauf central (doctrine n°158 : une écriture qui
 *  ne laisse rien derrière elle n'a pas eu lieu) — sans jamais faire échouer
 *  l'action métier. Même forme que chez koordination. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "koordination", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[todo] Verlauf", err); }
}

export const todoRepository = {
  async uebersicht() { return koordinationRepository.uebersicht(); },

  // CRUD délégué au store partagé.
  async todoSpeichern(a) { return koordinationRepository.todoSpeichern(a); },
  async todoStatus(a) { return koordinationRepository.todoStatus(a); },
  async todoOrganisation(a) { return koordinationRepository.todoOrganisation(a); },
  async todoNachricht(a) { return koordinationRepository.todoNachricht(a); },
  async todoLoeschen(id, grund, opt) { return koordinationRepository.todoLoeschen(id, grund, opt); },

  /** Übernimmt un Vorschlag auto (draft) dans le store — idempotent : si un
   *  todo porte déjà la même vorschlagKey (ou refTabelle+refId), no-op. */
  async vorschlagUebernehmen(draft) {
    const S = { ...LEER, ...(await sGet(KOORD_KEY, null) || {}) };
    const [neu] = neueVorschlaege([draft], S.todos || []);
    if (!neu) return null; // déjà repris
    return koordinationRepository.todoSpeichern({
      // BUGS-947 S195-3 / S195-4 — LE DOUBLE CLIC FAISAIT DEUX TACHES. Le
      // filtre `neueVorschlaege` ci-dessus lit un INSTANTANE du magasin : deux
      // appels concurrents (doigt qui insiste, reseau lent) lisent tous les
      // deux avant que l'un ecrive, ne voient rien, et creent deux fois le
      // meme Vorschlag. `todoSpeichern` possede deja la serrure de la maison
      // contre ce tort (`clientRequestId`, l.334 : le second appel rend la
      // tache deja nee) et personne ne la lui passait ici. La
      // `vorschlagKey` EST l'identite stable du Vorschlag — c'est deja sur
      // elle que repose l'idempotence de la reprise — donc c'est elle qui
      // frappe la clef, et la porte serialisee tranche.
      clientRequestId: neu.vorschlagKey || null,
      besitzerRolle: neu.besitzerRolle || null,
      titel: neu.titel,
      beschreibung: neu.beschreibung || null,
      prioritaet: neu.prioritaet || "wichtig",
      deadline: neu.deadline || null,
      quelle: "auto_vorschlag",
      vorschlagKey: neu.vorschlagKey,
      refTabelle: neu.refTabelle || null,
      refId: neu.refId || null,
    });
  },

  // ------------------------------------------------------------
  //  29.09.2026 — MISSION D2 (F6) : « RAPPELS SEULEMENT AUX PERSONNES
  //  CONCERNÉES, SANS DOUBLON À CHAQUE OUVERTURE ».
  //
  //  CE QUI EXISTAIT. Rien. Une tâche dont la Frist tombait aujourd'hui ne
  //  réveillait personne : elle changeait de couleur dans une liste qu'il
  //  fallait ouvrir pour la voir. C'est la famille (iii), « le déclencheur
  //  manquant » — le fait est parfaitement calculé (`massgeblicheFrist`,
  //  `istUeberfaellig`) et rien ne le porte à qui doit agir.
  //
  //  À QUI, ET À PERSONNE D'AUTRE. Au SEUL porteur de la tâche : son
  //  Abteilung si elle en a une, sinon la personne nommée. Pas au poseur —
  //  il a déjà sa cloche quand la tâche est rendue (04.09) — et surtout pas
  //  à la ronde : une cloche qui part à tout le monde n'est plus lue par
  //  personne.
  //
  //  DEUX OUVERTURES, UN RAPPEL. La cloche porte un identifiant STABLE par
  //  tâche (`erinnerungsId`) et un contenu qui ne change pas dans la journée.
  //  `notificationsRepository.sende` rend alors l'entrée d'origine SANS rien
  //  réécrire (`meldungUnveraendert`, mesuré en production le 08.08 : « une
  //  réémission strictement identique ne touche donc plus rien »), et le
  //  rappel ne rajeunit pas — un retard de trois semaines cesse de s'afficher
  //  « à l'instant ». Le jour vit dans le TEXTE : demain, le contenu change,
  //  l'entrée est remplacée, et il n'y en a toujours qu'une.
  //
  //  LA TRACE NE PARLE QUE SI ELLE A QUELQUE CHOSE À DIRE : une ouverture
  //  qui ne réveille personne n'écrit pas une ligne « 0 rappel » au journal.
  // ------------------------------------------------------------
  async aufgabeErinnerungenSenden({ drole = "", akteur = "", schreibRechte = null, now = new Date(), serverAn = undefined, glockenListen = null } = {}) {
    const wer = clean(drole) || ((verlaufAkteur() && verlaufAkteur().drole) || "");
    if (wer && !darfSchreiben("koordination", wer, schreibRechte || schreibRechteAktuell()))
      throw new Error("Keine Schreibrechte für Aufgaben & Berichte");
    const S = { ...LEER, ...(await sGet(KOORD_KEY, null) || {}) };
    const faellig = aufgabenErinnerungen(S.todos || [], now);
    // LE REGISTRE DES RAPPELS DÉJÀ PARTIS, par tâche et par jour. C'est LUI
    // qui rend la porte idempotente, pas une politesse de l'écran : deux
    // ouvertures le même jour ne sonnent qu'une fois, et la trace au journal
    // ne s'écrit qu'une fois non plus. Sans registre, la cloche serait
    // rejouée (`meldungUnveraendert` la tairait) mais le Verlauf, lui,
    // répéterait — c'est le défaut « rejouée à chaque chargement » du 24.09.
    const buch = { ...(await sGet(ERINNERUNG_KEY, null) || {}) };
    // BUGS-947 JOSAN-V2-F20 / S195-2 — une relance RETIREE aujourd'hui ne
    // revient pas aujourd'hui. Voir ERINNERUNG_ZURUECK_KEY plus haut.
    const zurueck = { ...(await sGet(ERINNERUNG_ZURUECK_KEY, null) || {}) };
    // M13 05.12 (option A, décision M3) : quand le serveur sonne aussi (notify:auto_taeglich), ne
    // garder que ce qu'il n'a pas déjà sonné — voir serverErinnerung.js.
    const neue = ohneServerDoppel(faellig.filter((n) =>
      buch[n.aufgabeId] !== n.tag && zurueck[n.aufgabeId] !== n.tag), S.todos || [], now, { an: serverAn, listen: glockenListen });
    // BUGS-947 S194-8 — la boucle parcourait `faellig`, donc elle rappelait
    // la porte des cloches pour CHAQUE echeance a chaque chargement ; seul
    // `meldungUnveraendert` cachait les doublons, au prix d'une ecriture pour
    // rien. On ne sonne que ce qui est neuf.
    // BUGS-947 S195-1 — et on ne note au registre, ni au journal, que ce qui
    // est VRAIMENT parti : l'ancien code attrapait l'erreur de `sende`, la
    // rangeait dans un console.warn, puis ecrivait `buch[id] = tag` et une
    // ligne « aufgabe_erinnert » de toute facon. Le registre affirmait donc
    // une relance qui n'avait pas eu lieu, et plus rien ne la reessayait ce
    // jour-la : la cloche etait perdue en silence.
    const gesendet = [];
    for (const n of neue) {
      try { await notificationsRepository.sende(n); gesendet.push(n); }
      catch (err) { console.warn("[todo] Erinnerung", err); }
    }
    if (gesendet.length) {
      for (const n of gesendet) buch[n.aufgabeId] = n.tag;
      await sSet(ERINNERUNG_KEY, buch);
      await spure({ aktion: "aufgabe_erinnert",
        akteur: clean(akteur) || (verlaufAkteur() && verlaufAkteur().name) || null,
        ref: gesendet.length === 1 ? gesendet[0].aufgabeId : null,
        nachher: String(gesendet.length),
        details: { anzahl: gesendet.length, tag: gesendet[0].tag,
          aufgaben: gesendet.map((n) => n.aufgabeId) } });
    }
    return { faellig: faellig.length, neu: gesendet.length, ids: faellig.map((n) => n.id) };
  },

  /** Le chemin de retour du rappel (clause 232) : on retire une relance
   *  devenue fausse, et on dit pourquoi. Sans motif, rien n'est retiré —
   *  une cloche qui disparaît sans raison est une décision muette (09.08). */
  async aufgabeErinnerungenZuruecknehmen({ aufgabeId, grund = "", akteur = "", drole = "", schreibRechte = null } = {}) {
    const wer = clean(drole) || ((verlaufAkteur() && verlaufAkteur().drole) || "");
    if (wer && !darfSchreiben("koordination", wer, schreibRechte || schreibRechteAktuell()))
      throw new Error("Keine Schreibrechte für Aufgaben & Berichte");
    const ziel = clean(aufgabeId);
    if (!ziel) throw new Error("Aufgabe nicht gefunden");
    if (!clean(grund)) throw new Error("Grund ist Pflicht: warum wird die Erinnerung zurückgenommen?");
    const motiv = clean(grund);
    const buch = { ...(await sGet(ERINNERUNG_KEY, null) || {}) };
    // UN SECOND CLIC N'EST PAS UNE SECONDE RÉTRACTATION. Le registre est relu
    // ICI, après la garde : si la relance a déjà été retirée, la porte le DIT
    // au lieu d'annoncer un succès pour un geste qui n'a rien fait — c'est le
    // tort que `todoLoeschen` a payé le 02.09 (« supprimer une Aufgabe qui
    // n'existe pas répond "fait", et sans aucune trace »).
    if (!(ziel in buch)) throw new Error("Für diese Aufgabe steht keine Erinnerung offen");
    // Le JOUR de la relance qu'on retire : c'est pour ce jour-la, et pour lui
    // seul, que la porte d'envoi devra se taire (BUGS-947 JOSAN-V2-F20).
    const tagDerRelance = buch[ziel];
    delete buch[ziel];
    await sSet(ERINNERUNG_KEY, buch);
    if (tagDerRelance) {
      const zurueck = { ...(await sGet(ERINNERUNG_ZURUECK_KEY, null) || {}) };
      zurueck[ziel] = tagDerRelance;
      await sSet(ERINNERUNG_ZURUECK_KEY, zurueck);
    }
    try { await notificationsRepository.zurueckziehen(erinnerungsId(ziel)); }
    catch (err) { console.warn("[todo] Erinnerung zurück", err); }
    await spure({ aktion: "aufgabe_erinnerung_zurueckgenommen",
      akteur: clean(akteur) || (verlaufAkteur() && verlaufAkteur().name) || null,
      ref: ziel, grund: motiv, details: { aufgabeId: ziel } });
    return { id: ziel };
  },

  /** Le registre des rappels partis — lecture pure, pour le banc et pour un
   *  écran qui veut dire « relancé le … » sans le deviner. */
  async erinnerungsBuch() { return { ...(await sGet(ERINNERUNG_KEY, null) || {}) }; },
};

// ------------------------------------------------------------
//  FN-RAPPELS — LA PORTE DES RAPPELS, SERIALISEE (posé EN BAS du fichier pour
//  ne pas décaler les lignes que les Kontrollen citent).
//
//  Deux appels simultanés lisaient le même registre vide et sonnaient deux
//  fois (neu = 2 et neu = 2). Les appels sont mis en file, un à la fois dans
//  ce processus : le second relit le registre écrit par le premier et rend
//  neu = 0. (Deux onglets/appareils distincts ne partagent pas ce verrou ;
//  `meldungUnveraendert` de la cloche reste leur filet.)
// ------------------------------------------------------------
let ERINNERUNG_SCHLOSS = Promise.resolve();
const erinnerungenSendenRoh = todoRepository.aufgabeErinnerungenSenden;
todoRepository.aufgabeErinnerungenSenden = function (arg) {
  const lauf = ERINNERUNG_SCHLOSS.then(() => erinnerungenSendenRoh.call(todoRepository, arg));
  ERINNERUNG_SCHLOSS = lauf.then(() => {}, () => {});
  return lauf;
};

/** Combien de rappels partiraient VRAIMENT maintenant (registre du jour et
 *  retraits du jour déduits) ? Lecture seule : n'écrit rien, ne sonne rien. */
todoRepository.aufgabeErinnerungenVorschau = async function ({ now = new Date(), serverAn = undefined, glockenListen = null } = {}) {
  const S = { ...LEER, ...(await sGet(KOORD_KEY, null) || {}) };
  const faellig = aufgabenErinnerungen(S.todos || [], now);
  const buch = { ...(await sGet(ERINNERUNG_KEY, null) || {}) };
  const zurueck = { ...(await sGet(ERINNERUNG_ZURUECK_KEY, null) || {}) };
  const neu = ohneServerDoppel(faellig.filter((n) => buch[n.aufgabeId] !== n.tag && zurueck[n.aufgabeId] !== n.tag),
    S.todos || [], now, { an: serverAn, listen: glockenListen });   // M13 05.12 : la même règle que l'envoi
  return { faellig: faellig.length, neu: neu.length };
};
// REV-TODO 3 (11.11.2026) — « Übernehmen » d'une proposition, sérialisé : au double tap, le second appel relit le magasin APRÈS le premier et rend null (no-op), au lieu d'un second « übernommen ».
let VORSCHLAG_SCHLOSS = Promise.resolve(); const vorschlagRoh = todoRepository.vorschlagUebernehmen; todoRepository.vorschlagUebernehmen = function (d) { const lauf = VORSCHLAG_SCHLOSS.then(() => vorschlagRoh.call(todoRepository, d)); VORSCHLAG_SCHLOSS = lauf.then(() => {}, () => {}); return lauf; };
