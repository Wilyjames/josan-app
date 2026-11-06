// ============================================================
//  ist-maid (06.11.2026) — UNE CASE DE `state:ist` PORTE LE maId DE SA CELLULE.
//
//  LE CONSTAT (coordination, prod, 06.11) : les 106 entrées de `state:ist`
//  sont TOUTES sans `maId`. Le serveur retrouve alors la personne par le nom
//  de la cellule du plan, et seulement pour une semaine dans la fenêtre
//  J−76..J+63 (`app_state_ma_woche_im_fenster`, droits-fuites, tour 3,
//  mineur b). Passé cette fenêtre, la case sort de la vue de la Mitarbeiterin.
//
//  LA CAUSE, mesurée dans la source : aucun écrivain ne posait `maId`.
//   · `zeitbefundRepository.istSetzen` construisait la case sans lui, et
//     `ortAus` (einbindung.js) lui passait `person.maId: null` en dur ;
//   · `zeitbefundRepository.kastenNachPlan` de même ;
//   · le repli legacy `setIst` (App.jsx, carte entière) recopiait ce qu'on
//     lui donnait.
//
//  LA RÈGLE : le maId est celui de la PERSONNE EFFECTIVE de la cellule
//  (`effektiveZelle` : abgerechnet avant gemeldet, comme le serveur dans
//  `kvs_ist_person`). Une cellule sans maId ne fabrique rien : le doute
//  n'invente pas de lien.
// ============================================================
import { effektiveZelle, unpackWeek } from "../../lib/woche.js";
import { clean } from "../../lib/format.js";

/** La clé d'une case : `<weekTag>_<bi>_<d>_<pi>` (eKey, adapter.js). */
export function istSchluesselTeile(k) {
  const m = /^(.*)_(\d+)_(\d+)_(\d+)$/.exec(String(k || ""));
  if (!m || !m[1]) return null;
  return { weekTag: m[1], bi: Number(m[2]), d: Number(m[3]), pi: Number(m[4]) };
}

/** Une semaine dépliée (blocks[].pers[].perDay[]), qu'elle arrive empaquetée
 *  (blocks[].p) ou non. `null` si elle ne se lit pas. */
export function wocheEntpackt(roh) {
  if (!roh || typeof roh !== "object" || !Array.isArray(roh.blocks)) return null;
  return roh.blocks.some((b) => b && Array.isArray(b.p)) ? unpackWeek(roh) : roh;
}

/** La cellule de jour d'une case, ou `null`. */
export function istZelle(week, ort) {
  const w = wocheEntpackt(week);
  if (!w || !ort) return null;
  const b = w.blocks[ort.bi];
  const p = b && Array.isArray(b.pers) ? b.pers[ort.pi] : null;
  const pd = p && Array.isArray(p.perDay) ? p.perDay[ort.d] : null;
  return pd && typeof pd === "object" ? pd : null;
}

/** Le maId de la personne effective de la cellule, ou "". */
export function istZellenMaId(week, ort) {
  const pd = istZelle(week, ort);
  return pd ? clean(effektiveZelle(pd).maId) : "";
}

/** La case avec `maId` posé — rien d'autre ne change. `null` reste `null`
 *  (un effacement), et un maId vide ne touche pas la case. */
export function istMitMaId(wert, maId) {
  const id = clean(maId);
  if (!wert || typeof wert !== "object" || !id) return wert;
  if (clean(wert.maId) === id) return wert;
  return { ...wert, maId: id };
}

/** Le repli « carte entière » (App.jsx `setIst`) : chaque case NOUVELLE ou
 *  CHANGÉE par rapport à `alt` reçoit le maId de sa cellule, lu dans
 *  `wochen` (les semaines chargées). Une case inchangée n'est pas touchée :
 *  la réparation des anciennes est un geste à part, avec sa photo. Rend la
 *  même carte (===) quand rien ne change. */
export function istKarteMitMaId(neu, alt, wochen) {
  if (!neu || typeof neu !== "object") return neu;
  const liste = Array.isArray(wochen) ? wochen : [];
  const nachTag = new Map();
  for (const w of liste) if (w && w.tag != null && !nachTag.has(String(w.tag))) nachTag.set(String(w.tag), w);
  const A = (alt && typeof alt === "object") ? alt : {};
  let aus = neu;
  for (const [k, v] of Object.entries(neu)) {
    if (!v || typeof v !== "object" || clean(v.maId)) continue;
    if (A[k] === v) continue;
    const ort = istSchluesselTeile(k);
    const id = ort ? istZellenMaId(nachTag.get(ort.weekTag), ort) : "";
    if (!id) continue;
    if (aus === neu) aus = { ...neu };
    aus[k] = { ...v, maId: id };
  }
  return aus;
}
