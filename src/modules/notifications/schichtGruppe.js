// ============================================================
//  06.11.2026 · notif-bout-en-bout A12, le GESTE (verdict C.aud-notif,
//  PAIE, Wortlaut 167). La cloche du « Plan senden » porte TOUTES les
//  Schichten d'un homme (`ziel.schichten`, planStille.js). Son bouton
//  « Bestätigen / Ablehnen » appelait l'hôte (App.jsx onEntscheidung) UNE
//  fois, sur `ziel.block/tag` — la 1re Schicht — puis accusait l'avis : les
//  autres restaient offen, sans plus rien pour les rappeler.
//  Ici : l'hôte est appelé pour CHAQUE Schicht de l'avis ; l'avis n'est
//  accusé que si TOUTES ont réussi. En « Bestätigen », un refus de l'hôte
//  (Schicht passée, plus au plan) n'arrête pas les autres. En « Ablehnen »,
//  TOUT refus arrête le geste — la boîte du motif fermée comme un refus de
//  l'hôte : l'hôte (App.jsx) rend `false` dans les deux cas et ne les
//  distingue pas (verdict A.rel-dispo m1). La boîte du motif s'ouvre une
//  fois par Schicht (m2, à regrouper plus tard côté hôte).
// ============================================================

/** Les ziels d'une Schicht que porte l'avis : un par Schicht de `ziel.schichten`, sinon le sien. */
export function schichtZiele(n) {
  const z = (n && n.ziel) || {};
  const liste = Array.isArray(z.schichten) && z.schichten.length > 1 ? z.schichten : null;
  if (!liste) return [z];
  return liste.map((s) => ({ ...z, block: s.block, tag: s.tag, pi: s.pi }));
}

/** Appelle `onEntscheidung(avisPourUneSchicht, kind)` pour chaque Schicht ; vrai si toutes ont réussi. */
export async function gruppeEntscheiden(n, kind, onEntscheidung) {
  const ziele = schichtZiele(n);
  if (ziele.length === 1) return !!(await onEntscheidung(n, kind));
  let alle = true;
  for (const ziel of ziele) {
    const ok = !!(await onEntscheidung({ ...n, ziel }, kind));
    if (!ok) { alle = false; if (kind === "ablehnen") break; }
  }
  return alle;
}
