// ============================================================
//  03.11.2026 · LE COMPTEUR REPART DU 01.11.2026 (Inhaber : « les
//  notifications doivent être zurückgesetzt et compter à partir du
//  01.11.2026 pour tous les profils »).
//  UNE seule règle, lue par la cloche (badge + « À traiter »), le panneau et
//  les non-lus du Dispo-Team : ce qui est daté d'AVANT le 01.11.2026 (minuit,
//  Berlin) ne compte plus et ne se montre plus comme non lu. Rien n'est
//  effacé, aucune ligne n'est réécrite, aucune migration : l'historique reste
//  lisible tel quel. Une entrée SANS date compte (on ne cache pas ce qu'on ne
//  sait pas dater).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";   // P100 b3-2 : l'interrupteur glocke:stichtag_accuse_knopf

export const ZAEHL_STICHTAG = "2026-11-01T00:00:00+01:00";
// ============================================================
//  P3 P100 · part b3-2, 14.11.2026 — UNE NOTFALL D'AVANT LE 01.11 N'AVAIT
//  AUCUN GESTE, PAS MÊME L'ACCUSÉ OBLIGATOIRE.
//
//  Mesuré sur le code du gel : une ma_notfall du 28.10 (kritisch), lue par la
//  chaîne de la cloche (alsGelesenVorStichtag puis aktionenFuer), rendait
//  `istOffen false` ET `actions: (aucune)`. La même du 05.11 rendait
//  `bestaetigen:ack, snooze:snooze`. Le compteur du propriétaire pose
//  `bestaetigt_am` pour une kritisch — c'est ce qui la sort du badge, et c'est
//  juste. Mais `aktionenFuer` lit ce MÊME champ pour l'accusé §5
//  (« l'accusé de lecture obligatoire n'est jamais perdu ») : un accusé que
//  PERSONNE n'a donné faisait donc disparaître le seul geste qu'une Notfall
//  doit toujours porter. Constat d'origine : coord/preuves-anrufen,
//  PREUVE-B3.md:46 (06.11, « mineur b3-2 »).
//
//  LA LISTE DIT MAINTENANT CE QU'ELLE A FABRIQUÉ : `stichtagAccuse: true`
//  marque un accusé posé par le compteur, pas par un lecteur. Le marquage est
//  écrit dans les DEUX états de l'interrupteur — c'est une information, pas un
//  comportement ; seule l'OFFRE du bouton (logic.js#aktionenFuer) est derrière
//  la clé. Le compte ne bouge pas : `istOffen` reste false, le badge et
//  « Zu erledigen » ne remontent pas d'une unité. C'est le GESTE qui revient,
//  pas le chiffre. Rien n'est écrit en base, aucune migration : le marquage ne
//  vit que dans la copie que la cloche lit, comme `vorStichtag` depuis le 03.11.
//  Banc : src/__tests__/rappels-1114/p100-b3-2-notfall-avant-stichtag.test.js.
//  Fiche : docs/schalter/glocke-stichtag-accuse-knopf.md.
// ============================================================
export const STICHTAG_ACCUSE_SCHALTER = "glocke:stichtag_accuse_knopf";
/** L'accusé fabriqué par le compteur reporte-t-il son bouton ? (AUS : non.) */
export function stichtagAccuseKnopfAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(STICHTAG_ACCUSE_SCHALTER) === true; } catch { return false; }   // interrupteur illisible : AUS
}
const STICHTAG_MS = Date.parse(ZAEHL_STICHTAG);

/** Vrai si l'horodatage tombe AVANT le 01.11.2026 (Berlin). */
export function vorStichtag(ts) {
  if (ts == null || ts === "") return false;
  const t = typeof ts === "number" ? ts : Date.parse(String(ts));
  return Number.isFinite(t) && t < STICHTAG_MS;
}

/** Une notification compte-t-elle encore (badge, « à traiter », non lu) ? */
export const zaehltNoch = (n) => !!n && !vorStichtag(n.created_at || n.ts);

/** Ce que la cloche lit : la liste du serveur, où tout ce qui date d'avant le
 *  01.11.2026 est TENU POUR LU (et, pour une kritisch, pour accusé) — à
 *  l'affichage seulement, marqué `vorStichtag`. La base n'est pas touchée.
 *  Le badge (`zaehleUngelesen`), « Zu erledigen » (`istOffen`) et le panneau
 *  lisent tous cette même liste : un seul chiffre partout. */
export function alsGelesenVorStichtag(list) {
  if (!Array.isArray(list)) return list;
  let geaendert = false;
  const aus = list.map((n) => {
    if (zaehltNoch(n) || (n.gelesen_am && n.bestaetigt_am)) return n;
    geaendert = true;
    const accuseFabrique = !n.bestaetigt_am && n.prioritaet === "kritisch";   // b3-2 : on DIT ce qu'on fabrique
    return { ...n, gelesen_am: n.gelesen_am || ZAEHL_STICHTAG, bestaetigt_am: accuseFabrique ? ZAEHL_STICHTAG : n.bestaetigt_am, vorStichtag: true,
      ...(accuseFabrique ? { stichtagAccuse: true } : {}) };
  });
  return geaendert ? aus : list;
}
