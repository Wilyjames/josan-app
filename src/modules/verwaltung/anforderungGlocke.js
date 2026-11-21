// ============================================================
//  Nuit 21.11.2026 · M8.personal — « DOKUMENT ANGEFORDERT » SE SOLDE QUAND LA PIÈCE EST LÀ.
//
//  `dokumentAnfordern` (repository.js) pose chez le Mitarbeiter la cloche
//  `dokument-angefordert:<maId>:<typId>` ; son profil en fait un carton
//  « Dokument angefordert … · von der Verwaltung ». Aucune porte ne la
//  retirait : la pièce enregistrée, l'homme gardait la réclamation jusqu'à la
//  marquer lue lui-même. §11.1 : « la notification disparaît quand le problème
//  est résolu », et « chaque repository retire sa cloche au moment où il règle
//  le fait » (notifications/aufraeumen.js).
//
//  LE FAIT EST RÉGLÉ quand une pièce de CE type entre au dossier de CET homme :
//  une pièce neuve, ou la même pièce avec une autre date (le renouvellement).
//  Une note ajoutée, un contrôle coché ne règlent rien : la cloche reste.
//
//  En tâche de fond et sans jamais lever : l'enregistrement d'une pièce
//  n'attend pas la porte des cloches (hors ligne, réseau mort).
//  Module propre : repository.js est cité par numéro de ligne.
//
//  INTERRUPTEUR `verwaltung:anforderung_erledigt_1121`, AUS (verdict M6 x54z :
//  le lot RETIRE quelque chose que le travailleur voit → clé neuve éteinte).
//   · AUS (défaut, pas d'entrée) : aujourd'hui, octet pour octet —
//     `dokumentSpeichern` n'appelle pas `anforderungErledigen`, aucune cloche touchée ;
//   · « an » : la pièce enregistrée retire sa réclamation, en tâche de fond.
//  Fiche : docs/schalter/verwaltung-anforderung-erledigt-1121.md.
//  Banc : src/__tests__/nuit-1121-personal/dokument-angefordert-erledigt.test.js
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";

export const ANFORDERUNG_ERLEDIGT = "verwaltung:anforderung_erledigt_1121";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function anforderungErledigtAn() { try { return schalterAn(ANFORDERUNG_ERLEDIGT) === true; } catch { return false; } }

/** L'id de la cloche de réclamation — la forme que `dokumentAnfordern` écrit. */
export const anforderungGlockeId = (maId, typId) => {
  const m = clean(maId), t = clean(typId);
  return m && t ? `dokument-angefordert:${m}:${t}` : null;
};

/** La pièce `neu` règle-t-elle une réclamation ? → l'id à retirer, sinon null. Pur. */
export function erledigteAnforderung(neu, alt = null) {
  if (!neu) return null;
  const neuDatum = !alt || (alt.ablaufAm || null) !== (neu.ablaufAm || null)
    || (alt.ausgestelltAm || null) !== (neu.ausgestelltAm || null);
  return neuDatum ? anforderungGlockeId(neu.mitarbeiterId, neu.typId) : null;
}

/** Retire la réclamation que `neu` règle. `repo` : la porte des cloches. Ne lève jamais. */
export async function anforderungErledigen(neu, alt, repo) {
  const id = erledigteAnforderung(neu, alt);
  if (!id || !repo) return { entfernt: 0 };
  try { return (await repo.zurueckziehenAlle([id])) || { entfernt: 0 }; }
  catch (e) { console.warn("[verwaltung] Glocke der Anforderung", e); return { entfernt: 0 }; }
}
