// ============================================================
//  07.10.2026 · Wortlaut 374 et 375 — FRÜH, SPÄT, NACHT SUR LA MÊME LIGNE.
//
//  « le baustelle doit egalement avoir une option Rum und die uhr ( sur 2 ou
//  3 schicht) et on doit aussi pourun meme baustelle pouvoir programmer le
//  fruhschicht , spaetschicht et nachschicht . c est tres tres important de
//  garder cet alignement » (374). Réponses du 06.10 : « heures vides » ;
//  « au choix ..ca peut aller meme a 3 schicht avec le nachtschicht » (375).
//
//  LE MODÈLE (concept §3.6 et §10). Chaque Schicht d'une Baustelle est un
//  Kasten à part entière (sa propre équipe, ses heures, son Nachweis, ses
//  confirmations, sa paie) : toute la maison reste accrochée au Kasten. Deux
//  clés le rattachent à sa ligne :
//    · `zeile` : l'identifiant de la ligne ; les Kästen qui le partagent sont
//      les Spuren d'une même Baustelle. Absent : le Kasten est sa propre ligne.
//    · `spur`  : « F » (Früh), « T » (Tag, douze heures), « S » (Spät), « N »
//      (Nacht). Absent : Schicht unique, sans étiquette.
//  Les Spuren nouvelles sont AJOUTÉES en fin de semaine et regroupées à
//  l'affichage : aucun Kasten existant ne change d'index, donc aucune
//  confirmation, aucun Nachweis, aucun chat ne glisse sur son voisin.
//
//  L'HEURE NAÎT VIDE (375, réponse 2) : une Spur créée porte le nom, le
//  Kunde, l'A-Nummer, l'Ansprechpartner, le Treffpunkt et le Zusatz de la
//  Baustelle, sur ses jours actifs, et ni heure ni personne.
// ============================================================
import { clean } from "./format.js";
import { tagGeplant, markeSetzen } from "./tagMarken.js";
import { emptyBlock } from "./woche.js";

export const SPUREN = Object.freeze({
  F: { code: "F", name: "Frühschicht", kurz: "Früh", rang: 0 },
  T: { code: "T", name: "Tagschicht (12 h)", kurz: "Tag", rang: 1 },
  S: { code: "S", name: "Spätschicht", kurz: "Spät", rang: 2 },
  N: { code: "N", name: "Nachtschicht", kurz: "Nacht", rang: 3 },
});
export const SPUR_CODES = Object.freeze(["F", "T", "S", "N"]);

/** Une Spur valide, ou "" . */
export function spurVon(x) {
  const c = clean(x).toUpperCase();
  return SPUREN[c] ? c : "";
}
/** Un identifiant de ligne valide, ou "". */
export function zeileVon(x) {
  const c = clean(x);
  return /^[A-Za-z0-9_-]{4,40}$/.test(c) ? c : "";
}
export function neueZeileId() {
  const r = Math.random().toString(36).slice(2, 10);
  return `zl-${Date.now().toString(36)}-${r}`;
}

/** La clé de ligne d'un Kasten : sa `zeile`, sinon lui-même. */
export const zeilenSchluessel = (b, bi) => zeileVon(b && b.zeile) || `k${bi}`;

/**
 * Les lignes de la semaine, dans l'ordre du premier Kasten de chacune, et
 * leurs Spuren dans l'ordre de la journée (Früh, Tag, Spät, Nacht, puis sans
 * étiquette dans l'ordre des Kästen).
 * @returns {Array<{schluessel:string, kaesten:Array<{bi:number, spur:string}>}>}
 */
export function zeilenBilden(week) {
  const map = new Map();
  ((week && week.blocks) || []).forEach((b, bi) => {
    if (!b) return;
    const k = zeilenSchluessel(b, bi);
    if (!map.has(k)) map.set(k, { schluessel: k, kaesten: [] });
    map.get(k).kaesten.push({ bi, spur: spurVon(b.spur) });
  });
  const rang = (s) => (s ? SPUREN[s].rang : 9);
  return [...map.values()].map((z) => ({
    ...z,
    kaesten: z.kaesten.slice().sort((a, c) => (rang(a.spur) - rang(c.spur)) || (a.bi - c.bi)),
  }));
}

const INFO = ["kunde", "anr", "ap", "tp", "pnr", "sap"];

/**
 * « Rund um die Uhr » ou une Spur de plus : ajoute à la ligne du Kasten `bi`
 * les Spuren demandées qui n'y sont pas encore. Le Kasten de départ reçoit la
 * ligne et, s'il n'en a pas, la PREMIÈRE Spur demandée qui manque à la ligne.
 *
 * Rend une NOUVELLE semaine (rien n'est muté) et la liste des index créés.
 * → { woche, neu:[bi], zeile } | { refus:{code} }
 */
