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
import { logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
import { clean } from "../../lib/format.js";
import { neueVorschlaege } from "./logic.js";
import { aufgabenErinnerungen, erinnerungsId } from "./aufgabe.js";

export { KOORD_KEY };

/** Le registre des rappels déjà partis : `{ <aufgabeId>: "<jour ISO>" }`.
 *  Sidecar propre à ce module — une seule porte l'écrit, et sa sœur l'efface
 *  (« une file par clé : tous les écrivains », 29.09). */
export const ERINNERUNG_KEY = "state:aufgabenerinnerung";

const LEER = { todos: [], ziele: [], berichte: [] };

/** Trace best-effort au Verlauf central (doctrine n°158 : une écriture qui
 *  ne laisse rien derrière elle n'a pas eu lieu) — sans jamais faire échouer
 *  l'action métier. Même forme que chez koordination. */
async function spure(e) {
  try { await logEreignis({ domaene: "koordination", ...e }); }
  catch (err) { console.warn("[todo] Verlauf", err); }
}

export const todoRepository = {
  async uebersicht() { return koordinationRepository.uebersicht(); },

  // CRUD délégué au store partagé.
  async todoSpeichern(a) { return koordinationRepository.todoSpeichern(a); },
  async todoStatus(a) { return koordinationRepository.todoStatus(a); },
  async todoOrganisation(a) { return koordinationRepository.todoOrganisation(a); },
  async todoNachricht(a) { return koordinationRepository.todoNachricht(a); },
  async todoLoeschen(id, grund) { return koordinationRepository.todoLoeschen(id, grund); },

  /** Übernimmt un Vorschlag auto (draft) dans le store — idempotent : si un
   *  todo porte déjà la même vorschlagKey (ou refTabelle+refId), no-op. */
  async vorschlagUebernehmen(draft) {
    const S = { ...LEER, ...(await sGet(KOORD_KEY, null) || {}) };
    const [neu] = neueVorschlaege([draft], S.todos || []);
    if (!neu) return null; // déjà repris
    return koordinationRepository.todoSpeichern({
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
  async aufgabeErinnerungenSenden({ drole = "", akteur = "", schreibRechte = null, now = new Date() } = {}) {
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
    const neue = faellig.filter((n) => buch[n.aufgabeId] !== n.tag);
    for (const n of faellig) {
      try { await notificationsRepository.sende(n); }
      catch (err) { console.warn("[todo] Erinnerung", err); }
    }
    if (neue.length) {
      for (const n of neue) buch[n.aufgabeId] = n.tag;
      await sSet(ERINNERUNG_KEY, buch);
      await spure({ aktion: "aufgabe_erinnert",
        akteur: clean(akteur) || (verlaufAkteur() && verlaufAkteur().name) || null,
        ref: neue.length === 1 ? neue[0].aufgabeId : null,
        nachher: String(neue.length),
        details: { anzahl: neue.length, tag: neue[0].tag,
          aufgaben: neue.map((n) => n.aufgabeId) } });
    }
    return { faellig: faellig.length, neu: neue.length, ids: faellig.map((n) => n.id) };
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
    delete buch[ziel];
    await sSet(ERINNERUNG_KEY, buch);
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
