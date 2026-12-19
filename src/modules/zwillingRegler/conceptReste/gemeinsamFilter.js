// V2-MZ · A53-2 (19.12.2026) — E-9 « für mein Profil » dans « Auch in deiner Liste » (clé fix:v2_a53_rueckweg_1219).
/** A53-2 · E-9 « für mein Profil » : `fuerMich` (serveur, sous la clé) — champ absent (serveur d'hier, clé éteinte) → pas de filtre. */
export function gemeinsamFiltern(alle, nurMeins) {
  const filter = Array.isArray(alle) && alle.some((e) => typeof e.fuerMich === "boolean"); const meine = filter ? alle.filter((e) => e.fuerMich === true) : alle || [];
  return { filter, meine, liste: filter && nurMeins ? meine : alle || [] };
}
