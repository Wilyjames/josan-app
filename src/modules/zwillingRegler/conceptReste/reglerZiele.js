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
import { GETRENNT } from "../leitstand/ziele.js";
import { profilZielStand, istStandard, profilzielWirktAn } from "../eineSeite/sollZieleRein.js";   // HF1 ligne 13

/**
 * @param profil   le code du profil
 * @param opt      { totzeit: totzeitMessen(...) | null, kompass: le Kompass de ce profil | null }
 * @returns null | { profil, glied, rolle, ziele: [{ id, text, messbar, quellen, herkunft, stand }], totzeit: [...] }
 */
export function reglerZielZeile(profil, { totzeit = null, kompass = null, soll = null } = {}) {
  const def = PROFIL_REGELKREISE[String(profil || "")];
  if (!def) return null;
  const r = profilRegelkreis(profil, kompass || { gelesen: false });
  const stand = new Map(r.ziele.map((z) => [z.id, z.stand]));
  const faelleJe = new Map(r.ziele.map((z) => [z.id, z.faelle]));
  // fix:profilziel_wirkt_1223 : les deux moitiés d'un objectif séparé (ziele.js, GETRENNT) portent chacune LEUR Soll ; AUS : l'objectif fusionné d'hier, dont le Soll réglé ne se trouvait pas
  const liste = profilzielWirktAn() ? def.ziele.flatMap((z) => GETRENNT[`${profil}:${z.id}`] || [z]) : def.ziele;
  const ziele = liste.map((z) => ({ id: z.id, text: z.text, messbar: z.regeln.length > 0,
    quellen: [...new Set(z.regeln.map(quelleVon).filter(Boolean))], herkunft: "Startwert Kap. 11", stand: kompass ? stand.get(z.id) : null }))
    // HF1 ligne 13 (zwilling:regler_eine_seite_1213) : `soll` = Map « profil:ziel » → { wert } réglée par la Leitung. L'objectif
    // prend ce Soll (offene Fälle admis) ; mesuré, il est « erreicht » tant que ses cas restent dans ce Soll. Sans Soll : d'hier.
    .map((z) => {
      const s = soll instanceof Map ? soll.get(`${profil}:${z.id}`) : null;
      if (!s) return soll instanceof Map ? { ...z, soll: 0 } : z;
      const faelle = kompass ? (faelleJe.get(z.id) ?? null) : null;
      return { ...z, herkunft: istStandard(s) ? "Standardwert" : "Leitung", soll: s.wert, ...(faelle != null ? { stand: profilZielStand(faelle, s) } : null) };
    });
  const schleifen = TOTZEIT_SCHLEIFEN.filter((b) => b.profil === profil).map((b) => b.key);
  const tz = Array.isArray(totzeit) ? totzeit.filter((t) => schleifen.includes(t.key)) : [];
  return { profil, glied: gliedText(r), rolle: def.rolle, ziele, totzeit: tz };
}
