// ============================================================
//  K4-DUPLIKAT-KOLLISION · Nachtrag 29.10.2026 (Befund K4-PLUS) — DER OFFENE
//  KASTEN FOLGT SEINER IDENTITÄT, NICHT SEINEM PLATZ.
//
//  MESURÉ (src/__tests__/k4/offener-kasten-pglite.test.js, Basis 3.5.5) :
//  deux postes ajoutent un Kasten dans la même seconde (`addB`,
//  `addForDay`). Chacun le pose à l'index 4 et l'ouvre (`openBi = 4`). La
//  fusion range le Kasten de A à 4 et celui de B à 5 ; l'écran de B reprend
//  la semaine fusionnée (`r.woche`, App.jsx saveT) mais `openBi` reste 4 :
//  B tape son titre dans le Kasten de A, la fusion le rend en conflit
//  « blocks.4.titles », et le Kasten de B reste vide.
//
//  LA RÈGLE : on retient, à l'ouverture, l'identité du Kasten (la `sid` de
//  sa première cellule — F1, `emptyBlock` en pose une par jour). Quand la
//  SEMAINE change sans qu'on ait choisi un autre Kasten, et que le Kasten à
//  `openBi` n'est plus celui-là, on le retrouve par sa sid et l'écran le
//  suit. Choisir un autre Kasten (openBi change) retient simplement le
//  nouveau. Un Kasten introuvable (supprimé ailleurs) : rien ne bouge.
//
//  Pur, sans React : `PlanEdit` (App.jsx) l'appelle dans un effet sur
//  [week, openBi] ; `gemerkt` vit dans un useRef.
// ============================================================

/** L'identité d'un Kasten : la première `sid` de jour non vide, ou null. */
export function kastenSid(block) {
  for (const d of (block && block.days) || []) if (d && d.sid) return String(d.sid);
  return null;
}

/**
 * Un pas de l'effet.
 * @param gemerkt { bi, sid } retenu au pas précédent
 * @param openBi  l'index ouvert maintenant (ou null)
 * @param week    la semaine affichée
 * @returns { gemerkt, setzen } — `setzen` : le nouvel index à ouvrir, ou null.
 */
export function offenerKastenSchritt(gemerkt, openBi, week) {
  const g = gemerkt || { bi: null, sid: null };
  const blocks = (week && week.blocks) || [];
  if (openBi == null) return { gemerkt: { bi: null, sid: null }, setzen: null };
  // Un autre Kasten a été CHOISI : on retient le sien.
  if (openBi !== g.bi) return { gemerkt: { bi: openBi, sid: kastenSid(blocks[openBi]) }, setzen: null };
  // La semaine a changé sous le même index : est-ce encore lui ?
  if (!g.sid) return { gemerkt: { bi: openBi, sid: kastenSid(blocks[openBi]) }, setzen: null };
  if (kastenSid(blocks[openBi]) === g.sid) return { gemerkt: g, setzen: null };
  const neu = blocks.findIndex((b) => kastenSid(b) === g.sid);
  if (neu < 0) return { gemerkt: g, setzen: null };
  return { gemerkt: { bi: neu, sid: g.sid }, setzen: neu };
}
