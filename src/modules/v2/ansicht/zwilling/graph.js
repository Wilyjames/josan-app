// ============================================================
//  V2 · ÉCRANS · I13 C2-ZWILLING-GRAPHE (compte 2, 19.12.2026) · graph.js — le GRAPHE du mode « Karte und
//  Abhängigkeiten » (concept 10.3, l. 781 : « Le graphe s'ouvre sur un objet, ses dépendances proches et la prochaine
//  conséquence ; l'utilisateur développe les chemins utiles, filtre par période ou service et peut basculer en liste »).
//  Clé concept:v2_zwilling_graphe_1219 (AUS : l'écran C2-ZWILLING-REEL, liste seule, à l'octet).
//
//  Entrée : la sortie de reel.js `karteEcht` (déjà filtrée par `karteFiltern`). AUCUNE autre lecture : pas de réseau,
//  pas de fiche personne, jamais une ville ni une adresse de Mitarbeiter (les personnes ne sont que leur nom d'affichage).
//  Une source absente → « nicht gelesen » ; un droit manquant → le texte « nicht freigegeben » de reel.js.
//  Mise en page DÉTERMINISTE, sans bibliothèque : trois colonnes (Startpunkte | Baustellen | Ressourcen), ordre fixe
//  (tri par nom, puis barycentre des voisins), coordonnées entières. Même entrée = même dessin, quel que soit l'ordre reçu.
//  PUR : aucune horloge, aucun hasard, aucun DOM.
// ============================================================

import { v2GraphUkIdAn } from "./schalter.js";   // I175 : fix:v2_graph_uk_id_1219 (AUS : nœud `uk:<nom>`, le graphe d'hier à l'octet)

