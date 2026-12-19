// ============================================================
//  V2 · ANSCHLUSS · domaenenAlle1219.js (K-R5, compte 3, 19.12.2026) — LOT A RESTANT : LES CINQ DOMAINES SUR LE RÉEL.
//  Clé concept:v2_domaenen_alle_1219, livrée AUS (fiche docs/schalter/concept-v2-domaenen-alle-1219.md).
//  Le LOT 4f (gesamtEcht.js) juge déjà véhicules, lits et matériel par Schicht et le Büro par fonction et par jour ; il restait :
//   ① `DOMAENEN = ["personal"]` (echt.js, lage.js) : les sources manquantes annoncées (Lage, Wochenplan, Vergleich, Krise) ne
//      parlaient que du personnel → AN : celles des cinq domaines (Fahrzeuge, Unterkünfte, Material, Vertretungsplan…) ;
//   ② une Schicht dont un domaine n'est PAS LU (source absente) pouvait rester « bereit » → AN : le domaine non lu entre dans
//      les sources obligatoires de la Schicht (règle 1 : « nicht gelesen » interdit « bereit ») ; « kein … erfasst » ne bloque pas ;
//   ③ une ligne par domaine (V2 : combien de Schichten jugées et dans quel état) AVEC la réponse V1 du module à côté ;
//   ④ aucun id technique dans un texte : véhicule sans Kennzeichen → « ein Fahrzeug », maison sans nom → « eine Unterkunft »,
//      article sans nom → « ein Artikel ».
//  Mêmes ids de verdict qu'avant (rien ne change l'id). AUS : chaque fonction rend la valeur d'hier (banc + contre-épreuve).
//  PUR, sauf la lecture de la carte des clés (lib/schalterKarte.js). Aucune paie, aucune horloge.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { hausAktiv } from "../ressourcen/betten.js";

export const V2_DOMAENEN_ALLE_SCHALTER = "concept:v2_domaenen_alle_1219";   // nom en …_SCHALTER : lu par scripts/messung-schalter-manifest.mjs
export const V2_DOMAENEN_ALLE = V2_DOMAENEN_ALLE_SCHALTER;
export const domaenenAlleAn = () => { try { return schalterAn(V2_DOMAENEN_ALLE) === true; } catch { return false; } };

/** Les domaines de quellen.js dont les sources sont annoncées manquantes. AUS : ["personal"] (hier). */
export const ALLE_DOMAENEN = Object.freeze(["personal", "fahrzeug", "betten", "material", "buero"]);
export const fehlDomaenen = (an = domaenenAlleAn) => (an() ? [...ALLE_DOMAENEN] : ["personal"]);

