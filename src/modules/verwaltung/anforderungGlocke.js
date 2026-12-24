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
import { geregelteSammlungen } from "./anforderungSammeln.js";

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

/** Une demande de plusieurs pièces (anforderungSammeln.js) part avec la dernière, pas avant ; sa cloche porte l'id d'une de ses pièces. */
export async function mitSammlungen(ids, neu, liste, repo) {
  const l = typeof repo.meldungenVomTyp === "function" ? (await repo.meldungenVomTyp(["dokument_angefordert"]).catch(() => [])) || [] : [], s = geregelteSammlungen(l, neu, liste);
  return [...new Set([...ids.filter((x) => !s.bleibt.includes(x)), ...s.weg])];
}

/** Retire la réclamation que `neu` règle. `repo` : la porte des cloches. Ne lève jamais. */
export async function anforderungErledigen(neu, alt, repo, liste = []) {
  const id = erledigteAnforderung(neu, alt);
  if (!id || !repo) return { entfernt: 0 };
  try { return (await repo.zurueckziehenAlle(await mitSammlungen([id], neu, liste, repo))) || { entfernt: 0 }; }
  catch (e) { console.warn("[verwaltung] Glocke der Anforderung", e); return { entfernt: 0 }; }
}

// ============================================================
//  Nuit 21.11.2026 · M8.lnw — LA RÉCLAMATION DU DATENCENTER SE SOLDE AUSSI.
//
//  « 📨 Dokument anfordern » du Datencenter (datencenter/repository.js
//  `unterlageAnfordern`) pose chez le porteur la cloche
//  `unterlage-angefordert:md:<id de l'entrée maDokumente>` — « Dokument läuft
//  ab — bitte neues Dokument hochladen ». Aucune porte ne la retirait.
//  LE FAIT EST RÉGLÉ au même endroit que ci-dessus (`dokumentSpeichern`) :
//   · le renouvellement de CETTE entrée (autre date) retire SA cloche ;
//   · une pièce NEUVE du même homme et du même type retire celles des entrées
//     plus anciennes de ce type (c'est elle, le « neues Dokument »).
//  Une note, un contrôle coché, la pièce d'un autre homme ou d'un autre type :
//  rien ne tombe.
//
//  INTERRUPTEUR PROPRE `datencenter:unterlage_glocke_erledigt_1121`, AUS —
//  indépendant de celui du dessus : chaque clé garde SA cloche, aucun ordre
//  d'allumage. AUS = aujourd'hui : aucun retrait demandé.
//  Accroché à `anforderungErledigen.unterlage` : repository.js importe déjà
//  cette fonction, sa ligne d'import ne bouge pas (elle est partagée cette nuit).
//  Fiche : docs/schalter/datencenter-unterlage-glocke-erledigt-1121.md
//  Banc : src/__tests__/nuit-1121/lnw-unterlage-angefordert-erledigt.test.js
// ============================================================
export const UNTERLAGE_GLOCKE_ERLEDIGT = "datencenter:unterlage_glocke_erledigt_1121";
export function unterlageGlockeErledigtAn() { try { return schalterAn(UNTERLAGE_GLOCKE_ERLEDIGT) === true; } catch { return false; } }

/** L'id de la cloche du Datencenter pour l'entrée `id` de maDokumente. */
export const unterlageGlockeId = (id) => (clean(id) ? `unterlage-angefordert:md:${clean(id)}` : null);

/** Les réclamations du Datencenter que `neu` règle. `liste` : maDokumente AVANT l'écriture. Pur. */
export function erledigteUnterlagen(neu, alt = null, liste = []) {
  if (!erledigteAnforderung(neu, alt)) return [];
  if (alt) return [unterlageGlockeId(alt.id)].filter(Boolean);
  return (Array.isArray(liste) ? liste : [])
    .filter((d) => d && !d.deletedAt && d.id !== neu.id && d.mitarbeiterId === neu.mitarbeiterId && d.typId === neu.typId)
    .map((d) => unterlageGlockeId(d.id)).filter(Boolean);
}

/** Sous sa clé, retire en tâche de fond. Ne lève jamais, ne rend rien à attendre. */
anforderungErledigen.unterlage = function unterlageErledigen(neu, alt, liste, repo) {
  try {
    if (!unterlageGlockeErledigtAn() || !repo) return;
    const ids = erledigteUnterlagen(neu, alt, liste);
    if (!ids.length) return;
    Promise.resolve().then(() => repo.zurueckziehenAlle(ids)).catch((e) => console.warn("[verwaltung] Glocke der Unterlage", e));
  } catch (e) { console.warn("[verwaltung] Glocke der Unterlage", e); }
};
