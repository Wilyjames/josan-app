// ============================================================
//  C2-ANSCHLUSS-MITTEL · 23.12.2026 — LES DISTANCES QUE L'APP CONNAÎT DÉJÀ (relevé ANSCHLUSS-1223 : 93 lieux dans le cache de la carte, le moteur
//  n'en tirait que 56 distances, celles des Tankanfragen). LECTURE SEULE du cache (geo:, route:) : aucune adresse ne part vers l'extérieur, aucun
//  point n'est cherché. Une route du cache a été mesurée par le service de routes ; deux points sans route ne donnent qu'une estimation
//  (vol d'oiseau × 1,3, lib/geo.js#routeKm), DITE comme telle : elle s'affiche, elle ne décide rien (einsatzsteuerung/logic.js#darfRanken).
//  SORT D'ICI : une personne, une Baustelle, des kilomètres. Jamais une adresse, un point ni une empreinte.
// ============================================================
import { baustellenAdresse } from "../../../lib/baustellen-adresse.js";
import { clean, slug } from "../../../lib/format.js";
import { serverZu } from "./serverSicht1223.js";
import { treffpunktZiel } from "../../kraftstoff/treffpunkt.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => String(x ?? "").trim(), klein = (x) => txt(x).toLowerCase(), eins = (x) => Math.round(x * 10) / 10;
export const WEGE_ANSICHTEN = Object.freeze(["fuel", "fahrgemeinschaft", "unterkunft"]);

/** PUR : les adresses d'une Baustelle, la meilleure d'abord, comme l'app (Treffpunkt du jour, adresse du Kasten, carnet) ; semaines récentes d'abord. → Map nom en minuscules → [adresse]. */
export function zieleAus(weeks, buch, orte = []) {
  const je = new Map(), dazu = (ort, a) => { const k = klein(ort); if (!k) return; if (!je.has(k)) je.set(k, []); const l = je.get(k), c = clean(a); if (c && !l.includes(c)) l.push(c); };
  const jung = L(weeks).filter((w) => w && Array.isArray(w.blocks)).map((w) => [Date.parse(w.monday) || Date.parse(txt(w.monday).split(".").reverse().join("-")) || 0, w]).sort((a, b) => b[0] - a[0]);
  for (const [, w] of jung) for (const b of w.blocks) L(b && b.titles).forEach((ort, d) => { if (!txt(ort)) return; const z = L(b.days)[d]; dazu(ort, z && treffpunktZiel(z.tp)); dazu(ort, b.addr); });
  for (const ort of [...je.keys(), ...L(orte)]) dazu(ort, baustellenAdresse(buch || {}, ort));
  return je;
}

/** Le cache lu une fois ({ geo, route } : clé → valeur) devient deux questions. `schluessel` et `hav` : lib/geo.js. */
export function karteAus({ geo, route }, { schluessel, hav }) {
  const gut = (p) => (p && Number.isFinite(p.lat) && Number.isFinite(p.lon) ? p : null), punkt = async (a) => (clean(a) ? gut(geo[await schluessel("geo:", slug(clean(a)))]) : null);
  const erster = async (l) => { for (const a of L(l)) { const p = await punkt(a); if (p) return p; } return null; }, z = (p) => `${p.lat.toFixed(4)},${p.lon.toFixed(4)}`, leer = !Object.keys(route).length;
  return { punkt: erster, async weg(a, b) { const km = leer ? null : Number(route[await schluessel("route:", `${z(a)}_${z(b)}`)]); return km > 0 ? { km: eins(km), art: "karte" } : { km: eins(hav(a, b) * 1.3), art: "geschaetzt" }; } };
}

/** [{ id, ort, km, art }] pour chaque personne et chaque Baustelle dont l'app a déjà placé les deux lieux. */
export async function wegeAufKarte({ personen, orte, ziele, karte }) {
  const heim = await Promise.all(L(personen).filter((p) => p && txt(p.id) && txt(p.start)).map(async (p) => [txt(p.id), await karte.punkt([p.start])])), da = await Promise.all(L(orte).map(async (o) => [o, await karte.punkt(ziele.get(klein(o)))])), aus = [];
  for (const [id, a] of heim) if (a) for (const [ort, b] of da) if (b) { const w = await karte.weg(a, b); if (w.km > 0) aus.push({ id, ort, ...w }); }
  return aus;
}

