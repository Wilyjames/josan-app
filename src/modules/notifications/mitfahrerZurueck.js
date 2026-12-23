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

const deutsch = (t) => String(t || "").replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$3.$2.$1");
/** Le serveur réécrit titre et texte des cloches entre collègues (20261121030000, ②) : « Fahrgemeinschaft geändert », « <Name> · <Baustelle> am 2026-12-24 ».
 *  L'id dit le retrait : le conducteur lit qui ne vient pas, et la date en allemand. Une phrase déjà juste reste la même. */
function mitWorten(n) {
  if (!String((n && n.id) || "").startsWith(WEG) || !n.titel) return n;
  const text = String(n.text || ""), teile = text.split(" · "), wer = teile.length > 1 ? teile[0].trim() : "";
  const schon = /fährt doch nicht mit/.test(String(n.titel || ""));
  return { ...n, titel: schon ? n.titel : `${wer || "Ein Mitfahrer"} fährt doch nicht mit`, text: deutsch(schon || !wer ? text : teile.slice(1).join(" · ")) };
}

/** La liste de la cloche sans les « kommt mit » dépassés. La même liste quand il n'y a rien à taire. */
export function letzteMitfahrerAntwort(roh) {
  // les cloches de la Fahrgemeinschaft portent la date du serveur (2026-12-24) : à l'écran, 24.12.2026
  const iso = (n) => String((n && n.id) || "").startsWith("fg-") && /\b\d{4}-\d{2}-\d{2}\b/.test(String(n.text || ""));
  const liste = (roh || []).some(iso) ? roh.map((n) => (iso(n) ? { ...n, text: deutsch(n.text) } : n)) : roh;
  const weg = new Map();
  for (const n of liste || []) { const id = String((n && n.id) || ""); if (!id.startsWith(WEG)) continue;
    const i = id.lastIndexOf(":"), wer = id.slice(WEG.length, i), t = Number(id.slice(i + 1)) || 0;
    weg.set(wer, Math.max(weg.get(wer) || 0, t)); }
  if (!weg.size) return liste;
  return liste.map(mitWorten).filter((n) => { const id = String((n && n.id) || ""); if (!id.startsWith(VOR)) return true;
    const t = weg.get(id.slice(VOR.length)); return !(t && ms(n.zusage || n.created_at) <= t); });
}
