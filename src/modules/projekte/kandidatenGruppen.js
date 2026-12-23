// ============================================================
//  P1-PROJEKTE (23.12.2026) — LES CANDIDATS NACHTRAG, RANGÉS.
//
//  Mesuré dans l'app montée (monde inventé, clés de la prod) : un projet de 24 semaines montrait 453 candidats, UNE carte par
//  homme et par Schicht (« Einsatz außerhalb des Zeitraums »), soit une page de 90 000 px au bureau et 125 000 px au téléphone.
//  Les Nachträge erfasst, dessous, étaient hors d'atteinte. Exigence du module (Wortlaut 05.08.2026) : « jamais énorme ».
//
//  Ici : les candidats nés d'une Schicht (Zeitraum, Ausfall) se rassemblent par type et Baustelle dès qu'ils sont plus de
//  GRUPPE_AB. Rien n'est retiré, fusionné ni recalculé : chaque candidat garde sa ref, son montant et son geste. PUR.
// ============================================================
/** Jusqu'à ce nombre, les candidats d'une même Baustelle restent des cartes ouvertes, comme avant. */
export const GRUPPE_AB = 3;
/** Combien de candidats une page d'une liste ouverte montre d'abord. */
export const SEITE = 20;

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** « 2026-07-13 · Musterstadt · Nom — … » → « 13.07.2026 · Musterstadt · Nom — … ». Affichage seulement : le Betreff
 *  enregistré ne change pas (les refs d'avant le 07.11.2026 se reconnaissent à lui, logic.js#nachtragKandidaten). */
export const betreffAnzeige = (betreff) => String(betreff ?? "").replace(/^(\d{4})-(\d{2})-(\d{2})(?= · )/, "$3.$2.$1");

/** Jour ISO et Baustelle d'un candidat né d'une Schicht (forme posée par logic.js : « jour · Baustelle · Nom — motif »). */
export function schichtTeile(k) {
  if (!k || (k.typ !== "zeitraum" && k.typ !== "ausfall")) return null;
  const t = String(k.betreff || "").split(" — ")[0].split(" · ");
  if (t.length < 3) return null;
  return { tag: /^\d{4}-\d{2}-\d{2}$/.test(t[0]) ? t[0] : null, baustelle: t.slice(1, -1).join(" · ") };
}

/**
 * La liste à montrer, dans l'ordre reçu : { art: "einzeln", k } ou
 * { art: "gruppe", schluessel, typ, typLabel, baustelle, von, bis, anzahl, stunden, betrag, liste }.
 */
export function kandidatenGruppen(kandidaten, ab = GRUPPE_AB) {
  const liste = Array.isArray(kandidaten) ? kandidaten : [];
  const je = new Map();
  for (const k of liste) {
    const t = schichtTeile(k); if (!t) continue;
    const s = `${k.typ}|${t.baustelle}`;
    if (!je.has(s)) je.set(s, { art: "gruppe", schluessel: s, typ: k.typ, typLabel: k.typLabel, baustelle: t.baustelle, von: null, bis: null, anzahl: 0, stunden: 0, betrag: 0, liste: [] });
    const g = je.get(s);
    g.anzahl += 1; g.stunden = R2(g.stunden + k.menge); g.betrag = R2(g.betrag + k.betrag); g.liste.push(k);
    if (t.tag && (!g.von || t.tag < g.von)) g.von = t.tag;
    if (t.tag && (!g.bis || t.tag > g.bis)) g.bis = t.tag;
  }
  const aus = [], gesetzt = new Set();
  for (const k of liste) {
    const t = schichtTeile(k), s = t && `${k.typ}|${t.baustelle}`, g = s && je.get(s);
    if (!g || g.anzahl <= ab) { aus.push({ art: "einzeln", k }); continue; }
    if (gesetzt.has(s)) continue;
    gesetzt.add(s); aus.push(g);
  }
  return aus;
}
