// C2-PS-INTERIEURS-3 · 22.12.2026 — LA GÉOMÉTRIE du bâtiment ouvert. PUR. Même vue que la ville (docs/planspiel-1215/plan/p3-karte.js) :
// losange 2:1, x vers le bas à droite (le sens du chemin), y vers le bas à gauche (la profondeur), z vers le haut. Les pièces se suivent
// le long de x ; entre deux pièces, un couloir ; le chemin traverse les portes à mi-profondeur. Les places d'une pièce sont en quinconce :
// deux étiquettes ne se recouvrent jamais (PAS règle la largeur et la hauteur libres).
import { zeileText } from "../_vertrag.js";
export const U = 24;            // unités du dessin par case
export const PAS = 3.8;         // écart des places : 182 de large, 91 de haut
const Y0 = 2.5;                 // la première rangée, devant les meubles du mur
export const TIEFE = Y0 + 3 * PAS + 1.4;
export const PFAD_Y = Y0 + 1.5 * PAS;   // le chemin, entre les rangées 1 et 2
export const GANG = 1.5, WAND = 3.1, TRENN = 0.62, SOCKEL = 1.7;
export const OFFEN_HOECHSTENS = 24;   // places d'une pièce ouverte ; le reste est dans sa fiche
export const HOECHSTENS = 4;    // places d'une pièce fermée ; au-delà, un groupe avec son nombre (la pièce s'ouvre)

/** Combien de colonnes de places pour n objets (2 par colonne, au moins 1). */
const spalten = (n) => Math.max(1, Math.ceil(n / 2));
const platz = (x0, i, j) => ({ x: x0 + 1.7 + i * PAS, y: Y0 + j * PAS });

/** Le plan : { raeume: [{ ...raum, x0, x1, sichtbar: [{ o, x, y }], gruppe }], breite, hoehe, pt } ; `offen` = l'id de la pièce ouverte. */
export function grundriss(raeume, offen = null) {
  let x = 0;
  const L = raeume.map((r, k) => {
    const max = r.id === offen ? OFFEN_HOECHSTENS : HOECHSTENS, alles = r.objekte.length <= max;
    const da = alles ? r.objekte : r.objekte.slice(0, max - 1), rest = alles ? [] : r.objekte.slice(max - 1);
    const n = da.length + (rest.length ? 1 : 0), c = spalten(n);
    const plaetze = [];
    for (let i = 0; i < c; i += 1) for (const j of i % 2 ? [1, 3] : [2, 0]) plaetze.push({ i, ...platz(x, i, j) });
    // ce qui est bloqué se tient tout au bout, devant la porte ; le groupe tout au début
    const wahl = plaetze.slice().sort((a, b) => b.i - a.i || Math.abs(a.y - PFAD_Y) - Math.abs(b.y - PFAD_Y)).slice(0, n);
    const sichtbar = da.map((o, i) => ({ o, x: wahl[i].x, y: wahl[i].y }));
    const gruppe = rest.length ? { objekte: rest, x: wahl[n - 1].x, y: wahl[n - 1].y } : null;
    const x0 = x, x1 = x + 1.7 + (c - 1) * PAS + 1.9; x = x1 + (k < raeume.length - 1 ? GANG : 0);
    return { ...r, x0, x1, sichtbar, gruppe };
  });
  const X = x, links = (TIEFE + 2.2) * U + 8, oben = WAND * U + 12;
  const pt = (px, py, pz = 0) => [links + (px - py) * U, oben + (px + py) * (U / 2) - pz * U];
  return { raeume: L, X, breite: links + (X + 1.8) * U + 8, hoehe: oben + (X + TIEFE) * (U / 2) + SOCKEL * U + 26, pt };
}
export const RAND_OBEN = 52, RAND_UNTEN = 34;   // px : la rangée des noms au-dessus du mur, le nom de la sortie dessous
/** La largeur en px du nom d'une pièce, selon l'échelle (sous 0.8 : le nom seul, sous 0.5 : son numéro). */
export const nameBreit = (r, f) => (f < 0.5 ? 26 : f < 0.8 ? 46 + 8.4 * (r.name || "").length : Math.max(52 + 10 * (r.name || "").length, 52 + 6.8 * zeileText(r).length));
/** La largeur en px que le bâtiment occupe à l'échelle f, noms compris. */
export const breiteBei = (plan, f) => Math.max(plan.breite * f, plan.pt(plan.X + 2.7, PFAD_Y)[0] * f + 100, ...plan.raeume.map((r) => plan.pt(r.x0, 0)[0] * f + nameBreit(r, f) + 8));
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
