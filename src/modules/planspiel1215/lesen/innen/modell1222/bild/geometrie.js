// C2-PS-INTERIEURS-3 · 22.12.2026 — LA GÉOMÉTRIE du bâtiment ouvert. PUR. Même vue que la ville (docs/planspiel-1215/plan/p3-karte.js) :
// losange 2:1, x vers le bas à droite (le sens du chemin), y vers le bas à gauche (la profondeur), z vers le haut. Les pièces se suivent
// le long de x ; entre deux pièces, un couloir ; le chemin traverse les portes à mi-profondeur. Les places d'une pièce sont en quinconce :
// deux étiquettes ne se recouvrent jamais (PAS règle la largeur et la hauteur libres).
import { LEER_WORT, zeileText } from "../_vertrag.js";
export const U = 24;            // unités du dessin par case
export const PAS = 3.8;         // écart des places : 182 de large, 91 de haut
const Y0 = 2.5;                 // la première rangée, devant les meubles du mur
export const TIEFE = Y0 + 3 * PAS + 1.4;
export const PFAD_Y = Y0 + 1.5 * PAS;   // le chemin, entre les rangées 1 et 2
export const GANG = 1.5, WAND = 3.1, TRENN = 0.62, SOCKEL = 1.7;
export const OFFEN_HOECHSTENS = 24;   // places d'une pièce ouverte ; le reste est dans sa fiche
export const KOPFBAND = 78;     // étage au téléphone : la bande du nom de la pièce, au-dessus du mur
export const HOECHSTENS = 4;    // places d'une pièce fermée ; au-delà, un groupe avec son nombre (la pièce s'ouvre)

const SORTEN = 5;              // groupes d'une pièce : un par sorte ; au-delà, le dernier dit « weitere »
/** Combien de colonnes de places pour n objets (2 par colonne, au moins 1). */
const spalten = (n) => Math.max(1, Math.ceil(n / 2));
const platz = (x0, i, j) => ({ x: x0 + 1.7 + i * PAS, y: Y0 + j * PAS });

/** Ce qui ne tient pas dans la pièce, regroupé par sorte (« + 12 Schichten ») ; plus de `max` sortes : la dernière dit « weitere ». */
function gruppen(rest, id, max) {
  const je = new Map(); for (const o of rest) { if (!je.has(o.art)) je.set(o.art, []); je.get(o.art).push(o); }
  const l = [...je].sort((a, b) => b[1].length - a[1].length), einzeln = l.length <= max ? l : l.slice(0, max - 1), mix = l.length <= max ? [] : l.slice(max - 1).flatMap(([, o]) => o);
  return [...einzeln.map(([art, objekte]) => ({ id: `gruppe:${id}:${art}`, art, objekte })), ...(mix.length ? [{ id: `gruppe:${id}:mix`, art: null, objekte: mix }] : [])];
}
/** Qui a une place, qui est dans un groupe. Pièce fermée : les plus graves, puis un groupe par sorte. Une sorte dépliée : elle d'abord. */
function verteilen(r, offen) {
  const [raum, art] = (offen || "").split("|"), auf = raum === r.id, L = auf && art ? [...r.objekte.filter((o) => o.art === art), ...r.objekte.filter((o) => o.art !== art)] : r.objekte;
  const genug = auf && art ? Math.min(OFFEN_HOECHSTENS, L.filter((o) => o.art === art).length + 3) : auf ? OFFEN_HOECHSTENS : HOECHSTENS;
  if (L.length <= Math.max(genug, HOECHSTENS)) return { da: L, G: [] };
  const sorten = (ab) => new Set(L.slice(ab).map((o) => o.art)).size, n = genug - Math.min(SORTEN, sorten(genug - 1)), da = L.slice(0, Math.max(1, n));
  return { da, G: gruppen(L.slice(da.length), r.id, SORTEN) };
}

/**
 * Le plan : { raeume: [{ ...raum, teil, x0, x1, sichtbar: [{ o, x, y }], gruppen: [{ id, art, objekte, x, y }], pt }], X, breite, hoehe, pt }.
 * `offen` = l'id de la pièce ouverte (« id|sorte » : une seule sorte dépliée). `hochkant` (téléphone) : une pièce par étage, l'une sous l'autre ;
 * le chemin descend, une pièce sur deux est retournée pour que sa sortie soit juste au-dessus de l'entrée suivante ; une pièce ouverte prend
 * autant d'étages qu'il lui faut (`teil`), jamais plus large que l'écran.
 */
