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
 *  CHANGÉE par rapport à `alt` suit sa cellule, lue dans `wochen` (les
 *  semaines chargées ; un tableau, ou une fonction appelée à la demande, une
 *  fois, seulement si une case a changé).
 *  Relecture ist-maid (MAJEUR 1) — LA CELLULE GAGNE :
 *   · la cellule porte un maId → la case porte CE maId (même si elle en
 *     traînait un autre, recopié de la case d'avant) ;
 *   · la cellule existe sans maId → pas de repli sur le maId d'avant : un maId
 *     simplement traîné depuis `alt` est retiré ; un maId NEUF (autre que celui
 *     d'avant), nommé par l'appelant, est gardé ;
 *   · la cellule est introuvable (semaine non chargée) → la case n'est pas touchée.
 *  Une case inchangée (même objet qu'avant) n'est pas touchée : la réparation
 *  des anciennes est un geste à part, avec sa photo. Rend la même carte (===)
 *  quand rien ne change. */
export function istKarteMitMaId(neu, alt, wochen) {
  if (!neu || typeof neu !== "object") return neu;
  let nachTag = null;
  const tage = () => {
    if (nachTag) return nachTag;
    nachTag = new Map();
    const roh = typeof wochen === "function" ? wochen() : wochen;
    for (const w of (Array.isArray(roh) ? roh : [])) if (w && w.tag != null && !nachTag.has(String(w.tag))) nachTag.set(String(w.tag), w);
    return nachTag;
  };
  const A = (alt && typeof alt === "object") ? alt : {};
  let aus = neu;
  for (const [k, v] of Object.entries(neu)) {
    if (!v || typeof v !== "object") continue;
    if (A[k] === v) continue;
    const ort = istSchluesselTeile(k);
    if (!ort) continue;
    const week = tage().get(ort.weekTag);
    if (!istZelle(week, ort)) continue;
    const id = istZellenMaId(week, ort);
    const hat = clean(v.maId);
    const vorher = A[k] && typeof A[k] === "object" ? clean(A[k].maId) : "";
    let soll;
    if (id) soll = id;
    else if (hat && hat !== vorher) continue;   // un maId neuf, nommé par l'appelant
    else soll = (v.zugeordnet === true && hat && hat === vorher) ? hat : "";   // D6 (14.11) : une case rattachée (« Stunden ohne Person », marque zugeordnet) garde sa personne quand la cellule n'en a pas
    if (hat === soll) continue;
    if (aus === neu) aus = { ...neu };
    if (soll) { const ohneMarke = { ...v }; delete ohneMarke.zugeordnet; aus[k] = { ...ohneMarke, maId: soll }; }   // D6 : la cellule gagne → la marque tombe
    else { const ohne = { ...v }; delete ohne.maId; delete ohne.zugeordnet; aus[k] = ohne; }
  }
  return aus;
}

/** Ce que `setIst` (App.jsx:2050) passe à `frischerWert` : la valeur (ou la
 *  fonction) enveloppée par istKarteMitMaId. Relecture ist-maid (MAJEUR 2) :
 *  avec `opt.durchTor === false` (useDemo, restauration : une carte ENTIÈRE,
 *  posée telle quelle, souvent dans la même closure qu'un setData dont
 *  `zbWochen` ne voit pas encore le résultat), AUCUNE enveloppe et AUCUNE
 *  lecture des semaines. `wochenFn` n'est appelée qu'à la demande. */
export function istSetzerWert(v, alt, wochenFn, opt) {
  if (opt && opt.durchTor === false) return v;
  let w;
  const wochen = () => (w === undefined ? (w = (typeof wochenFn === "function" ? wochenFn() : wochenFn) || null) : w);
  if (typeof v === "function") return (x) => istKarteMitMaId(v(x), x, wochen);
  return istKarteMitMaId(v, alt, wochen);
}

/** D6 (14.11.2026) — le maId d'une case réécrite, règle pure (istMaIdFuer, repository.js).
 *  LA CELLULE GAGNE (relecture ist-maid, MAJEUR 1) :
 *   · la cellule porte un maId → celui-là ;
 *   · la cellule existe sans maId → le maId que l'appelant NOMME, s'il est autre que celui
 *     d'avant ; sinon celui d'avant SEULEMENT si la case était rattachée (marque
 *     `zugeordnet`, posée par la RPC ist_person_zuordnen) ; sinon "" ;
 *   · la cellule est introuvable (semaine non chargée) → celui de l'appelant, sinon celui
 *     d'avant, sinon "". */
export function istMaIdWahl({ zelleDa = false, zellenMaId = "", genannt = "", vorher = "", vorherZugeordnet = false } = {}) {
  const z = clean(zellenMaId), g = clean(genannt), v = clean(vorher);
  if (zelleDa) return z || (g && g !== v ? g : (vorherZugeordnet === true && v ? v : ""));
  return g || v || "";
}
