// ============================================================
//  MA-1 · 23.12.2026 — LA DERNIÈRE RÉPONSE D'UN PASSAGER COMPTE.
//  Le conducteur lisait « Mitfahrer bestätigt : X kommt mit » à côté de « Absage » : le serveur ne laisse pas X retirer cette cloche
//  (elle est au conducteur), et ce droit ne change pas. L'id de la cloche du retrait nomme la Fahrt et la personne ; à la LECTURE,
//  « kommt mit » d'avant ce retrait ne se montre plus. Une Zusage redonnée après le retrait se lit de nouveau.
//  Pur. Banc : src/__tests__/ma1-arbeit-1223/ma1-tete-1223.test.jsx
// ============================================================
const VOR = "fg-empfang:", WEG = "fg-empfang-weg:";
const ms = (x) => { const t = x ? new Date(x).getTime() : NaN; return Number.isFinite(t) ? t : 0; };

export const mitfahrerZurueckId = (fgId, wer, ts) => `${WEG}${fgId}:${wer}:${ms(ts)}`;

/** La liste de la cloche sans les « kommt mit » dépassés. La même liste quand il n'y a rien à taire. */
export function letzteMitfahrerAntwort(liste) {
  const weg = new Map();
  for (const n of liste || []) { const id = String((n && n.id) || ""); if (!id.startsWith(WEG)) continue;
    const i = id.lastIndexOf(":"), wer = id.slice(WEG.length, i), t = Number(id.slice(i + 1)) || 0;
    weg.set(wer, Math.max(weg.get(wer) || 0, t)); }
  if (!weg.size) return liste;
  return liste.filter((n) => { const id = String((n && n.id) || ""); if (!id.startsWith(VOR)) return true;
    const t = weg.get(id.slice(VOR.length)); return !(t && ms(n.zusage || n.created_at) <= t); });
}