export function spurenAnlegen(week, bi, gewuenscht) {
  const w = week && Array.isArray(week.blocks) ? week : null;
  if (!w || !w.blocks[bi]) return { refus: { code: "kein_kasten" } };
  const wunsch = [...new Set((gewuenscht || []).map(spurVon).filter(Boolean))];
  if (!wunsch.length) return { refus: { code: "keine_spur" } };
  const blocks = w.blocks.map((b) => b);
  const basis = { ...blocks[bi] };
  const zeile = zeileVon(basis.zeile) || neueZeileId();
  basis.zeile = zeile;
  const vorhanden = new Set(blocks.map((b, i) => (i === bi ? basis : b))
    .filter((b) => b && zeileVon(b.zeile) === zeile).map((b) => spurVon(b.spur)).filter(Boolean));
  const fehlt = wunsch.filter((s) => !vorhanden.has(s));
  if (!spurVon(basis.spur) && fehlt.length) { basis.spur = fehlt.shift(); vorhanden.add(basis.spur); }
  blocks[bi] = basis;
  const aktiv = [];
  for (let d = 0; d < 7; d++) if (tagGeplant(basis.days && basis.days[d])) aktiv.push(d);
  const neu = [];
  for (const s of fehlt) {
    const nb = emptyBlock();
    nb.zeile = zeile;
    nb.spur = s;
    nb.addr = basis.addr || "";
    for (const d of aktiv) {
      const Q = basis.days[d] || {};
      nb.titles[d] = clean((basis.titles || [])[d]) || clean((basis.titles || []).find(Boolean));
      for (const f of INFO) nb.days[d][f] = Q[f] || "";
      if (Q.z) nb.days[d].z = JSON.parse(JSON.stringify(Q.z));
      markeSetzen(nb.days[d], "geplant", true);
    }
    if (!aktiv.length) nb.titles = (basis.titles || []).slice();
    neu.push(blocks.length);
    blocks.push(nb);
  }
  return { woche: { ...w, blocks }, neu, zeile };
}

/** Le Kasten quitte sa ligne (il redevient sa propre Baustelle) : utilisé
 *  par la duplication d'un Kasten entier, qui fait une NOUVELLE Baustelle. */
export function ausDerZeile(b) {
  if (!b) return b;
  const c = { ...b };
  delete c.zeile; delete c.spur;
  return c;
}

const minuten = (hm) => { const m = /^(\d{1,2})[:.](\d{2})$/.exec(clean(hm)); return m && +m[2] <= 59 && (+m[1]) * 60 + (+m[2]) <= 1440 ? (+m[1]) * 60 + (+m[2]) : null; };   // audit 11.11 (mod-lib P091-4) : « 25:00 », « 07:60 » ne sont pas des heures
export function intervall(uhrzeit) {   // exportée (hotfix:rund_um_die_uhr_1215 : la même lecture de l heure)
  const m = /^\s*(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})/.exec(clean(uhrzeit));
  if (!m) return null;
  const a = minuten(m[1]); let b = minuten(m[2]);
  if (a == null || b == null || a === b || (a === 1440 && b === 0)) return null;   // audit 11.11 (mod-lib P091-4) : durée nulle = aucune plage (la paie compte 0), pas 24 h
  if (b <= a) b += 1440; // passe minuit (Nacht)
  return [a, b];
}
export const hm = (x) => { const m = ((x % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

/**
 * « Rund um die Uhr » : la couverture des 24 heures d'un jour, sur les Spuren
 * de la ligne qui ont une heure. Trous et chevauchements, nommés ; RIEN si
 * moins de deux Spuren portent une heure (on ne juge pas une couverture
 * qu'on ne connaît pas). La boucle de minuit n'est jugée que pour une ligne
 * qui porte une Nacht (`rund`). C'est un avertissement, jamais un refus : une
 * passation de trente minutes peut être voulue.
 * @returns {Array<{art:"luecke"|"ueberlappung", von:string, bis:string, minuten:number}>}
 */
export function tagesDeckung(week, kaesten, d, { rund = (kaesten || []).some((k) => k.spur === "N") } = {}) {
  const iv = (kaesten || []).map((k) => {
    const b = week && week.blocks && week.blocks[k.bi];
    const D = b && b.days && b.days[d];
    return D && tagGeplant(D) ? intervall(D.uhrzeit) : null;
  }).filter(Boolean).sort((a, b) => a[0] - b[0]);
  if (iv.length < 2) return [];
  const out = [];
  const start = iv[0][0];
  let ende = iv[0][1];
  for (let i = 1; i < iv.length; i++) {
    const [a, b] = iv[i];
    if (a > ende) out.push({ art: "luecke", von: hm(ende), bis: hm(a), minuten: a - ende });
    else if (a < ende) out.push({ art: "ueberlappung", von: hm(a), bis: hm(Math.min(ende, b)), minuten: Math.min(ende, b) - a });
    ende = Math.max(ende, b);
  }
  // La boucle du jour, seulement quand la ligne tourne « rund um die Uhr »
  // (elle porte une Nacht) : la fin de la dernière Spur retrouve le début de
  // la première le lendemain. Une ligne Früh et Spät n'a pas à couvrir la nuit.
  if (!rund) return out;
  const tagEnde = start + 1440;
  if (ende < tagEnde) out.push({ art: "luecke", von: hm(ende), bis: hm(tagEnde), minuten: tagEnde - ende });
  else if (ende > tagEnde) out.push({ art: "ueberlappung", von: hm(tagEnde), bis: hm(ende), minuten: ende - tagEnde });
  return out;
}

/**
 *  08.10.2026 · Wortlaut 455, lot E (concept §3.4) — « La Nacht est rangée au
 *  jour où elle commence. Une Nacht de « 22:00-06:00 » le lundi est dans la
 *  case du lundi, avec la mention « bis Di 06:00 ». » Le passage de minuit est
 *  celui que `intervall` lit déjà (fin ≤ début). Une heure illisible ne passe
 *  pas minuit : on ne devine pas.
 *  @param uhrzeit « 22:00-06:00 »
 *  @param d       le jour de la case (0 = lundi) ; le lendemain du dimanche
 *                 est le lundi de la semaine suivante (6 → 0).
 *  @returns `{ tag, bis }` (le jour suivant et l'heure de fin) ou `null`.
 */
export function ueberMitternacht(uhrzeit, d) {
  const iv = intervall(uhrzeit);
  if (!iv || iv[1] <= 1440) return null;
  const tag = Number.isInteger(d) && d >= 0 && d <= 6 ? (d + 1) % 7 : null;
  return { tag, bis: hm(iv[1]) };
}
