// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE — LA RECHERCHE D'UN MODULE.
//  Proprietaire, mot pour mot : « dans le module fuhrpark tu dois instaurer un
//  systeme de recherche », puis (élargissement du même jour) « dans les
//  modules où il y a beaucoup de données tu dois mettre un système de
//  recherche ».
//
//  LA RÈGLE, PURE, SANS REACT. Un module déclare ses SOURCES ; ce fichier
//  cherche, classe et groupe. Il ne lit ni n'écrit aucune donnée : `lesen()`
//  rend ce que le module a DÉJÀ (ses repositories, ses droits).
//
//  UNE SOURCE :
//    { id, titel,                         // la catégorie et son titre affiché
//      lesen: () => objets[],             // ce que le module a déjà lu
//      felder: (o) => texte[],            // où chercher
//      zeile: (o) => { titel, art, bezug },// ce qu'est la ligne, à quoi elle se rattache
//      schluessel: (o) => id,             // identifiant stable (clé React, aria)
//      oeffnen: (o) => void }             // ouvrir l'écran, positionné sur l'objet
//
//  LA NORMALISATION est celle de la liste des Mitarbeiter (`suchFalten`,
//  lib/maSuche.js : casse, accents, ß → ss), plus une forme COMPACTE sans
//  espaces ni tirets : « gg js214 », « GGJS-214 » et « js 214 » trouvent
//  « GG-JS 214 ». Chaque mot tapé doit se retrouver au début d'un mot d'un
//  champ, dans n'importe quel ordre ; à défaut, la frappe compacte doit se
//  retrouver dans la forme compacte d'un champ (Kennzeichen, numéros).
// ============================================================
import { suchFalten } from "../../lib/maSuche.js";
import { imEingabefeld } from "../../lib/navigation/tasten.js";

/** Minuscules, sans accents, ß → ss, ponctuation en espace. */
export const suchNorm = (v) => suchFalten(v).replace(/[.@+]+/g, " ").replace(/\s+/g, " ").trim();

/** La forme compacte : lettres et chiffres seuls (« GG-JS 214 » → « ggjs214 »). */
export const suchKompakt = (v) => suchNorm(v).replace(/[^a-z0-9]+/g, "");

const woerter = (v) => suchNorm(v).split(" ").filter(Boolean);

/** Plus de lignes par catégorie que cela se disent « + n weitere ». */
export const JE_GRUPPE = 5;
/** Une frappe plus courte ne cherche pas (une lettre trouverait tout). */
export const MIN_ZEICHEN = 2;

/**
 *  Le poids d'un objet pour une frappe : 0 = ne répond pas.
 *    4  la forme compacte d'un champ EST la frappe (le Kennzeichen exact)
 *    3  tous les mots au début de mots, le premier au début d'un champ
 *    2  tous les mots au début de mots
 *    1  la frappe compacte est DANS la forme compacte d'un champ
 */
export function suchGewicht(felder, anfrage) {
  const q = woerter(anfrage);
  const qk = suchKompakt(anfrage); const roh = suchRoh(anfrage); if (roh) return roh.length >= MIN_ZEICHEN && rohIn(felder, roh) ? 1 : 0;
  if (!q.length || qk.length < MIN_ZEICHEN) return 0;
  const liste = (Array.isArray(felder) ? felder : [felder]).filter((f) => (typeof f === "string" || typeof f === "number") && String(f).trim() !== "");
  if (!liste.length) return 0;
  const kompakt = liste.map(suchKompakt);
  if (kompakt.some((k) => k && k === qk)) return 4;
  const alle = liste.flatMap(woerter);
  if (q.every((w) => alle.some((a) => a.startsWith(w)))) {
    return liste.some((f) => suchNorm(f).startsWith(q[0])) ? 3 : 2;
  }
  if (kompakt.some((k) => k.includes(qk))) return 1;
  return 0;
}

/**
 *  Cherche dans les sources. Rend les catégories qui ont au moins un
 *  résultat, DANS L'ORDRE DÉCLARÉ (la grammaire du module, pas le hasard du
 *  poids) ; dans une catégorie, le plus lourd d'abord, puis l'ordre lu.
 *  @returns [{ id, titel, gesamt, treffer: [{ schluessel, titel, art, bezug, objekt, gewicht, quelle }] }]
 */