let zuletzt = null;
/** Les deux familles du cache, une fois par passage (30 s). null : pas lues. */
export function karteLesen({ jetzt = Date.now() } = {}) {
  if (zuletzt && jetzt - zuletzt.am < 30000) return zuletzt.p;
  const p = (async () => {
    const [S, G] = await Promise.all([import("../../../lib/storage.js"), import("../../../lib/geo.js")]), [geo, route] = await Promise.all(["geo:", "route:"].map((x) => S.sGetPraefix(x)));
    const o = (r) => Object.fromEntries(r.zeilen.map((z) => [z.key, z.wert]));
    return karteAus({ geo: o(geo), route: o(route) }, { schluessel: G.cacheSchluessel, hav: G.hav });
  })().catch(() => { zuletzt = null; return null; });
  zuletzt = { am: jetzt, p }; return p;
}

/** PUR : pour chaque personne, les Baustellen où elle est prévue → { ma, heim, wege: [{ ort, km, art, fehlt }] }. art : anfrage, matrix, karte, geschaetzt ; `fehlt` : ce qui empêche de le savoir. */
export function wegeJePerson({ weeks, personen, km, matrix, karte, ziele }) {
  const wo = new Map(); for (const w of L(weeks)) for (const b of L(w && w.blocks)) for (const r of L(b && b.pers)) L(r && r.perDay).forEach((p, d) => { const id = txt(p && (p.abMaId || p.maId)), ort = txt(L(b.titles)[d]); if (!id || !ort) return; if (!wo.has(id)) wo.set(id, new Map()); wo.get(id).set(klein(ort), ort); });
  const finde = (l, id, ort) => { const z = L(l).find((x) => x[0] === id && klein(x[1]) === ort); return z ? z[2] : null; }, auf = new Map(L(karte).map((x) => [JSON.stringify([x.id, klein(x.ort)]), x]));
  return L(personen).filter((p) => p && txt(p.id)).map((p) => { const id = txt(p.id), heim = !!txt(p.start);
    return { ma: id, wege: [...(wo.get(id) || new Map())].map(([k, ort]) => { const a = finde(km, id, k), m = finde(matrix, id, k), c = auf.get(JSON.stringify([id, k]));
      return a != null ? { ort, km: a, art: "anfrage" } : m != null ? { ort, km: m, art: "matrix" } : c ? { ort, km: c.km, art: c.art } : { ort, km: null, art: null, fehlt: !heim ? "start" : !L(ziele.get(k)).length ? "ziel" : "messung" }; }) }; });
}

/** Une ligne par personne ; sans aucun des trois écrans qui montrent un trajet : { ma, zu: true }. null : une lecture nécessaire est tombée. */
export async function wegeLesen({ weeks, mitarbeiter, ...basis }, rechte) {
  if (!Array.isArray(mitarbeiter) || !Array.isArray(weeks)) return null;
  if (!WEGE_ANSICHTEN.some((v) => L(rechte).includes(v)) || serverZu(basis, "app:stammdaten")) return mitarbeiter.filter((m) => m && txt(m.id)).map((m) => ({ ma: txt(m.id), zu: true }));
  const [{ sGetStand }, W, FR, ES, K] = await Promise.all([import("../../../lib/storage.js"), import("../../planspielFassung/direkt/kosten/kostenWelt.js"), import("../../kraftstoff/fuelreqRein.js"), import("../../einsatzsteuerung/logic.js"), karteLesen()]);
  const [sd, tank, mx] = await Promise.all(["app:stammdaten", "state:fuelreq", "state:distanzmatrix"].map((k) => sGetStand(k, null).then((r) => (r && !r.gefallen ? r.wert || {} : null), () => null)));
  if (!sd || !tank || !K) return null;
  const personen = L(sd.mitarbeiter), ziele = zieleAus(weeks, sd.baustellenAdr), km = W.kmAusAnfragen(FR.leitstandAus(FR.norm(tank)).anfragen), orte = [...ziele.keys()];
  const messen = (von, ort) => { for (const nach of [...L(ziele.get(ort)), ort]) { const d = ES.planungsDistanz((mx && mx.eintraege) || null, { art: ES.MATRIX_ART.MA_BAU, von, nach }); if (d && d.rankfaehig) return d; } return null; };
  return wegeJePerson({ weeks, personen, km, matrix: W.kmAusMatrix({ personen, orte, km, messen }), karte: await wegeAufKarte({ personen, orte, ziele, karte: K }), ziele });
}
