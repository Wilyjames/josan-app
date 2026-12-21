// ============================================================
//  V2 · L5 RÉSILIENCE (T-C, 16.12.2026) · modell.js — LES BRIQUES COMMUNES DU LOT.
//  Clé : concept:v2_resilienz_1216 (AUS). Concept ch. 8.3, 7.4, 7.8. Contrat : docs/v2-1216/CONTRAT.md §2 (kern R-A).
//
//  Le « monde » (Welt) que lisent tous les moteurs du lot — tout est facultatif, une liste absente vaut vide :
//    bedarfe     : Bedarf[] (kern)          plusieurs Bedarfe peuvent porter le même engagementId (ex. : l'équipe de
//                                           nuit ET le lit de la nuit suivante) ; l'engagement est l'union de ses Bedarfe.
//    ressourcen  : Ressource[] (kern)       eigenschaften (toutes facultatives) :
//                    funktionen : ["R","SI"]   ce que la ressource sait remplir (défaut : [typ], ex. "fahrzeug", "bett") ;
//                    zulaessig  : ["A","B"]    engagements où elle est admissible (absent : partout) ;
//                    haengtAn   : ["V-R"]      ressources COMMUNES dont elle dépend (véhicule, logement, qualification
//                                              d'un autre) : retirer V-R rend aussi inutilisable tout ce qui en dépend (8.3) ;
//                    nachlaufMin: 60           retour + contrôle + transfert avant réemploi (7.8, R08) ;
//                    extern     : true         ressource payante (renfort, location, lit à obtenir) ;
//                    preis      : { betrag, quelle }   quelle = { tabelle, spalte } (prix déjà dans l'app) ou "Testdaten" ;
//                    bestaetigt : false        devis / offre sans confirmation reçue → jamais « bereit » (R14).
//    quellen     : { plan: "gelesen", fuhrpark: "nicht gelesen", … }   « bereit » interdit si une source n'est pas lue.
//  PUR : importe seulement le kern (R-A).
// ============================================================
import { enthaelt, ueberlappt, segment as seg } from "../kern/index.js";

export const SCHALTER = "concept:v2_resilienz_1216";
export const DOMAENE = "resilienz";

export const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();

/** Ce que la ressource sait remplir. */
export const funktionenVon = (r) => {
  const f = liste(r && r.eigenschaften && r.eigenschaften.funktionen).map(txt).filter(Boolean);
  return f.length ? f : [txt(r && r.typ)];
};

/** La ressource peut-elle tenir ce poste de cet engagement ? (fonction + admissibilité, sans le temps) */
export function passt(r, funktion, engagementId) {
  if (!r || !funktionenVon(r).includes(txt(funktion))) return false;
  const z = r.eigenschaften && r.eigenschaften.zulaessig;
  return !Array.isArray(z) || z.map(txt).includes(txt(engagementId));
}

/** La ressource est-elle disponible sur TOUT le segment ? (un trou d'une minute suffit à refuser, 7.8) */
export const verfuegbarFuer = (r, s) => Array.isArray(r && r.verfuegbar) && r.verfuegbar.length > 0 && enthaelt(r.verfuegbar, s);

/** Le segment réellement occupé : l'usage plus le retour, le contrôle et le transfert (R08). */
export function belegtSegment(r, s) {
  const n = Number(r && r.eigenschaften && r.eigenschaften.nachlaufMin);
  return Number.isInteger(n) && n > 0 ? seg(s.von, s.bis + n) : s;
}

/** Deux usages d'une même ressource se gênent-ils ? (chacun prolongé de son retour/contrôle) */
export const stoertSich = (r, a, b) => ueberlappt(belegtSegment(r, a), belegtSegment(r, b));

/**
 * Les ressources inutilisables quand on retire `ohne` : elles-mêmes, plus tout ce qui en dépend (haengtAn), de proche
 * en proche, sans boucle (5.3 « marquer les objets déjà visités »).
 * @returns Map<ressourceId, cheminTexte>  — le chemin explique pourquoi (« V-R → S3 »).
 */
export function unbrauchbar(ressourcen = [], ohne = []) {
  const aus = new Map();
  for (const id of liste(ohne).map(txt).filter(Boolean)) aus.set(id, id);
  let neu = true;
  while (neu) {
    neu = false;
    for (const r of liste(ressourcen)) {
      if (!r || aus.has(r.id)) continue;
      const h = liste(r.eigenschaften && r.eigenschaften.haengtAn).map(txt).find((x) => aus.has(x));
      if (h) { aus.set(r.id, `${aus.get(h)} → ${r.id}`); neu = true; }
    }
  }
  return aus;
}

/**
 * Les ressources qui PARTAGENT une dépendance avec ce qu'on retire (même conducteur unique, même bailleur, même
 * qualification portée par un autre) : Map<id, [dépendances communes]>. Un repli qui en fait partie n'est pas un repli (8.3).
 */
export function gemeinsameAbhaengigkeit(ressourcen = [], ohne = [], weg = unbrauchbar(ressourcen, ohne)) {
  const h = (r) => liste(r && r.eigenschaften && r.eigenschaften.haengtAn).map(txt).filter(Boolean);
  const hx = new Set(liste(ressourcen).filter((r) => r && liste(ohne).includes(r.id)).flatMap(h));
  const out = new Map();
  for (const r of liste(ressourcen)) {
    if (!r || weg.has(r.id)) continue;
    const g = h(r).filter((x) => hx.has(x) || weg.has(x));
    if (g.length) out.set(r.id, g);
  }
  return out;
}

/** Lecture d'un prix : un montant seulement si sa source est citée (table + colonne, ou « Testdaten »). */
export function preisVon(r) {
  const e = (r && r.eigenschaften) || {};
  if (e.extern !== true && e.preis == null) return { art: "eigen" };                     // ressource interne : aucun surcoût modélisé
  const p = e.preis || {};
  const q = p.quelle;
  const quelleOk = q === "Testdaten" || (q && typeof q === "object" && txt(q.tabelle) && txt(q.spalte));
  if (!quelleOk || !Number.isFinite(Number(p.betrag))) return { art: "nicht_gemessen", text: "nicht gemessen" };
  return { art: "betrag", betrag: Number(p.betrag), quelle: q === "Testdaten" ? "Testdaten" : `${txt(q.tabelle)}.${txt(q.spalte)}` };
}

/** Les engagements du monde, chacun avec ses Bedarfe (dans l'ordre d'entrée). */
export function engagementsVon(bedarfe = []) {
  const m = new Map();
  for (const b of liste(bedarfe)) {
    if (!b || !txt(b.engagementId)) continue;
    if (!m.has(b.engagementId)) m.set(b.engagementId, []);
    m.get(b.engagementId).push(b);
  }
  return m;
}

/** Le segment de référence d'un engagement (pour l'id stable du verdict) : celui de son premier Bedarf. */
export const hauptSegment = (bedarfe) => liste(bedarfe)[0] && liste(bedarfe)[0].segment;

/** Les sources « nicht gelesen » du monde (règle 1 du contrat). */
export const ungelesen = (quellen = {}) => Object.keys(quellen || {}).filter((k) => quellen[k] !== "gelesen").sort();
