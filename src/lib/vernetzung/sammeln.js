// ============================================================
//  JUMEAU-2 (24.12.2026) — PLUSIEURS ORDRES, UN SEUL GESTE. Des ordres dus qui disent la même chose à la même personne partent ensemble.
//  Un geste le permet par deux champs : `sammelSchluessel(entwurf)` (qui part avec qui ; null : seul) et `sammelAusfuehren(entwuerfe, ctx)` → un résultat
//  par ordre, dans l'ordre reçu (une Error : celui-là seul a échoué). Chaque ordre garde TOUT son chemin (droit, fait relu, Stopp, réservation, résultat,
//  Verlauf) : seul le geste attend les autres. Un ordre arrêté en route n'est pas dans la liste.
// ============================================================
const schluesselVon = (g, a) => { try { return (g && g.sammelSchluessel && g.sammelAusfuehren && g.sammelSchluessel(a.entwurf || {})) || null; } catch { return null; } };
/** Les ordres dus → des groupes, dans l'ordre de leur premier ordre ; la plupart n'en ont qu'un. Au plus `hoechstens` à la fois. */
export function sammelGruppen(auftraege, gesteVon, hoechstens = 20) {
  const aus = [], je = new Map();
  for (const a of auftraege) {
    const g = a && gesteVon(a.geste), k = schluesselVon(g, a);
    const id = k ? `${a.geste}|${k}` : null, da = id && je.get(id);
    if (da && da.length < hoechstens) da.push(a); else { const n = [a]; aus.push(n); if (id) je.set(id, n); }
  }
  return aus;
}
/** Le rendez-vous d'un groupe de `anzahl` ordres : le geste part quand chacun est arrivé (`dazu`) ou parti (`weg`). */
export function sammler(anzahl, tun) {
  let offen = anzahl; const da = [];
  const los = () => { if (offen || !da.length) return; Promise.resolve().then(() => tun(da.map((x) => x.entwurf))).then((r) => da.forEach((x, i) => (r[i] instanceof Error ? x.nein(r[i]) : x.ja(r[i]))), (e) => da.forEach((x) => x.nein(e))); };
  return { dazu: (entwurf) => new Promise((ja, nein) => { da.push({ entwurf, ja, nein }); offen -= 1; los(); }), weg: () => { offen -= 1; los(); } };
}
/** Exécute un groupe : chacun par `einer(auftrag, sammelnMit)`. → les résultats, dans l'ordre. */
export function gruppeAusfuehren(gruppe, g, ctx, einer) {
  if (gruppe.length === 1) return Promise.all([einer(gruppe[0], null)]);
  const s = sammler(gruppe.length, (l) => g.sammelAusfuehren(l, ctx));
  return Promise.all(gruppe.map(async (a) => { let kam = false; try { return await einer(a, (e) => { kam = true; return s.dazu(e); }); } finally { if (!kam) s.weg(); } }));
}
