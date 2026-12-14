// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — LES GESTES AUTOMATIQUES DU DOMAINE RESSOURCES, EN LOGIQUE PURE.
//  Chaque planificateur reçoit l'état déjà lu (aucune lecture, aucune écriture ici) et rend la liste des gestes :
//    { schluessel, modul, katalog, inventar, stunden, profil, grund, bezug, geste }
//  schluessel est déterministe (même état → même clé) et
//  sert de clé d'appel à la porte (clientRequestId) : la porte rend la même écriture au rejeu.
//  grund est le texte allemand écrit au Verlauf avec la marque « automatisch ».
//  Clé AUS : rien (liste vide), sans calcul.
// ============================================================
import { INVENTAR, automatisierbar } from "./inventar.js";

const SCHLUESSEL_ZEICHEN = /[^A-Za-z0-9_:#./-]/g;
export const sicher = (s) => String(s ?? "").replace(SCHLUESSEL_ZEICHEN, "_").slice(0, 200);

// ① (fait de la file → tâche) RETIRÉ le 14.12 (décision DOK) : le Netz porte déjà ces faits (signaux S50/S54/S57/S84,
//    src/lib/zwilling/drahtVorschlaege.js) — une seule main. Voir travail/AUTO-RES/DOUBLONS-1214.md (bus).

const INV = Object.fromEntries(INVENTAR.map((e) => [e.id, e]));

function geste(inventarId, rest) {
  const e = INV[inventarId];
  if (!automatisierbar(e)) return null;   // garde : jamais la paie, jamais un élément « mensch » ni « netz »
  return { modul: e.modul, katalog: e.katalog, inventar: e.id, stunden: e.stunden || 0, profil: e.profil, ...rest };
}

// ② (PSA unter Mindest → Bestellentwurf) RETIRÉ du navigateur le 14.12 (décision DOK) : porté par le Netz — fait D2
//    psa:unter_mindest (20261214170100) et lien S112 → materialbestellung (src/lib/zwilling/drahtResPsa1214.js).

/** ③ Fahrgemeinschaft: Analyse für morgen fällig (statt „Analyse aktualisieren“ je Baustelle).
 *  einsaetze: [{ baustelle, tag, maIds: [] }] ; letzteAnalyse: { "<baustelle>|<tag>": iso } ; ab 2 MA. */
export function fgAnalysenFaellig(einsaetze, letzteAnalyse, { an = true, tag } = {}) {
  if (!an || !tag) return [];
  const gesehen = new Set();
  const aus = [];
  for (const e of einsaetze || []) {
    if (!e || e.tag !== tag || !e.baustelle) continue;
    const k = `${e.baustelle}|${e.tag}`;
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    if ((e.maIds || []).length < 2) continue;
    if (letzteAnalyse && letzteAnalyse[k]) continue;
    const g = geste("res-fg-analyse", {
      schluessel: `res:fg:analyse:${sicher(e.baustelle)}:${sicher(e.tag)}`,
      grund: `Automatisch: Fahrgemeinschaften für ${e.tag} berechnet (${e.maIds.length} MA auf der Baustelle) — nur Vorschläge, nichts bestätigt`,
      bezug: k.slice(0, 200),
      geste: { art: "fg_analyse", baustelle: e.baustelle, tag: e.tag },
    });
    if (g) aus.push(g);
  }
  return aus;
}

/** Tous les gestes du passage, triés par clé (déterministe). */
export function ressourcenPlanen(lage, { an = true, heute, morgen } = {}) {
  if (!an) return [];
  const l = lage || {};
  return [
    ...fgAnalysenFaellig(l.einsaetze, l.fgLetzteAnalyse, { tag: morgen }),
  ].sort((a, b) => (a.schluessel < b.schluessel ? -1 : a.schluessel > b.schluessel ? 1 : 0));
}
