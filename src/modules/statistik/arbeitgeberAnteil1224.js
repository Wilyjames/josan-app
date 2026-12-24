// ============================================================
//  24.12.2026 (Chef, par COORD, 17:46) — LES ARBEITGEBERANTEILE. Le Lohn de l'app est le brut et le VMA ; les charges du patron n'étaient nulle part, le Gewinn
//  paraissait trop haut. Un taux, réglé dans Lohn › Konditionen, sur TOUTE la colonne Lohn (`sd.arbeitgeberProzent`). Vide : rien ne change, et l'écran dit « nicht enthalten ».
//  Il entre une seule fois, dans mitFirmenSeaue (firmenkosten.js), donc pareil en Statistik, Cockpit, Kosten & Erlöse, livre et exports. La paie elle-même, les
//  Nachweise, DATEV-Lohn et la somme déposée (state:lohnkosten) restent sans lui : deux profils voient ainsi le même chiffre.
// ============================================================
export const ARBEITGEBER_MAX = 60;
/** Le taux en %, ou null (« nicht enthalten »). 0 est un choix. */
export function arbeitgeberProzent(sd) {
  const roh = sd ? sd.arbeitgeberProzent : null; if (roh == null || roh === "") return null;
  const n = Number(roh); return Number.isFinite(n) && n >= 0 && n <= ARBEITGEBER_MAX ? n : null;
}
/** Les Stammdaten avec le taux saisi (« 21,5 ») ; vide : retiré ; illisible ou hors de 0 à 60 : null. */
export function arbeitgeberProzentSetzen(sd, wert) {
  const neu = { ...(sd || {}) }, s = String(wert == null ? "" : wert).trim().replace(/\s*%$/, "").replace(",", ".");
  if (s === "") { delete neu.arbeitgeberProzent; return neu; }
  const n = Number(s); if (!Number.isFinite(n) || n < 0 || n > ARBEITGEBER_MAX) return null;
  neu.arbeitgeberProzent = Math.round(n * 100) / 100; return neu;
}
const ct = (x) => Math.round((+x || 0) * 100);
/** Le résultat d'une période, chaque Lohn avec sa part du patron ; coût, Gewinn, Marge et verdict suivent. Sans taux : le même objet. */
export function mitArbeitgeber(res, prozent) {
  if (!res || !res.summe || !(+prozent > 0) || res.arbeitgeberProzent != null) return res;
  const teil = (c) => Math.round((c * prozent) / 100); let plus = 0;
  const zeilen = (res.zeilen || []).map((z) => {
    const t = teil(ct(z.lohn)); if (!t) return z; plus += t;
    const kosten = ct(z.kosten) + t, erloes = ct(z.erloes), gewinn = erloes - kosten;
    return { ...z, lohn: (ct(z.lohn) + t) / 100, arbeitgeber: t / 100, kosten: kosten / 100, gewinn: gewinn / 100, marge: erloes > 0 ? Math.round((gewinn / erloes) * 1000) / 10 : null,
      defizit: erloes > 0 && gewinn < 0, erloesFehlt: erloes === 0 && kosten > 0, ...(z._ct ? { _ct: { ...z._ct, lohn: (z._ct.lohn || 0) + t, kosten, gewinn } } : {}) };
  });
  const s = res.summe, kosten = ct(s.kosten) + plus, erloes = ct(s.erloes), gewinn = ct(s.gewinn) - plus;
  return { ...res, zeilen, arbeitgeberProzent: +prozent, summe: { ...s, lohn: (ct(s.lohn) + plus) / 100, arbeitgeber: plus / 100, kosten: kosten / 100, gewinn: gewinn / 100,
    marge: erloes > 0 ? Math.round((gewinn / erloes) * 1000) / 10 : null, defizitaer: zeilen.filter((z) => z.defizit).length, erloesFehlt: zeilen.filter((z) => z.erloesFehlt).length,
    ...(s.kostenJeBaustelle != null ? { kostenJeBaustelle: (ct(s.kostenJeBaustelle) + plus) / 100 } : {}) } };
}
/** Un montant de paie sans Baustelle (Büro, Abwesenheiten, Mindestlohn), avec sa part. */
export const seauMitArbeitgeber = (betrag, prozent) => (+prozent > 0 ? (ct(betrag) + Math.round((ct(betrag) * prozent) / 100)) / 100 : betrag);
