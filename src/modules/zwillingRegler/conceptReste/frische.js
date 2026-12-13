// ============================================================
//  Z1 · C16 (13.12.2026) — LA FRAÎCHEUR DANS « MEIN REGELKREIS » (concept ch. 4 : « Chaque Ist montre sa fraîcheur et sa
//  source. Un Ist trop vieux est affiché comme tel, jamais comme une valeur sûre » ; ch. 15 « Chaque chiffre porte sa
//  fraîcheur » ; clé zwilling:concept_reste_1213).
//
//  Le Kompass d'un profil est relu par l'accueil ; ce qui vieillit, ce sont ses SOURCES. Pour chaque objectif :
//   · la source (le module dont la règle lit les faits),
//   · l'heure de la mesure (la lecture de la file, ou la lecture du serveur quand elle est plus ancienne),
//   · l'état : « frisch » (≤ seuil), « veraltet » (au-delà : l'Ist n'est plus une valeur sûre), « stumm » (la source n'a
//     pas répondu), « unbekannt » (aucune heure connue) ; un objectif sans règle n'a pas de fraîcheur.
//  Pur : ni React, ni réseau.
// ============================================================
import { PROFIL_REGELKREISE } from "../etape4/profilRegelkreis.js";
import { REGEL_AUSLOESER } from "../etape5/regelAusloeser.js";
import { regelVon } from "../../../lib/entscheidungen.js";

const SICHT_NAME = Object.freeze({ plan: "Einsatzsteuerung", unbest: "Bestätigung", ln: "Leistungsnachweise", fuel: "Kraftstoff",
  dokumente: "Dokumente", todosall: "Aufgaben", abwesenheiten: "Abwesenheiten", material: "Material", unterkunft: "Unterkunft",
  lohnmonat: "Lohn (Monatsstand)", fahrgemeinschaft: "Fahrgemeinschaft", berichte: "Tagesberichte", durchfuehrung: "Durchführung",
  fzwartung: "Fuhrpark · Wartung", fzfuehrerschein: "Fuhrpark · Führerscheine", matverfolgung: "Material · Verfolgung",
  abweichungen: "Audit · Abweichungen", datencenter: "Datencenter" });
export const REGELKREIS_FRISCH_MIN = 30;   // la file se relit toutes les minutes ; au-delà de 30 min, l'Ist n'est plus sûr
const ms = (x) => { const t = x instanceof Date ? x.getTime() : Date.parse(String(x || "")); return Number.isFinite(t) ? t : null; };

/** Le module source d'une règle (catalogue, sinon la vue cible de la règle). */
export function quelleVon(regel) {
  const r = regelVon(regel);
  if (r && r.ziel && SICHT_NAME[r.ziel]) return SICHT_NAME[r.ziel];
  const a = REGEL_AUSLOESER[regel];
  const b = a && a.bildschirm ? String(a.bildschirm) : "";
  const pfeil = b.includes("→") ? b.split("→").pop().split("·")[0].trim() : "";
  return pfeil && !/\.js\b|_/.test(pfeil) ? pfeil : "Entscheidungen";
}

/**
 * @param profil   le code du profil
 * @param kompass  { gelesen, aufgaben, stumm }
 * @param staende  { file: instant de lecture de la file, server: instant de lecture du serveur (ou null) }
 * @returns { stufe, minuten, ziele: { [zielId]: { stufe, minuten, quellen: [modul] } } } | null
 */
export function regelkreisFrische(profil, kompass, { file = null, server = null, jetzt = new Date(), grenzeMin = REGELKREIS_FRISCH_MIN } = {}) {
  const def = PROFIL_REGELKREISE[String(profil || "")];
  if (!def) return null;
  const j = ms(jetzt);
  const zeiten = [ms(file), ms(server)].filter((x) => x != null);
  const stand = zeiten.length ? Math.min(...zeiten) : null;   // la fraîcheur d'une mesure est celle de sa part la plus vieille
  const minuten = stand != null && j != null ? Math.max(0, Math.round((j - stand) / 60000)) : null;
  const gelesen = !!(kompass && kompass.gelesen === true);
  const stumm = new Set(gelesen && Array.isArray(kompass.stumm) ? kompass.stumm.map((s) => s && s.regel).filter(Boolean) : []);
  const basis = !gelesen ? "stumm" : minuten == null ? "unbekannt" : minuten > grenzeMin ? "veraltet" : "frisch";
  const ziele = {};
  for (const z of def.ziele) {
    if (!z.regeln.length) { ziele[z.id] = { stufe: "keine", minuten: null, quellen: [] }; continue; }
    const quellen = [...new Set(z.regeln.map(quelleVon).filter(Boolean))];
    const s = z.regeln.some((r) => stumm.has(r)) ? "stumm" : basis;
    ziele[z.id] = { stufe: s, minuten: s === "stumm" ? null : minuten, quellen };
  }
  return { stufe: basis, minuten, ziele };
}

export function frischeWort(stufe, minuten) {
  if (stufe === "stumm") return "Quelle antwortet nicht";
  if (stufe === "unbekannt" || minuten == null) return "Stand unbekannt";
  const t = minuten < 2 ? "gerade eben" : minuten < 60 ? `vor ${minuten} Min.` : minuten < 2880 ? `vor ${Math.round(minuten / 60)} Std.` : `vor ${Math.round(minuten / 1440)} Tagen`;
  return stufe === "veraltet" ? `veraltet · ${t}` : t;
}
