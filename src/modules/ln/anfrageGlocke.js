// ============================================================
//  NUIT 1121 (M8.lnw) — LA CLOCHE D'UNE RÉCLAMATION DE LN S'ÉTEINT QUAND ELLE
//  EST SERVIE (§11.1 : résolu, pas seulement lu ; l'émetteur retire par l'id
//  déterministe `ln-anfrage:<id>:<ma>` qu'il avait posé).
//
//  Deux retraits, tous deux EN TÂCHE DE FOND et best-effort — ni la clôture ni
//  le dépôt ne les attendent (hors ligne, le geste rend la main sans délai
//  réseau) :
//   · `lnAnfrageGlockenAus` : à la clôture (`erledigen`, côté Disposition),
//     la cloche de chaque destinataire tombe ;
//   · `lnAnfrageGlockeNachUpload` : le Mitarbeiter qui vient de déposer retire
//     SA copie — c'est aussi tout ce que le serveur lui permet
//     (`glocke_zurueckziehen` : sa propre copie).
//
//  Fichier à part : anfrageRepository.js et hooks.js sont cités PAR NUMÉRO DE
//  LIGNE (essais du Gate Sweep, lauf4/kontrollen) — leurs appels y sont posés
//  en fin de ligne existante, aucune ligne n'y bouge.
// ============================================================
import { sGet } from "../../lib/storage.js";
import { gleicherName } from "../../lib/format.js";
import { notificationsRepository } from "../notifications/repository.js";
import { lnAnfrageMaErfuelltAn } from "./anfrageErfuellt.js";   // AUS (défaut) : aucun retrait, comme aujourd'hui

const LNANFRAGE_KEY = "state:lnanfragen";   // = LNANFRAGE_KEY d'anfrageRepository.js (pas d'import croisé)
const glockenId = (a, e) => "ln-anfrage:" + a.id + ":" + e.id;
const imHintergrund = (ids) => {
  Promise.resolve().then(() => notificationsRepository.zurueckziehenAlle(ids))
    .catch((e) => console.warn("[ln-anfrage] Glocke zurückziehen", e));
};

/** Clôture d'une box : `liste` est le magasin lu AVANT l'écriture ; les demandes ouvertes de `key` perdent leurs cloches. */
export function lnAnfrageGlockenAus(liste, key) {
  if (!lnAnfrageMaErfuelltAn()) return 0;
  const ids = [];
  for (const a of Array.isArray(liste) ? liste : []) {
    if (!a || a.key !== key || a.status !== "offen") continue;
    for (const e of a.empfaenger || []) if (e && e.id) ids.push(glockenId(a, e));
  }
  if (ids.length) imHintergrund(ids);
  return ids.length;
}

/** Après un dépôt réussi du Mitarbeiter. `key` = la clé du Nachweis (`<semaine>|<bloc>|<jour>`).
 *  Rend le nombre de cloches retirées. Ne jette jamais. */
export async function lnAnfrageGlockeNachUpload({ key, maId, name } = {}) {
  if (!lnAnfrageMaErfuelltAn()) return 0;
  try {
    const teile = String(key || "").split("|");
    if (teile.length < 3) return 0;
    const box = teile.slice(0, -1).join("|");
    const ids = [];
    for (const a of (await sGet(LNANFRAGE_KEY, [])) || []) {
      if (!a || a.key !== box || a.status !== "offen") continue;
      for (const e of a.empfaenger || [])
        if (e && e.id && ((maId && e.id === maId) || (e.name && gleicherName(e.name, name)))) ids.push(glockenId(a, e));
    }
    if (!ids.length) return 0;
    const r = await notificationsRepository.zurueckziehenAlle(ids);
    return (r && Number(r.entfernt)) || 0;
  } catch (e) { console.warn("[ln-anfrage] Glocke nach Upload", e); return 0; }
}

/** M10-B2 (04.12) — UNE RELANCE VERS D'AUTRES DESTINATAIRES (équipe → Sakra planifié entre-temps) : `anfordern` remplace
 *  `empfaenger`, et les cloches des anciens destinataires n'étaient plus connues de personne (ni de la clôture, ni du dépôt).
 *  Elles tombent ici, à la relance (ils ne sont plus destinataires). Même interrupteur que les deux retraits ci-dessus. */
export function lnAnfrageAlteEmpfaengerAus(alt, empfaenger) {
  if (!alt || !lnAnfrageMaErfuelltAn()) return 0;
  const bleiben = new Set((Array.isArray(empfaenger) ? empfaenger : []).filter((e) => e && e.id).map((e) => e.id));
  const ids = (alt.empfaenger || []).filter((e) => e && e.id && !bleiben.has(e.id)).map((e) => glockenId(alt, e));
  if (ids.length) imHintergrund(ids);
  return ids.length;
}
