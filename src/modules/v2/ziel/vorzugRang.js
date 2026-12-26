// ============================================================
//  V2 · ZIEL · vorzugRang.js (JUMEAU-3, 24.12.2026) — UN DÉPARTAGE DE PLUS, DONNÉ PAR L'APPELANT (concept 7.3, 8.2).
//  Même règle que praeferenzRang.js : le classement 8.2 (`rang`, varianten.js) décide de TOUT ce qu'il départage (obligations,
//  volume, réserve, coûts, changements) ; entre deux solutions qu'il laisse à égalité avant son dernier départage arbitraire
//  (l'ordre alphabétique `voll`) et qui couvrent les MÊMES engagements, passe d'abord celle dont les affectations portent le
//  plus de « vorzug ». Puis le comparateur reçu (préférences 7.3, puis `voll`).
//  Branchement : `mandat.vorzug` (fonction (zuteilung) → nombre) ; absent → rien ne change, sortie identique à l'octet.
//  Premier usage : ansicht/inverse/alleQuellen1224.js `fahrerVorzug` (clé zwilling:ziel_fahrer_zuerst_1224) — d'abord la
//  personne qui amène un véhicule. PUR : aucun import.
// ============================================================
export function vorzugRang(vorzug, rang) {
  const cache = new WeakMap();
  const wert = (bw) => {
    if (cache.has(bw)) return cache.get(bw);
    let s = 0;
    for (const z of bw.loesung.zuteilungen) { const v = Number(vorzug(z)); if (Number.isFinite(v)) s += v; }
    cache.set(bw, s);
    return s;
  };
  return (a, b) => {
    const r = rang(a, b);
    if (r === 0 || rang(a, Object.create(b, { voll: { value: a.voll } })) !== 0) return r;      // `rang` départage avant `voll` : il décide
    if (a.abgedeckt.join("|") !== b.abgedeckt.join("|")) return r;     // quel engagement couvrir reste une décision (8.2)
    return wert(b) - wert(a) || r;
  };
}
