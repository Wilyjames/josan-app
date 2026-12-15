// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_lage_1215 (L1, L3, L4) : les compléments du modèle du Leitstand premium (pur).
//  AUS : chaque fonction rend son entrée telle quelle (v, les tuiles) ; ohneUhrzeit n'est ajouté que sous la clé.
// ============================================================
import { dayDate, isoDay } from "../../../lib/dates.js";
const isoVonWoche = (w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m ? isoDay(m) : ""; };
export { chiffresLageAn };
import { chiffresLageAn, verlustAngleichen, ohneUhrzeitZaehlen, bedingungenFenster, ausnahmenFenster } from "../../../lib/hotfixChiffresLage1215.js";
import { weekEinsaetze } from "../../../lib/woche.js"; import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { kwText } from "../../../lib/hotfixLesbar1215.js"; import { bedingungVorlauf } from "../leitstand/fristenWirken.js";
export function chiffresV(v) { return chiffresLageAn() && v && v.kette ? { ...v, kette: verlustAngleichen(v.kette) } : v; }
export function chiffresKacheln(kacheln, { fenster, heute, zeitraum }) {
  if (!chiffresLageAn() || !Array.isArray(kacheln)) return kacheln;
  const kw = kwText(fenster ? fenster.montag : null);
  const fen = { luecke: kw, bedingungen: bedingungenFenster({ heute, vorlauf: bedingungVorlauf(), vorwoche: zeitraum === "vorwoche", kw }), ausnahmen: ausnahmenFenster({ fenster, kw }) };
  return kacheln.map((k) => (k && fen[k.key] ? { ...k, fenster: fen[k.key] } : k));
}
export function ohneUhrzeitFenster(weeks, fenster) {
  if (!fenster || !fenster.montag) return 0;
  const bis = fenster.vorschau || !fenster.bis ? null : fenster.bis;
  const alle = [];
  for (const wk of weeks || []) { const m = isoVonWoche(wk); for (const e of weekEinsaetze(wk)) alle.push({ e, m }); }
  const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  return ohneUhrzeitZaehlen(alle.map((x) => ({ ...x.e, _iso: x.m ? plus(x.m, Number(x.e.tag) || 0) : "" })), { von: fenster.montag, bis: bis || plus(fenster.montag, 6), isoVon: (e) => e._iso, zaehlt: (e) => !!e.name && !istKeinName(e.name) });
}