export function modulSuchen(quellen, anfrage, { jeGruppe = JE_GRUPPE } = {}) {
  if (!suchAktiv(anfrage)) return [];
  const gruppen = []; const stumm = [];   // FAUTE-A2-partiels-16 (13.11) : les sources qui n'ont pas pu lire
  for (const quelle of quellen || []) {
    if (!quelle || typeof quelle.lesen !== "function") continue;
    let objekte;
    try { objekte = quelle.lesen() || []; } catch { objekte = []; stumm.push({ id: quelle.id, titel: quelle.titel || quelle.id || "" }); }   // FAUTE-A2-partiels-16 : « ok:false ≠ rien » (§3.1) — la source muette est NOMMÉE
    const gefunden = [];
    objekte.forEach((o, i) => {
      if (o == null) return;
      let felder;
      try { felder = quelle.felder(o); } catch { felder = []; }
      const gewicht = suchGewicht(felder, anfrage);
      if (gewicht > 0) gefunden.push({ o, i, gewicht });
    });
    if (!gefunden.length) continue;
    gefunden.sort((a, b) => b.gewicht - a.gewicht || a.i - b.i);
    // audit 11.11 : `zeile` / `schluessel` qui cassent sur UN objet écartent cette ligne, pas l'écran (on est au rendu)
    const treffer = []; let kaputt = 0;
    for (const { o, gewicht } of gefunden) { if (treffer.length >= jeGruppe) break;
      try {
        const z = (quelle.zeile && quelle.zeile(o)) || {};
        treffer.push({
          schluessel: String(quelle.schluessel ? quelle.schluessel(o) : ""),
          titel: String(z.titel || ""), art: String(z.art || ""), bezug: String(z.bezug || ""),
          objekt: o, gewicht, quelle,
        });
      } catch { kaputt += 1; }
    }
    if (treffer.length) gruppen.push({ id: quelle.id, titel: quelle.titel, gesamt: gefunden.length - kaputt, treffer });
  }
  return Object.defineProperty(gruppen, "stumm", { value: stumm, enumerable: false });   // FAUTE-A2-partiels-16 : `gruppen.stumm`, hors des index (le contrat du tableau ne bouge pas)
}

/** Les résultats à plat, dans l'ordre affiché (pour ↑ ↓ et l'option active). */
export const trefferFlach = (gruppen) => (gruppen || []).flatMap((g) => g.treffer);

/**
 *  Le filtre local d'une liste d'écran : la MÊME grammaire que la recherche
 *  du module (mêmes mots, même forme compacte), mais une frappe vide ou
 *  d'un seul signe laisse tout passer.
 */
export function listePasst(felder, anfrage) {
  if (!suchKompakt(anfrage)) { const roh = suchRoh(anfrage); return !roh || rohIn(felder, roh); }
  if (suchKompakt(anfrage).length < MIN_ZEICHEN) {
    const k = suchKompakt(anfrage);
    return (Array.isArray(felder) ? felder : [felder]).some((f) => suchKompakt(f).includes(k));
  }
  return suchGewicht(felder, anfrage) > 0;
}

// AUDIT 11.11.2026 — une frappe qui ne se plie à RIEN (emoji, alphabet non latin, signe seul) n'est pas une frappe vide :
// elle se cherche telle quelle, sans casse. `suchRoh` rend « » quand la frappe se plie (la grammaire ci-dessus décide) ou est vide.
export const suchRoh = (a) => (suchKompakt(a) ? "" : String(a == null ? "" : a).trim().toLowerCase());
const rohIn = (felder, roh) => (Array.isArray(felder) ? felder : [felder]).some((f) => (typeof f === "string" || typeof f === "number") && String(f).toLowerCase().includes(roh));
/** La recherche du module cherche-t-elle pour cette frappe ? */
export const suchAktiv = (a) => suchKompakt(a).length >= MIN_ZEICHEN || suchRoh(a).length >= MIN_ZEICHEN;
/** Le filtre de liste est-il allumé pour cette frappe ? */
export const listeAktiv = (q) => !!(suchKompakt(q) || suchRoh(q));
/** Vrai pour la touche qui appelle la recherche du module. */
export function istSuchTaste(e) {
  if (!e) return false;
  const key = String(e.key || "");
  if ((e.ctrlKey || e.metaKey) && !e.altKey && key.toLowerCase() === "k") return true;
  return key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !imEingabefeld(e.target);
}
