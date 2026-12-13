// ============================================================
//  Z1 · C16 (13.12.2026) — LA MATRICE DU REGLER AVEC LES OBJECTIFS PAR PROFIL (concept ch. 15 : « Une matrice : profil,
//  titulaire, Vertretung, objectifs, niveau d'autonomie. Tout est prérempli » ; clé zwilling:concept_reste_1213).
//
//  Pour chaque profil de la matrice : le maillon ou la condition qu'il tient, ses objectifs (valeurs de départ du ch. 11,
//  préremplies), pour chacun : mesurable ou non, la source qui le mesure, l'origine du Soll (« Startwert Kap. 11 » tant
//  que la propriétaire ne l'a pas réglé), et le temps mort de sa boucle quand le profil tient un maillon mesuré.
//  Pur : ni React, ni réseau.
// ============================================================
import { PROFIL_REGELKREISE, gliedText, profilRegelkreis } from "../etape4/profilRegelkreis.js";
import { quelleVon } from "./frische.js";
import { TOTZEIT_SCHLEIFEN } from "./totzeit.js";

/**
 * @param profil   le code du profil
 * @param opt      { totzeit: totzeitMessen(...) | null, kompass: le Kompass de ce profil | null }
 * @returns null | { profil, glied, rolle, ziele: [{ id, text, messbar, quellen, herkunft, stand }], totzeit: [...] }
 */
export function reglerZielZeile(profil, { totzeit = null, kompass = null } = {}) {
  const def = PROFIL_REGELKREISE[String(profil || "")];
  if (!def) return null;
  const r = profilRegelkreis(profil, kompass || { gelesen: false });
  const stand = new Map(r.ziele.map((z) => [z.id, z.stand]));
  const ziele = def.ziele.map((z) => ({ id: z.id, text: z.text, messbar: z.regeln.length > 0,
    quellen: [...new Set(z.regeln.map(quelleVon).filter(Boolean))], herkunft: "Startwert Kap. 11", stand: kompass ? stand.get(z.id) : null }));
  const schleifen = TOTZEIT_SCHLEIFEN.filter((b) => b.profil === profil).map((b) => b.key);
  const tz = Array.isArray(totzeit) ? totzeit.filter((t) => schleifen.includes(t.key)) : [];
  return { profil, glied: gliedText(r), rolle: def.rolle, ziele, totzeit: tz };
}