const txt = (v) => (v == null ? "" : String(v)).trim();
const RANG = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };
export const ZUSTAND_WORT = { bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" };
export const NICHT_GELESEN = "nicht gelesen";
const ordne = (a, b) => (a < b ? -1 : a > b ? 1 : 0);   // ordre binaire : le même sur toute machine, toute langue

/** Au téléphone, au-delà de ce nombre de nœuds le graphe n'est plus lisible : la liste s'ouvre d'abord.
 *  10 = au-delà, la colonne la plus haute dépasse deux écrans de téléphone (banc chromium, 390 de large). */
export const SCHMAL_MAX_KNOTEN = 10;

// géométrie (unités de la viewBox, rendue à 100 % de largeur, au moins 30rem : 56 × 480 ∕ 594 ≈ 45, un nœud fait ≥ 2,75rem au téléphone)
export const MASS = Object.freeze({ breite: 150, hoehe: 56, abstandY: 16, abstandX: 64, rand: 8 });
const SPALTEN = ["start", "ort", "ressource"];

const SCHLECHTER = (a, b) => ((RANG[b] ?? 1) > (RANG[a] ?? 1) ? b : a);
/** I24 (relecture, B-G1) : un lieu vu À TRAVERS le filtre Tag / Dienst. karteFiltern ne réduit que ses Schichten : l'état, la
 *  « Nächste Folge » et les personnes sont ici tirés des Schichten restantes (mêmes règles que reel.js karteEcht). Sans
 *  `personen` par Schicht (ancienne entrée), les personnes du lieu restent celles reçues. */
function imFilter(o) {
  const sch = Array.isArray(o.schichten) ? o.schichten : [];
  const naechste = sch.find((s) => s.zustand !== "bereit") || null;
  const mitLeuten = sch.length > 0 && sch.every((s) => Array.isArray(s.personen));
  return { ...o,
    zustand: sch.reduce((z, s) => SCHLECHTER(z, s.zustand), "bereit"),
    folge: naechste ? `${naechste.zeit}: ${naechste.zustand === "nicht_moeglich" ? "nicht möglich" : "zu bestätigen"}` : "keine offene Schicht diese Woche",
    personen: mitLeuten ? [...new Set(sch.flatMap((s) => s.personen))].sort((a, b) => a.localeCompare(b, "de")) : o.personen };
}

/**
 * Les nœuds et les liens du graphe.
 * @param k  karteEcht (gelesen, non verweigert), éventuellement filtrée
 * @returns { knoten, kanten, hinweise } — hinweise : les sources non lues / non freigegeben, une ligne chacune
 */
export function graphDaten(k, { ukNachId = v2GraphUkIdAn() } = {}) {
  if (!k || !k.gelesen || k.verweigert) return { knoten: [], kanten: [], hinweise: [] };
  const knoten = new Map();
  const kanten = new Map();
  const hinweise = new Set();
  const orte = [...k.orte].sort((a, b) => ordne(a.id, b.id));
  // I175 C2-GRAPH-UK-ID (D-2, clé fix:v2_graph_uk_id_1219) : une Unterkunft est identifiée par son id (reel.js `startpunkte[].id`),
  // jamais par son nom (deux maisons « Monteurzimmer », ou toutes celles sans nom, dites « Unterkunft »). Sans id (entrée
  // d'avant) : la maison de CE lieu, à sa place. Un nom porté par UNE seule maison garde le nœud `uk:<nom>` d'hier (même
  // sortie) ; un nom porté par plusieurs maisons → `uk:<nom>#<id>`, un nœud par maison. Clé AUS : `uk:<nom>`, comme hier.
  const ukId = (o, s, i) => txt(s.id) || `${o.id}:${i}`;
  const ukJeName = new Map();
  if (ukNachId) for (const o of orte) (o.startpunkte || []).forEach((s, i) => { const m = ukJeName.get(s.name) || new Set(); m.add(ukId(o, s, i)); ukJeName.set(s.name, m); });
  const ukKnoten = (o, s, i) => (ukNachId && ukJeName.get(s.name).size > 1 ? `uk:${s.name}#${ukId(o, s, i)}` : `uk:${s.name}`);
  const add = (id, n) => { if (!knoten.has(id)) knoten.set(id, { id, ...n, orte: [] }); return knoten.get(id); };
  for (const o0 of orte) {
    const o = imFilter(o0);
    const oid = `ort:${o.id}`;
    add(oid, { art: "ort", spalte: "ort", name: o.ort, zustand: o.zustand, adresse: o.adresse || NICHT_GELESEN,
      folge: o.folge, schichten: o.schichten.length,
      fahrzeugeText: o.fahrzeuge ? null : (o.fahrzeugeText === "Fahrzeuge nicht gelesen" ? `Fahrzeuge: ${NICHT_GELESEN}` : o.fahrzeugeText),
      startText: o.startpunkte ? null : (o.startText === "Unterkünfte nicht gelesen" ? `Unterkünfte: ${NICHT_GELESEN}` : o.startText) });
    const link = (rid, art) => {
      const kid = `${rid}>${oid}`;
      if (!kanten.has(kid)) kanten.set(kid, { id: kid, von: rid, nach: oid, art });
      const r = knoten.get(rid);
      if (!r.orte.includes(o.id)) r.orte.push(o.id);
    };
    for (const p of o.personen) { add(`ma:${p}`, { art: "person", spalte: "ressource", name: p }); link(`ma:${p}`, "person"); }
    if (o.fahrzeuge) for (const f of o.fahrzeuge) { add(`fz:${f}`, { art: "fahrzeug", spalte: "ressource", name: f }); link(`fz:${f}`, "fahrzeug"); }
    else hinweise.add(knoten.get(oid).fahrzeugeText);
    if (o.startpunkte) o.startpunkte.forEach((s, i) => {
      const uid = ukKnoten(o, s, i);
      add(uid, { art: "unterkunft", spalte: "start", name: s.name, fahrt: s.fahrt });
      link(uid, "start");
    }); else hinweise.add(knoten.get(oid).startText);
  }
  const zust = new Map(orte.map((o) => [o.id, imFilter(o)]));
  for (const n of knoten.values()) {
    if (n.art === "ort") continue;
    n.orte.sort(ordne);
    // la prochaine conséquence d'une ressource = celle du lieu le plus mal en point qu'elle sert (ordre : état, nom)
    const schlimm = [...n.orte].sort((a, b) => (RANG[zust.get(b).zustand] ?? 1) - (RANG[zust.get(a).zustand] ?? 1) || ordne(a, b))[0];
    n.zustand = zust.get(schlimm).zustand;
    n.folge = `${schlimm} · ${zust.get(schlimm).folge}`;
  }
  return { knoten: [...knoten.values()], kanten: [...kanten.values()].sort((a, b) => ordne(a.id, b.id)), hinweise: [...hinweise].filter(Boolean).sort(ordne) };
}

/**
 * La mise en page : colonnes fixes ; dans la colonne centrale, tri par nom ; dans les deux autres, tri par barycentre des
 * lieux reliés, puis par sorte (Person avant Fahrzeug), puis par nom. Coordonnées entières.
 */
export function graphLayout(d) {
  const { breite, hoehe, abstandY, abstandX, rand } = MASS;
  const pitch = hoehe + abstandY;
  const spalte = (s) => d.knoten.filter((n) => n.spalte === s);
  const orte = spalte("ort").sort((a, b) => ordne(a.name, b.name));
  const rang = new Map(orte.map((n, i) => [n.name, i]));
  const bary = (n) => n.orte.reduce((s, o) => s + (rang.get(o) ?? 0), 0) / Math.max(1, n.orte.length);
  const SORTE = { unterkunft: 0, person: 1, fahrzeug: 2 };
  const seite = (s) => spalte(s).sort((a, b) => bary(a) - bary(b) || SORTE[a.art] - SORTE[b.art] || ordne(a.name, b.name));
  const reihen = { start: seite("start"), ort: orte, ressource: seite("ressource") };
  const hoechste = Math.max(1, ...SPALTEN.map((s) => reihen[s].length));
  const H = rand * 2 + hoechste * pitch - abstandY;
  const W = rand * 2 + SPALTEN.length * breite + (SPALTEN.length - 1) * abstandX;
  const pos = new Map();
  SPALTEN.forEach((s, si) => {
    const liste = reihen[s];
    const versatz = Math.round(((hoechste - liste.length) * pitch) / 2);   // colonne centrée verticalement
    liste.forEach((n, i) => pos.set(n.id, { x: rand + si * (breite + abstandX), y: rand + versatz + i * pitch, w: breite, h: hoehe }));
  });
  const knoten = SPALTEN.flatMap((s) => reihen[s]).map((n) => ({ ...n, ...pos.get(n.id) }));
  const kanten = d.kanten.map((e) => {
    const a = pos.get(e.von), b = pos.get(e.nach);
    // la ressource est à droite du lieu, le point de départ à gauche : le trait part toujours du bord le plus proche
    const links = a.x < b.x;
    const x1 = links ? a.x + a.w : a.x, x2 = links ? b.x : b.x + b.w;
    return { ...e, x1, y1: a.y + a.h / 2, x2, y2: b.y + b.h / 2 };
  });
  return { breite: W, hoehe: H, knoten, kanten };
}

/** Les voisins directs d'un nœud (ses dépendances proches), dans l'ordre du dessin. */
export function nachbarn(layout, id) {
  const ids = new Set(layout.kanten.flatMap((e) => (e.von === id ? [e.nach] : e.nach === id ? [e.von] : [])));
  return layout.knoten.filter((n) => ids.has(n.id));
}

/** Le nœud d'ouverture : le lieu le plus mal en point (puis par nom) ; sinon le premier nœud. */
export function startKnoten(layout) {
  const orte = layout.knoten.filter((n) => n.art === "ort");
  const s = [...orte].sort((a, b) => (RANG[b.zustand] ?? 1) - (RANG[a.zustand] ?? 1) || ordne(a.name, b.name))[0];
  return (s || layout.knoten[0] || {}).id || null;
}

const ART_WORT = { ort: "Baustelle", unterkunft: "Unterkunft", person: "Person", fahrzeug: "Fahrzeug" };
export const artWort = (n) => ART_WORT[n.art] || n.art;

/** Ce que le lecteur d'écran annonce sur un nœud : quoi, état, prochaine conséquence, nombre de dépendances. */
export function knotenAnsage(layout, n) {
  const nb = nachbarn(layout, n.id).length;
  const teile = [`${n.name}, ${artWort(n)}`];
  if (n.art === "ort") teile.push(`${n.schichten} ${n.schichten === 1 ? "Schicht" : "Schichten"}`, `Adresse: ${n.adresse}`);
  if (n.art === "unterkunft") teile.push(`Fahrt: ${txt(n.fahrt) || NICHT_GELESEN}`);
  teile.push(ZUSTAND_WORT[n.zustand] || NICHT_GELESEN);
  teile.push(`Nächste Folge: ${txt(n.folge) || NICHT_GELESEN}`);
  if (n.art === "ort") { if (n.fahrzeugeText) teile.push(n.fahrzeugeText); if (n.startText) teile.push(n.startText); }
  teile.push(`${nb} ${nb === 1 ? "Abhängigkeit" : "Abhängigkeiten"}`);
  return `${teile.join(". ")}.`;
}

/** La vue par défaut : au téléphone (schmal) et au-delà de SCHMAL_MAX_KNOTEN nœuds → la liste ; sinon le graphe. */
export function standardAnsicht({ knoten, schmal }) {
  return schmal && knoten > SCHMAL_MAX_KNOTEN ? "liste" : "graph";
}