export function grundriss(raeume, offen = null, { hochkant = false } = {}) {
  let x = 0;
  const L = raeume.flatMap((r) => {
    const { da, G } = verteilen(r, offen), alles = [...da.map((o) => ({ o })), ...G.map((g) => ({ g }))];
    // au téléphone, quatre par étage ; ce qui est arrêté reste au dernier, devant la porte
    const stoesse = []; if (hochkant) for (let i = 0; i < alles.length; i += HOECHSTENS) stoesse.unshift(alles.slice(i, i + HOECHSTENS)); if (!stoesse.length) stoesse.push(alles);
    return stoesse.map((teilL, teil) => {
      const n = teilL.length, c = spalten(n), plaetze = [];
      for (let i = 0; i < c; i += 1) for (const j of i % 2 ? [1, 3] : [2, 0]) plaetze.push({ i, ...platz(x, i, j) });
      // ce qui est bloqué se tient tout au bout, devant la porte ; les groupes tout au début
      const wahl = plaetze.sort((a, b) => b.i - a.i || Math.abs(a.y - PFAD_Y) - Math.abs(b.y - PFAD_Y)).slice(0, n), an = (q) => ({ x: q.x, y: q.y });
      const sichtbar = teilL.flatMap((t, i) => (t.o ? [{ o: t.o, ...an(wahl[i]) }] : [])), gr = teilL.flatMap((t, i) => (t.g ? [{ ...t.g, ...an(wahl[i]) }] : []));
      const x0 = x, x1 = x + 1.7 + (c - 1) * PAS + 1.9; x = x1 + GANG;
      return { ...r, teil, letzter: teil === stoesse.length - 1, x0, x1, sichtbar, gruppen: gr };
    });
  });
  const X = x - (L.length ? GANG : 0);
  if (!hochkant) {
    const links = (TIEFE + 2.2) * U + 8, oben = WAND * U + 12, pt = (px, py, pz = 0) => [links + (px - py) * U, oben + (px + py) * (U / 2) - pz * U];
    return { raeume: L.map((r) => ({ ...r, pt })), X, breite: links + (X + 1.8) * U + 8, hoehe: oben + (X + TIEFE) * (U / 2) + SOCKEL * U + 26, pt, hochkant };
  }
  const RAND = 34, breite = Math.max(...L.map((r) => (r.x1 - r.x0 + TIEFE) * U)) + 2 * RAND; let y = 0;
  const R = L.map((r, i) => {
    const len = r.x1 - r.x0, kopf = r.teil ? 14 : KOPFBAND, oben = y + kopf + WAND * U, spiegel = i % 2 === 1, links = (breite - (len + TIEFE) * U) / 2 + TIEFE * U;
    y = oben + (len + TIEFE) * (U / 2) + SOCKEL * U + 10;
    const pt = (px, py, pz = 0) => { const s = links + (px - r.x0 - py) * U; return [spiegel ? breite - s : s, oben + (px - r.x0 + py) * (U / 2) - pz * U]; };
    return { ...r, pt, spiegel, oben: oben - WAND * U - kopf };
  });
  // un point du chemin appartient à la pièce où il commence, couloir compris
  const pt = (px, py, pz = 0) => { let r = R[0]; for (const q of R) if (px >= q.x0 - 0.01) r = q; return r.pt(px, py, pz); };
  return { raeume: R, X, breite, hoehe: y + 8, pt, hochkant };
}
/** Le chemin d'un étage à l'autre : de la sortie d'une pièce à l'entrée de la suivante. */
export const treppen = (plan) => (plan.hochkant ? plan.raeume.slice(1).map((r, i) => { const v = plan.raeume[i], a = v.pt(v.x1 + 0.9, PFAD_Y, 0.03), b = r.pt(r.x0 - 0.9, PFAD_Y, 0.03), m = (b[1] - a[1]) / 2; return { id: `${r.id}:${r.teil}`, d: `M${f(a[0])} ${f(a[1])}C${f(a[0] + (a[0] - v.pt(v.x1, PFAD_Y)[0]) * 0.8)} ${f(a[1] + m)} ${f(b[0] + (b[0] - r.pt(r.x0, PFAD_Y)[0]) * 0.8)} ${f(b[1] - m)} ${f(b[0])} ${f(b[1])}` }; }) : []);
export const RAND_OBEN = 52, RAND_UNTEN = 34;   // px : la rangée des noms au-dessus du mur, le nom de la sortie dessous
/** La largeur en px du nom d'une pièce, selon l'échelle (sous 0.8 : le nom seul, sous 0.5 : son numéro). */
export const nameBreit = (r, f) => (f < 0.5 ? 26 : f < 0.8 ? 46 + 8.4 * (r.name || "").length + (r.leerArt ? 8 + 6.8 * LEER_WORT[r.leerArt].length : 0) : Math.max(52 + 10 * (r.name || "").length, 52 + 6.8 * zeileText(r).length));
/** La largeur en px que le bâtiment occupe à l'échelle f, noms compris. */
export const breiteBei = (plan, f) => (plan.hochkant ? plan.breite * f : Math.max(plan.breite * f, plan.pt(plan.X + 2.7, PFAD_Y)[0] * f + 100, ...plan.raeume.map((r) => plan.pt(r.x0, 0)[0] * f + nameBreit(r, f) + 8)));
/** « Ganz » : la plus grande échelle où tout le bâtiment tient dans le cadre (largeur, et hauteur si elle est donnée). */
export function ganzFaktor(plan, weite, hoch = Infinity) {
  let f = 1.15; while (f > 0.12 && (breiteBei(plan, f) > weite || plan.hoehe * f + RAND_OBEN + RAND_UNTEN > hoch)) f -= 0.01;
  return f;
}
const f = (n) => (Math.round(n * 10) / 10).toString();
/** Un polygone : [[x, y, z], …] → « M…z ». */
export const flaeche = (pt, ecken) => `M${ecken.map((e) => pt(...e).map(f).join(" ")).join("L")}z`;
export const linie = (pt, ecken) => `M${ecken.map((e) => pt(...e).map(f).join(" ")).join("L")}`;
/** Un lien au sol entre deux objets : une courbe qui descend puis remonte, jamais une droite à travers les étiquettes. */
export function bogen(a, b) {
  const m = Math.max(24, Math.abs(b[0] - a[0]) * 0.22);
  return `M${f(a[0])} ${f(a[1])}C${f(a[0])} ${f(a[1] + m)} ${f(b[0])} ${f(b[1] + m)} ${f(b[0])} ${f(b[1])}`;
}
