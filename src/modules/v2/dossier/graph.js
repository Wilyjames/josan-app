// ============================================================
//  V2 · DOSSIER (T-A, 16.12.2026) · graph.js — PARCOURIR LES DÉPENDANCES DANS LES DEUX SENS (concept 5.2, 5.3, 17.1 L1).
//  · Un index aller (von → nach) et un index retour (nach → von), construits UNE fois sur les mêmes relations :
//    le parcours aller et le parcours retour lisent les mêmes objets, ils ne peuvent pas diverger.
//  · Propagation SANS BOUCLE : chaque nœud est développé une seule fois (marque « besucht ») ; on conserve chaque
//    chemin le plus court utile à l'explication (au plus PFADE_MAX par nœud), jamais un chemin qui repasse par un nœud.
//  · Filtre temporel : une relation ne sert que si elle vaut pendant la fenêtre demandée (beziehung.giltIn).
//  · Recette L1 (17.1) : `hinUndZurueck` — du poste à la ressource puis de la ressource au poste, mêmes relations.
//  PUR : importe seulement ./beziehung.js (et par lui le kern).
// ============================================================
import { knotenVon, giltIn, neuesteJeId } from "./beziehung.js";

export const PFADE_MAX = 20;

/** Construit le graphe : { kanten: Map id→bz, aus: Map knoten→[id], ein: Map knoten→[id], ersetzt }. */
export function graphBauen(beziehungen = []) {
  const { beziehungen: liste, ersetzt } = neuesteJeId(beziehungen);
  const kanten = new Map(), aus = new Map(), ein = new Map();
  const add = (m, k, id) => { if (!m.has(k)) m.set(k, []); m.get(k).push(id); };
  for (const b of liste.sort((a, c) => (a.id < c.id ? -1 : 1))) {   // ordre stable : même entrée → même sortie
    kanten.set(b.id, b);
    add(aus, knotenVon(b.von), b.id);
    add(ein, knotenVon(b.nach), b.id);
  }
  return Object.freeze({ kanten, aus, ein, ersetzt });
}

function nachbarKanten(g, k, richtung, fenster, filter) {
  const ids = [
    ...(richtung !== "rueck" ? (g.aus.get(k) || []).map((id) => [id, "vor"]) : []),
    ...(richtung !== "vor" ? (g.ein.get(k) || []).map((id) => [id, "rueck"]) : []),
  ];
  const out = [];
  for (const [id, r] of ids) {
    const b = g.kanten.get(id);
    if (!b || !giltIn(b, fenster) || (filter && !filter(b))) continue;
    out.push({ b, ziel: r === "vor" ? knotenVon(b.nach) : knotenVon(b.von) });
  }
  return out;
}

/**
 * Tous les objets atteints depuis `start`, avec les chemins (listes d'ids de relation) qui y mènent.
 * @param o.richtung "vor" (von→nach) | "rueck" (nach→von) | "beide"
 * @param o.fenster  segment : seules les relations valables pendant cette fenêtre comptent
 * @param o.maxTiefe profondeur maximale (défaut : sans limite, la marque empêche déjà les boucles)
 * @param o.filter   (bz) → bool, relation admise
 * @returns { start, erreicht: [knoten], tiefe: {knoten: n}, pfade: {knoten: [[bzId…]]}, kanten: [bzId] }
 */
export function abhaengigkeiten(g, start, { richtung = "vor", fenster = null, maxTiefe = Infinity, filter = null } = {}) {
  const s = knotenVon(start);
  const tiefe = { [s]: 0 }, pfade = { [s]: [[]] }, benutzt = new Set();
  let schicht = [s];
  for (let t = 1; schicht.length && t <= maxTiefe; t += 1) {
    const naechste = [];
    for (const k of schicht) {
      for (const { b, ziel } of nachbarKanten(g, k, richtung, fenster, filter)) {
        if (tiefe[ziel] != null && tiefe[ziel] < t) continue;            // déjà visité plus près : pas de boucle
        if (tiefe[ziel] == null) { tiefe[ziel] = t; pfade[ziel] = []; naechste.push(ziel); }
        benutzt.add(b.id);
        for (const p of pfade[k]) if (pfade[ziel].length < PFADE_MAX) pfade[ziel].push([...p, b.id]);
      }
    }
    schicht = naechste;
  }
  const erreicht = Object.keys(tiefe).filter((k) => k !== s).sort((a, b) => tiefe[a] - tiefe[b] || (a < b ? -1 : 1));
  return { start: s, erreicht, tiefe, pfade, kanten: [...benutzt].sort() };
}

const artVon = (k) => String(k).split(":")[0];

/**
 * Recette L1 : du poste vers les ressources, puis de chaque ressource atteinte vers le poste.
 * Les relations utilisées dans les deux sens doivent être les mêmes.
 * @param o.ressourcenArten arts terminales (défaut : fahrzeug, bett, artikel, buero) ; « person » est un intermédiaire.
 * @returns { gleich, ressourcen: [knoten], hin: [bzId], rueck: [bzId], nurHin: [bzId], nurRueck: [bzId] }
 */
export function hinUndZurueck(g, postenKnoten, { fenster = null, ressourcenArten = ["fahrzeug", "bett", "artikel", "buero"] } = {}) {
  const p = knotenVon(postenKnoten);
  const hin = abhaengigkeiten(g, p, { richtung: "vor", fenster });
  const ressourcen = hin.erreicht.filter((k) => ressourcenArten.includes(artVon(k)));
  // Relations aller qui mènent à une ressource (les chemins), et non tout le voisinage.
  const hinIds = new Set();
  for (const r of ressourcen) for (const pf of hin.pfade[r]) for (const id of pf) hinIds.add(id);
  const rueckIds = new Set();
  for (const r of ressourcen) {
    const zu = abhaengigkeiten(g, r, { richtung: "rueck", fenster });
    for (const pf of zu.pfade[p] || []) for (const id of pf) rueckIds.add(id);
  }
  const nurHin = [...hinIds].filter((id) => !rueckIds.has(id)).sort();
  const nurRueck = [...rueckIds].filter((id) => !hinIds.has(id)).sort();
  return { gleich: nurHin.length === 0 && nurRueck.length === 0, ressourcen, hin: [...hinIds].sort(), rueck: [...rueckIds].sort(), nurHin, nurRueck };
}

/** Les postes qui dépendent d'une ressource (sens inverse), avec leurs chemins : « un clic sur le véhicule affiche tous
 *  les trajets qui en dépendent » (5.2). */
export function wasHaengtAb(g, ressourceKnoten, { fenster = null, zielArt = "posten" } = {}) {
  const r = abhaengigkeiten(g, ressourceKnoten, { richtung: "rueck", fenster });
  const ziele = r.erreicht.filter((k) => artVon(k) === zielArt);
  return { ressource: r.start, betroffen: ziele, pfade: Object.fromEntries(ziele.map((k) => [k, r.pfade[k]])) };
}
