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
export const ZAEHL_STICHTAG = "2026-11-01T00:00:00+01:00";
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
    return { ...n, gelesen_am: n.gelesen_am || ZAEHL_STICHTAG, bestaetigt_am: n.bestaetigt_am || (n.prioritaet === "kritisch" ? ZAEHL_STICHTAG : n.bestaetigt_am), vorStichtag: true };
  });
  return geaendert ? aus : list;
}
