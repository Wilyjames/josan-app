// ============================================================
//  Hooks Koordination — TanStack Query autour du repository (P5).
//    useKoordination() : todos + ziele + berichte + toutes les actions
//                        (chaque action invalide ["koordination"]).
//  Consommé par les profils Teamleiter (coordination) & GF (cockpit).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { koordinationRepository } from "./repository.js"; import { schalterAn } from "../../data/backendFlag.js";   // TRANCHÉ 11.11 : « seul le poseur efface », derrière un Schalter (Standard AUS)
import { chatRepository } from "../chat/repository.js";

// 29.09.2026 · D4 — le registre des décisions nommées (F5) voyage avec le
// reste : sans lui, la file rouvrirait à chaque chargement un fait que
// quelqu'un a fermé hier, avec son motif.
const LEER = { todos: [], ziele: [], berichte: [], entscheidungen: [] }; export const LOESCHEN_NUR_POSEUR = "koordination:loeschen_nur_poseur";   // docs/schalter/koordination-loeschen-nur-poseur.md

// ------------------------------------------------------------
//  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — « les Berichte reçus ne peuvent
//  être lus QUE PAR CEUX QUI ONT LE DROIT DE LIRE LES BERICHTE ».
//
//  LE HOOK DIT QUI LIT. La porte ne juge pas un appelant qui ne se nomme pas
//  (voir `kv.uebersicht`) : c'est ici, au bord de l'écran, que le profil de la
//  session entre dans la lecture. Le `drole` fait partie de la CLÉ de cache —
//  sans quoi deux profils ouverts côte à côte se partageraient une liste
//  filtrée pour l'un et pas pour l'autre, ce qui est exactement la fuite que
//  l'ordre ferme. Les appelants qui ne passent rien gardent le comportement
//  d'hier : ils lisent des todos et des Ziele, pas une boîte de rapports.
// ------------------------------------------------------------
export function useKoordination({ drole = "", akteur = "", schreibRechte = null } = {}) {
  // ------------------------------------------------------------
  //  BUGS-947 S142-8 / S143-1 — LES DROITS MANQUAIENT A LA CLEF ET AUX DEPS.
  //
  //  `schreibRechte` entre dans la LECTURE (`uebersicht` applique
  //  `berichte_lesen` avec les surcharges des Stammdaten) et dans
  //  `fadenEroeffnen` plus bas, et il n'etait NI dans la clef de cache NI
  //  dans les deps du memo. Le commentaire ci-dessus dit pourtant pourquoi
  //  `drole` y est : « sans quoi deux profils ouverts cote a cote se
  //  partageraient une liste filtree pour l'un et pas pour l'autre, ce qui
  //  est exactement la fuite que l'ordre ferme ». Les surcharges de droits
  //  ouvrent et ferment la MEME porte sans changer le role : quand la
  //  direction retire a quelqu'un `berichte_lesen` pendant sa session, la
  //  clef ne bouge pas, le cache rend la liste d'avant, et l'homme continue
  //  de lire des rapports qu'il n'a plus le droit de lire — jusqu'au prochain
  //  refetch. `fadenEroeffnen` gardait de son cote la fermeture perimee.
  //
  //  Une serialisation STABLE, donc : `JSON.stringify` d'un objet dont l'ordre
  //  des clefs peut changer rendrait deux chaines pour un meme droit et
  //  reviderait le cache sans raison. On trie.
  // ------------------------------------------------------------
  const rechteKey = stabilerRechteSchluessel(schreibRechte);
  const q = useQuery({
    queryKey: ["koordination", "uebersicht", drole || "", akteur || "", rechteKey],
    queryFn: () => koordinationRepository.uebersicht({ drole, akteur, schreibRechte }),
  });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["koordination"] })
      .then(() => {}, (e) => console.warn("[koordination] Auffrischung", e));
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args); await refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      // 30.09.2026 · D5 — LA LECTURE A-T-ELLE EU LIEU ? `todos: []` répond
      // « aucune » aussi bien quand le magasin est vide que quand la porte
      // n'a rien rendu, et un écran ne peut pas distinguer les deux. Ce champ
      // le dit, et il est le SEUL à le dire : les quinze appelants d'hier
      // gardent leur repli `[]` et ne changent pas d'un caractère.
      // `q.data === undefined` couvre les deux cas où rien n'est revenu — la
      // première lecture et le refus (`q.isError`) — et ne ment dans aucun.
      gelesen: q.data !== undefined && !(q.data && q.data.leseFehler),   // N2 13.12 : une lecture TOMBÉE (sGet rend le repli, repository.leseFehler) n'est pas « lue » — chaque appelant montre alors « nicht gemessen », jamais « 0 offen »
      todos: daten.todos || [], leseFehler: !!(q.data && q.data.leseFehler),
      ziele: daten.ziele || [],
      berichte: daten.berichte || [],
      // 29.09.2026 · D4 — les décisions NOMMÉES, telles que le magasin les
      // porte. C'est le `welt.akten` que la file consulte pour savoir ce qui
      // ne doit plus revenir (`lib/entscheidungen.js`).
      entscheidungen: daten.entscheidungen || [],
      // 01.10.2026 · S4 (Wortlaut 274, §9) — LES REPORTS ET LES REFUS MOTIVÉS.
      // Ils ne FERMENT rien : le Kompass s'en sert pour ranger une tâche
      // jusqu'à sa date, et pour écrire un refus À CÔTÉ d'une tâche qui
      // reste. `null` tant que la lecture n'a pas eu lieu — `[]` dirait
      // « aucun report », et l'écran afficherait une liste qui paraît à jour.
      entscheidungAufschuebe: q.data === undefined ? null : (daten.entscheidungAufschuebe || []),
      refresh,
      todoSpeichern: aktion((a) => koordinationRepository.todoSpeichern(a)),
      // 07.10.2026 · Q5 — LE FIL D UN FAIT DELEGUE. Ordre de Proprietaire : « il
      // doit pouvoir avoir un chat avec le gerant du profil concerné ». La
      // porte est ici, chez l integrateur, comme les trois autres : l ecran
      // ne connait aucun magasin. Elle ne RAFRAICHIT pas la Koordination —
      // un message n est pas une tache, et invalider la file a chaque mot
      // echange la ferait clignoter sans raison.
      fadenEroeffnen: (ouverture) => chatRepository.dispoSenden(
        ouverture.konvId, ouverture.msg, { drole, schreibRechte }),
      todoStatus: aktion((a) => koordinationRepository.todoStatus(a)),
      todoOrganisation: aktion((a) => koordinationRepository.todoOrganisation(a)), faktenGesehen: aktion((a) => koordinationRepository.faktenGesehen(a)),   /* GF-21 · K23.7 : l'écran du Morgen-Digest note ce qu'il a VU ; au troisième jour, la porte pose la tâche au Teamleiter */
      todoOrganisationAkzeptieren: aktion((a) => koordinationRepository.todoOrganisationAkzeptieren(a)),
      // 04.09.2026 — R6 : les deux retours que l'audit a nommés.
      todoOrganisationZurueckziehen: aktion((a) => koordinationRepository.todoOrganisationZurueckziehen(a)),
      todoPruefungAufheben: aktion((a) => koordinationRepository.todoPruefungAufheben(a)),
      todoNachricht: aktion((a) => koordinationRepository.todoNachricht(a)),
      todoLoeschen: aktion((a, grund) => koordinationRepository.todoLoeschen(a, grund, (drole && (() => { try { return schalterAn(LOESCHEN_NUR_POSEUR); } catch { return false; } })()) ? { rolle: drole } : undefined)),   // TRANCHÉ 11.11 (BUGS-947 S144-4) : Schalter EIN → la porte reçoit le profil et seul le poseur (ou plus haut) jette ; AUS (Standard) → comme hier
      zielSpeichern: aktion((a) => koordinationRepository.zielSpeichern(a)),
      // 04.09.2026 (19 h 55) — Proprietaire : « celui chez qui c'est fixé doit
      // pouvoir faire une Rückmeldung comme quoi le Ziel est erledigt ».
      zielRueckmelden: aktion((a) => koordinationRepository.zielRueckmelden(a)),
      zielStatus: aktion((a) => koordinationRepository.zielStatus(a)),
      zielLoeschen: aktion((a, grund) => koordinationRepository.zielLoeschen(a, grund)),
      berichtSpeichern: aktion((a) => koordinationRepository.berichtSpeichern(a)),
      // 04.09.2026 (14 h 32) — Proprietaire : « le Bericht doit aussi être
      // ARCHIVABLE ». Ranger n'efface rien, et le retour demande un motif.
      berichtArchivieren: aktion((a) => koordinationRepository.berichtArchivieren(a)),
      berichtWiederherstellen: aktion((a) => koordinationRepository.berichtWiederherstellen(a)),
      // 05.09.2026 (09 h 05) — le classement de la boîte, l'accusé chez
      // l'auteur, et la pièce jointe retirée sans être détruite.
      berichtStatusSetzen: aktion((a) => koordinationRepository.berichtStatusSetzen(a)),
      berichtGelesen: aktion((a) => koordinationRepository.berichtGelesen(a)),
      // 29.09.2026 (D3, update 6) — la marque de lecture avec son historique
      // complet, et la pièce qui arrive APRÈS le dépôt (datée, signée). Le
      // lecteur unique est monté dans les deux écrans : les deux passent par
      // ces deux portes-là, jamais par une copie locale.
      berichtAlsGelesen: aktion((a) => koordinationRepository.berichtAlsGelesen(a)),
      berichtAnlageNachreichen: aktion((a) => koordinationRepository.berichtAnlageNachreichen(a)),
      berichtAnlageEntfernen: aktion((a) => koordinationRepository.berichtAnlageEntfernen(a)),
      berichtLoeschen: aktion((a, grund) => koordinationRepository.berichtLoeschen(a, grund)),
      // 29.09.2026 · D4 — fermer un fait par une décision nommée, et le
      // chemin de retour qui va avec. Les deux portes exigent leur motif.
      entscheidungSchliessen: aktion((a) => koordinationRepository.entscheidungSchliessen(a)),
      entscheidungZuruecknehmen: aktion((a) => koordinationRepository.entscheidungZuruecknehmen(a)),
      // 01.10.2026 · S4 — le report, le refus motivé et leur chemin de retour
      // commun. Les trois exigent leur motif ; le report exige en plus sa date.
      entscheidungVertagen: aktion((a) => koordinationRepository.entscheidungVertagen(a)),
      entscheidungAblehnen: aktion((a) => koordinationRepository.entscheidungAblehnen(a)),
      entscheidungAufschubZuruecknehmen: aktion((a) => koordinationRepository.entscheidungAufschubZuruecknehmen(a)),
    };
    // `drole` et `rechteKey` entrent dans les deps : `fadenEroeffnen` les
    // capture, et une fermeture qui porte des droits perimes ouvre un fil au
    // nom d'un droit retire (BUGS-947 S142-8 / S143-1).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, drole, rechteKey]);
}

/** Une clef STABLE pour une matrice de droits : deux objets qui portent les
 *  memes droits rendent la MEME chaine, quel que soit l'ordre de leurs clefs.
 *  `null`/absent rend "" — « aucune surcharge » est un etat, pas un objet. */
function stabilerRechteSchluessel(rechte) {
  if (!rechte || typeof rechte !== "object") return "";
  const teile = [];
  for (const k of Object.keys(rechte).sort()) {
    const v = rechte[k];
    teile.push(k + ":" + (Array.isArray(v) ? [...v].map(String).sort().join(",")
      : (v && typeof v === "object" ? stabilerRechteSchluessel(v) : String(v))));
  }
  return teile.join("|");
}
