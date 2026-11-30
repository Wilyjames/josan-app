// ============================================================
//  MOBIL-B (30.11.2026) — LA RÈGLE DU <Hinweis>, sans DOM, pour le banc.
//
//  Un `title` ne s'affiche qu'au survol d'une souris : au doigt, l'information
//  qu'il porte n'existe pas (diagnostic mobile P2-5 : « Zertifikat /
//  Arbeitszeit prüfen », « BÜP-Schein abgelaufen », la marge, l'escalade, le
//  droit aux congés…). Le <Hinweis> la montre au TAP et au FOCUS.
//
//  Les événements, dans l'ordre où un navigateur les donne :
//    tap      → pointerdown, focus, click        → OUVERT (un tap, une ouverture)
//    tap bis  → pointerdown, click               → FERMÉ  (le même tap referme)
//    clavier  → focus                            → OUVERT ; Entrée / Espace bascule
//    Échap, tap ailleurs, défilement, perte du focus → FERMÉ
//  Le focus venu d'un pointeur n'ouvre PAS : sinon le `click` qui le suit
//  refermerait aussitôt ce que le focus vient d'ouvrir.
// ============================================================

/** L'état suivant. `zustand` = { offen, zeiger } ; `ereignis` = un nom. */
export function hinweisSchritt(zustand, ereignis) {
  const z = { offen: !!(zustand && zustand.offen), zeiger: !!(zustand && zustand.zeiger) };
  switch (ereignis) {
    case "zeiger": return { ...z, zeiger: true };
    case "fokus": return z.zeiger ? z : { ...z, offen: true };
    case "klick": return { offen: !z.offen, zeiger: false };
    case "taste": return { offen: !z.offen, zeiger: false };   // Entrée, Espace
    case "escape": case "aussen": case "rollen": case "blur": return { offen: false, zeiger: false };
    default: return z;
  }
}

/** La place de la bulle, en coordonnées de la fenêtre : sous l'élément,
 *  au-dessus quand la place manque en bas ; jamais hors de l'écran à
 *  gauche ou à droite (marge de 8 px). `rect` = getBoundingClientRect(). */
export function hinweisPlatz(rect, fenster, bubble = { w: 280, h: 60 }) {
  const rand = 8;
  const W = Math.max(0, Number(fenster && fenster.w) || 0), H = Math.max(0, Number(fenster && fenster.h) || 0);
  const breite = Math.max(0, Math.min(Number(bubble.w) || 280, W - 2 * rand));
  const r = rect || { left: 0, top: 0, bottom: 0, width: 0 };
  const mitte = r.left + (r.width || 0) / 2;
  const links = Math.round(Math.min(Math.max(rand, mitte - breite / 2), Math.max(rand, W - rand - breite)));
  const unten = r.bottom + 6;
  const oben = H && unten + (Number(bubble.h) || 60) > H - rand && r.top - 6 - (Number(bubble.h) || 60) >= rand;
  return oben ? { left: links, bottom: Math.round(H - r.top + 6), maxWidth: breite } : { left: links, top: Math.round(unten), maxWidth: breite };
}
