// ============================================================
//  V2 · PERSONAL · suchenSchnell.js (compte 2, C2-PERF lot 28, 19.12.2026) — CONCEPT 16.4 : LA MÊME RECHERCHE, PLUS VITE.
//  Mesure (docs/v2-1217/perf/MESSUNG-16-4.md) : le plus long bloc (« Plan prüfen ») = `suchen` de motor.js, qui atteint
//  sur une semaine réelle la borne de 200 000 nœuds. Le temps est le COÛT PAR NŒUD, pas le nombre de nœuds :
//    · la borne (`schranke`) recomptait TOUTES les équipes à chaque nœud → ici deux compteurs tenus à jour (O(1)) ;
//    · le conflit (chevauchement / repos) était recalculé sur les segments à chaque essai → ici une table précalculée
//      une fois (poste ouvert × poste), lue par indices ;
//    · candidats et équipes par indices (tableaux) au lieu de Map par clé texte.
//  RIEN D'AUTRE NE CHANGE : mêmes postes dans le même ordre, mêmes candidats dans le même ordre, même branche « poste
//  vide », même borne, même compte de nœuds, même arrêt à `grenze` → même meilleure solution, même `knoten`, même
//  `vollstaendig`. Banc d'équivalence : personal/__tests__/suchen-schnell-1219.test.js (200 mondes + semaines entières).
//  Appelé SEULEMENT clé concept:v2_perf_1219 AN (motor.js `schnell`) ; clé AUS : `suchen` d'avant, inchangé.
//  PUR : aucun import.
// ============================================================

/**
 * Même contrat que `suchen` (motor.js) : → { belegung (Map slot.key → { rid, sicher[, fest] }), vollstaendig, knoten }.
 * @param o.konflikt  (a, b, ruhe) → motif | null : LE juge de motor.js (passé, jamais recopié)
 * @param o.vergleiche (a, b) → -1|0|1 : l'ordre stable de motor.js
 */
export function suchenSchnell({ slots, teams, fest, kandidaten, ruhe, grenze, konflikt, vergleiche }) {
  const offen = slots.filter((s) => !fest.has(s.key));
  offen.sort((a, b) => kandidaten.get(a.key).length - kandidaten.get(b.key).length || vergleiche(a.key, b.key));
  const T = offen.length, S = slots.length;
  const slotNr = new Map(slots.map((s, j) => [s.key, j]));

  // Les personnes par indices ; pour chacune, les postes (indices dans `slots`) qu'elle tient sur le chemin courant.
  const personNr = new Map();
  const nr = (rid) => { let p = personNr.get(rid); if (p === undefined) { p = personNr.size; personNr.set(rid, p); } return p; };
  // Le chemin courant : le candidat choisi par poste ouvert (−1 = vide). La Map `belegung` de `suchen` n'est construite qu'à
  // une meilleure feuille : fest d'abord, puis les postes du chemin dans l'ordre de pose (= l'ordre de la Map d'avant).
  const wahl = new Int32Array(T).fill(-1);
  const halten = [];
  const liste = (p) => halten[p] || (halten[p] = []);
  for (const s of slots) { const f = fest.get(s.key); if (f) liste(nr(f.rid)).push(slotNr.get(s.key)); }

  // Les candidats de chaque poste ouvert, dans l'ordre d'essai.
  const kandK = offen.map((s) => kandidaten.get(s.key));
  const kandP = kandK.map((l) => Int32Array.from(l, (k) => nr(k.rid)));
  const kandS = kandK.map((l) => Uint8Array.from(l, (k) => (k.sicher ? 1 : 0)));
  // La table des conflits : poste ouvert i × poste j (1 = la même personne ne peut pas tenir les deux).
  const konf = new Uint8Array(T * S);
  for (let i = 0; i < T; i++) { const a = offen[i].segment; for (let j = 0; j < S; j++) if (konflikt(a, slots[j].segment, ruhe)) konf[i * S + j] = 1; }
  const offenNr = offen.map((s) => slotNr.get(s.key));

  // Les équipes : postes laissés vides par équipe, et les deux compteurs de la borne (équipes pleines, protégées pleines).
  const teamNr = new Map(teams.map((t, x) => [t.key, x]));
  const geschuetzt = teams.map((t) => !!t.geschuetzt);
  const leerProTeam = new Int32Array(teams.length);
  const teamVon = offen.map((s) => teamNr.get(s.teamKey));
  let voll = teams.length, gesch = geschuetzt.filter(Boolean).length;

  let gefuellt = 0, sicher = 0;
  for (const v of fest.values()) { gefuellt++; if (v.sicher) sicher++; }
  let best = null, b0 = 0, b1 = 0, b2 = 0, b3 = 0, hatBest = false;
  // `besser` de motor.js, ordre lexicographique [gesch, voll, gefuellt, sicher].
  const besser = (x0, x1, x2, x3) => (x0 !== b0 ? x0 > b0 : x1 !== b1 ? x1 > b1 : x2 !== b2 ? x2 > b2 : x3 !== b3 ? x3 > b3 : false);

  let knoten = 0, abgebrochen = false;
  const lauf = (i) => {
    if (abgebrochen) return;
    if (++knoten > grenze) { abgebrochen = true; return; }
    if (i === T) {
      if (!hatBest || besser(gesch, voll, gefuellt, sicher)) {
        hatBest = true; b0 = gesch; b1 = voll; b2 = gefuellt; b3 = sicher;
        best = new Map(fest);
        for (let x = 0; x < T; x++) if (wahl[x] >= 0) { const k = kandK[x][wahl[x]]; best.set(offen[x].key, { rid: k.rid, sicher: k.sicher }); }
      }
      return;
    }
    if (hatBest) { const rest = T - i; if (!besser(gesch, voll, gefuellt + rest, sicher + rest)) return; }
    const basis = i * S, j0 = offenNr[i], P = kandP[i], Si = kandS[i], n = P.length;
    for (let c = 0; c < n; c++) {
      const p = P[c];
      const h = halten[p];
      if (h) { let frei = true; for (let x = 0; x < h.length; x++) if (konf[basis + h[x]]) { frei = false; break; } if (!frei) continue; }
      const si = Si[c];
      wahl[i] = c;
      liste(p).push(j0);
      gefuellt += 1; sicher += si;
      lauf(i + 1);
      halten[p].pop(); wahl[i] = -1; gefuellt -= 1; sicher -= si;
      if (abgebrochen) return;
    }
    const t = teamVon[i];
    if (leerProTeam[t]++ === 0) { voll--; if (geschuetzt[t]) gesch--; }
    lauf(i + 1);
    if (--leerProTeam[t] === 0) { voll++; if (geschuetzt[t]) gesch++; }
  };
  lauf(0);
  return { belegung: best || new Map(fest), vollstaendig: !abgebrochen, knoten };
}
