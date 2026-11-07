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
//  la règle dépend de l'hôte (voir PROTOCOLE 2 plus bas, mineurs m1/m2) :
//  hôte du protocole 2, seul l'abandon de la boîte arrête, et le motif est
//  saisi une fois ; hôte d'avant, tout `false` arrête (il ne distingue pas).
// ============================================================

/** Les ziels d'une Schicht que porte l'avis : un par Schicht de `ziel.schichten`, sinon le sien. */
export function schichtZiele(n) {
  const z = (n && n.ziel) || {};
  const liste = Array.isArray(z.schichten) && z.schichten.length > 1 ? z.schichten : null;
  if (!liste) return [z];
  return liste.map((s) => ({ ...z, block: s.block, tag: s.tag, pi: s.pi }));
}

//  07.11.2026 · mineurs du verdict A12 (m1, m2), PROTOCOLE 2 de l'hôte.
//  `onEntscheidung(n, kind, opt)` reçoit un objet `opt` PARTAGÉ par toutes les
//  Schichten d'un même geste. Un hôte qui parle le protocole 2 met
//  `opt.protokoll = 2` et :
//   - rend ABGEBROCHEN quand la boîte du motif est fermée ; un refus de l'hôte
//     (Schicht passée, plus au plan) reste `false` → m1 : seul l'abandon arrête ;
//   - remplit `opt.grund` après la 1re boîte, puis le reprend sans rouvrir la
//     boîte → m2 : un seul motif pour tout l'avis.
//  Un hôte qui ne le parle pas (App.jsx avant son jeton) ne pose pas
//  `opt.protokoll` : la règle d'avant reste (en « Ablehnen », tout `false`
//  arrête), car l'abandon et le refus ne s'y distinguent pas.
export const ABGEBROCHEN = "abgebrochen";

/** Appelle `onEntscheidung(avisPourUneSchicht, kind, opt)` pour chaque Schicht ; vrai si toutes ont réussi. */
export async function gruppeEntscheiden(n, kind, onEntscheidung) {
  const ziele = schichtZiele(n);
  const opt = {};
  if (ziele.length === 1) { const r = await onEntscheidung(n, kind, opt); return r !== ABGEBROCHEN && !!r; }
  let alle = true;
  for (const ziel of ziele) {
    const r = await onEntscheidung({ ...n, ziel }, kind, opt);
    if (r === ABGEBROCHEN) return false;
    if (!r) { alle = false; if (kind === "ablehnen" && opt.protokoll !== 2) break; }
  }
  return alle;
}
