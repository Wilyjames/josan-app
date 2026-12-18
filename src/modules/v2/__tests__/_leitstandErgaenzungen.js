// ============================================================
//  V2 · LISTE NOMMÉE DES COMPLÉMENTS PERMIS DE zwillingRegler/leitstand/Leitstand.jsx (arbitrage COORD 21:55, 18.12).
//  Leitstand.jsx est comparé à l'octet à sa base par les gardes lage-voll-1218 ⑤, terrain-1218 ⑤ et ecrans-echt-1218 ⑤.
//  Plusieurs lots le complètent (aucune ligne ajoutée) ; chaque entrée = le lot, la ligne, le texte EXACT ajouté (`neu`) et
//  ce qu'il remplace (`alt`). `leitstandOhneErgaenzungen` retire exactement ces textes, sur LEUR ligne seulement : un
//  complément absent de la liste reste, et la comparaison à l'octet tombe (contre-épreuve : leitstand-ergaenzungen-1218).
//  Un lot pas encore fusionné : son texte est absent, rien n'est retiré, la comparaison reste juste.
//  Prochain : SELBST (l.343 / l.346), à ajouter par SELBST avec son PRÊT.
// ============================================================
export const LEITSTAND = "src/modules/zwillingRegler/leitstand/Leitstand.jsx";

export const LEITSTAND_ERGAENZUNGEN = Object.freeze([
  { lot: "MZ-A", zeile: 343, neu: " onGehZu={kachelGehZu(onGehZu, { heute })} zeitraumStart={kachelRueckZeitraum() || undefined} />", alt: " onGehZu={onGehZu} />" },
  { lot: "MZ-A", zeile: 348, neu: ' import { kachelGehZu, kachelRueckZeitraum } from "../../v2/ansicht/warum/kachelWeg.js";', alt: "" },
  { lot: "QUELLEN-L4", zeile: 318, neu: "{bedingungenLibellDazu(bed)}{/* QUELLEN L4 (concept:v2_bedingungen_libell_1218 ; AUS : rien) */}", alt: "" },
  { lot: "QUELLEN-L4", zeile: 350, neu: ' import { bedingungenLibellDazu } from "../../v2/ansicht/bedingungen/BedingungenLibell.jsx";', alt: "" },
].map(Object.freeze));

/** Leitstand.jsx sans les compléments permis (ligne par ligne ; un texte ailleurs que sur sa ligne n'est PAS retiré). */
export function leitstandOhneErgaenzungen(s, liste = LEITSTAND_ERGAENZUNGEN) {
  const z = String(s).split("\n");
  for (const e of liste) {
    const i = e.zeile - 1;
    if (i < 0 || i >= z.length) continue;
    const n = z[i].split(e.neu).length - 1;
    if (n === 1) z[i] = z[i].replace(e.neu, e.alt);
  }
  return z.join("\n");
}