/** Les motifs « source non lue » de gesamtEcht.js (GRUND) : ceux-là bloquent « bereit » ; « kein … erfasst » non. */
const NICHT_GELESEN = /nicht gelesen$/;
const PFLICHT = Object.freeze({ fahrzeug: "fahrzeug", bett: "betten", material: "material" });
/** ② AN : les domaines non lus d'une Schicht, à ajouter à ses domaines obligatoires. AUS : []. */
export function ungeleseneDomaenen(p, an = domaenenAlleAn) {
  if (!an() || !p) return [];
  return Object.keys(PFLICHT).filter((d) => p[d] && !p[d].geprueft && NICHT_GELESEN.test(String(p[d].grund || ""))).map((d) => PFLICHT[d]);
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (x) => (Array.isArray(x) ? x : []);
export const EIN_FAHRZEUG = "ein Fahrzeug";
export const EINE_UNTERKUNFT = "eine Unterkunft";
export const EIN_ARTIKEL = "ein Artikel";

/** ④ AN : le monde sans id en texte (Kennzeichen = id → « ein Fahrzeug » ; maison sans nom → « eine Unterkunft »). AUS : le même objet. */
export function weltOhneIds(welt, an = domaenenAlleAn) {
  if (!an() || !welt) return welt;
  const w = { ...welt };
  if (welt.fahrzeug && Array.isArray(welt.fahrzeug.fahrzeuge)) {
    w.fahrzeug = { ...welt.fahrzeug, fahrzeuge: welt.fahrzeug.fahrzeuge.map((f) => {
      const e = (f && f.eigenschaften) || {};
      return !f || (txt(e.kennzeichen) && txt(e.kennzeichen) !== txt(f.id)) ? f : { ...f, eigenschaften: { ...e, kennzeichen: EIN_FAHRZEUG } };
    }) };
  }
  if (welt.betten && Array.isArray(welt.betten.unterkuenfte)) {
    w.betten = { ...welt.betten, unterkuenfte: welt.betten.unterkuenfte.map((u) => (!u || txt(u.name) ? u : { ...u, name: EINE_UNTERKUNFT })) };
  }
  return w;
}
/** ④ AN : le nom d'un article inconnu. AUS : null (fehltName garde « Artikel <id> » d'hier). */
export const artikelErsatz = (an = domaenenAlleAn) => (an() ? EIN_ARTIKEL : null);

// --- ③ une ligne par domaine, V2 et V1 côte à côte ---------------------------------------------
const NAME = Object.freeze({ personal: "Personal", fahrzeug: "Fahrzeug", bett: "Unterkunft", material: "Material", buero: "Büro" });
const ZAEHL = (vs) => {
  const n = (z) => vs.filter((x) => x === z).length;
  return `${n("bereit")} bereit, ${n("zu_bestaetigen")} zu bestätigen, ${n("nicht_moeglich")} nicht möglich`;
};

/** La réponse V1 du module, sur ce que la lecture a déjà (aucune règle refaite ici). */
function v1Text(d, l, werkzeuge) {
  const w = l.welt || {};
  if (d === "personal") return l.v1 && l.v1.text ? l.v1.text : "V1 (Machbarkeit): nicht gelesen";
  if (d === "fahrzeug") {
    const fz = w.fahrzeug && Array.isArray(w.fahrzeug.fahrzeuge) ? w.fahrzeug.fahrzeuge : null;
    if (!fz) return "V1 (Fuhrpark): nicht gelesen";
    if (!werkzeuge || typeof werkzeuge.fahrzeugNutzungssperre !== "function") return "V1 (Fuhrpark, TÜV-Regel): nicht gelesen";
    const gesperrt = fz.filter((f) => f && f.eigenschaften && txt(f.eigenschaften.sperre)).length;
    return `V1 (Fuhrpark): ${gesperrt} von ${fz.length} Fahrzeugen gesperrt (TÜV)`;
  }
  if (d === "bett") {
    const hs = w.betten && Array.isArray(w.betten.unterkuenfte) ? w.betten.unterkuenfte : null;
    if (!hs) return "V1 (Unterkunft): nicht gelesen";
    const aktiv = hs.filter(hausAktiv).length;
    return `V1 (Unterkunft): ${aktiv} ${aktiv === 1 ? "aktives Haus" : "aktive Häuser"}`;
  }
  if (d === "material") {
    const art = w.material && Array.isArray(w.material.artikel) ? w.material.artikel : null;
    if (!art) return "V1 (Material): nicht gelesen";
    const leer = art.filter((a) => a && !(Number(a.imLager) > 0)).length;
    return `V1 (Material): ${leer} von ${art.length} Artikeln nicht im Lager`;
  }
  if (d === "buero") {
    if (!l.buero || !l.buero.gelesen) return "V1 (Vertretungsplan): nicht gelesen";
    const f = new Set(liste(l.buero.verdikte).map((v) => v.funktion)).size;
    return `V1 (Vertretungsplan): ${f} ${f === 1 ? "Funktion" : "Funktionen"} mit Plan`;
  }
  return "";
}

/**
 * ③ AN : les cinq domaines de la semaine montrée. `l` = le résultat de `lauf` (echt.js). → [{ domaene, name, gelesen, v2, v1 }]
 * AUS (ou `l` sans calcul) : null — rien n'est rendu.
 */
export function domaenenUebersicht(l, { an = domaenenAlleAn, werkzeuge = null } = {}) {
  if (!an() || !l || !l.pruef || !l.g || !l.woche) return null;
  const ids = [...l.woche];
  const je = new Map(liste(l.g.jeEngagement).map((x) => [x.engagementId, x]));
  const zeilen = [];
  // Personal : toujours jugé (le moteur du personnel), sur toutes les Schichten de la semaine
  const pz = ids.map((id) => { const x = je.get(id); return x && x.domaene && x.domaene.personal ? x.domaene.personal.zustand : null; }).filter(Boolean);
  zeilen.push({ domaene: "personal", name: NAME.personal, gelesen: l.gelesen !== false && ids.length > 0,
    v2: ids.length ? `V2: ${pz.length} von ${ids.length} Schichten geprüft · ${ZAEHL(pz)}` : "V2: keine Schicht gelesen" });
  for (const d of ["fahrzeug", "bett", "material"]) {
    const ja = ids.filter((id) => l.pruef[id] && l.pruef[id][d] && l.pruef[id][d].geprueft);
    const zs = ja.map((id) => { const x = je.get(id); return x && x.domaene && x.domaene[d] ? x.domaene[d].zustand : null; }).filter(Boolean);
    const gruende = new Map();
    for (const id of ids) { const p = l.pruef[id] && l.pruef[id][d]; if (p && !p.geprueft) gruende.set(p.grund, (gruende.get(p.grund) || 0) + 1); }
    const ungelesen = ids.length > 0 && ja.length === 0 && [...gruende.keys()].every((g) => NICHT_GELESEN.test(String(g || "")));
    const rest = [...gruende].map(([g, n]) => `${n} × ${g}`).join("; ");
    zeilen.push({ domaene: d, name: NAME[d], gelesen: !ungelesen,
      v2: !ids.length ? "V2: keine Schicht gelesen" : ungelesen ? `V2: nicht gelesen (${[...gruende.keys()].join("; ")})`
        : `V2: ${ja.length} von ${ids.length} Schichten geprüft · ${ZAEHL(zs)}${rest ? ` · ohne Prüfung: ${rest}` : ""}` });
  }
  const b = l.buero;
  zeilen.push({ domaene: "buero", name: NAME.buero, gelesen: !!(b && b.gelesen),
    v2: !b || !b.gelesen ? `V2: nicht gelesen (${(b && b.grund) || "Vertretungsplan nicht gelesen"})` : `V2: ${liste(b.verdikte).length} Funktionstage geprüft · ${ZAEHL(liste(b.verdikte).map((v) => v.zustand))}` });
  return zeilen.map((z) => Object.freeze({ ...z, v1: v1Text(z.domaene, l, werkzeuge) }));
}
