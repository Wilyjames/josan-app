// V2-MZ · A53-2 (19.12.2026) — E-9 « für mein Profil » dans « Auch in deiner Liste » (clé fix:v2_a53_rueckweg_1219).
/** A53-2 · E-9 « für mein Profil » : `fuerMich` (serveur, sous la clé) — champ absent (serveur d'hier, clé éteinte) → pas de filtre. */
export function gemeinsamFiltern(alle, nurMeins) {
  const filter = Array.isArray(alle) && alle.some((e) => typeof e.fuerMich === "boolean"); const meine = filter ? alle.filter((e) => e.fuerMich === true) : alle || [];
  return { filter, meine, liste: filter && nurMeins ? meine : alle || [] };
}
/** A53-4 — le CHIFFRE de la liste commune, compté comme la liste s'ouvre (« für mein Profil » quand le serveur le dit) ;
 *  champ absent (clé éteinte, serveur d'hier) → toute la liste, comme hier. Liste non lue → null. */
export const gemeinsamZahlMeine = (l) => (Array.isArray(l) ? gemeinsamFiltern(l, true).liste.length : null);
/** A53-4 — la liste que les COMPTEURS lisent (libellule, « Heute zuerst ») : « für mein Profil » quand le serveur le dit ;
 *  champ absent → la liste elle-même (même référence). */
export const gemeinsamMeine = (l) => (Array.isArray(l) ? gemeinsamFiltern(l, true).liste : l);
