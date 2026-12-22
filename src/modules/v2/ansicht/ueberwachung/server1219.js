// ============================================================
//  V2 · ÜBERWACHUNG · server1219.js (compte 3, K-R8, 19.12.2026) — la surveillance qui tourne AU SERVEUR même sans navigateur ouvert
//  (concept 13.3 « annoncer honnêtement la période non surveillée », recette R35). Deux clés, livrées AUS :
//   · concept:v2_ueberwachung_server_1219 — serveur (20261219691900 : job pg_cron v2-ueberwachung-waechter, lecture
//     zwilling_ueberwachung_luecken_lesen) ; lue au serveur seulement ;
//   · concept:v2_ueberwachung_server_ansicht_1219 — écran : la carte « Ohne Messung » et la ligne du job serveur.
//  La clé serveur est lue aussi par zwillingZustand/zustand.js (pouls : une mesure inchangée republiée au plus toutes les 30 min).
//  Trois états jamais confondus : « nicht mehr gemeldet » (un navigateur a mesuré et ne redit plus), « geschlossen » (fermé par une
//  personne), « ohne Messung » (aucun navigateur n'a publié : les Befunde restent offen, leur état est NON VÉRIFIÉ). PUR (sauf la porte
//  de lecture, qui reçoit `rpc` injecté).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_UEBERWACHUNG_SERVER = "concept:v2_ueberwachung_server_1219";
export const UEBERWACHUNG_SERVER_ANSICHT_SCHALTER = "concept:v2_ueberwachung_server_ansicht_1219";   // nom « …_SCHALTER » : lu par scripts/messung-schalter-manifest.mjs
export const V2_UEBERWACHUNG_SERVER_ANSICHT = UEBERWACHUNG_SERVER_ANSICHT_SCHALTER;
export const ueberwachungServerAnsichtAn = () => { try { return schalterAn(V2_UEBERWACHUNG_SERVER_ANSICHT) === true; } catch { return false; } };

/** Le job posé par 20261219691900 (cron.schedule) : ajouté au registre SEULEMENT sous la clé écran AN (AUS : registre d'hier). */
/** Les jobs posés depuis par d'autres lots (20261222125200, 20261222151000) : même règle, montrés sous la même clé écran. */
export const SERVER_JOBS_1222 = Object.freeze(["netz-wort-memo-fuellen-1222", "v2-lesejournal-purge"]);
export const SERVER_JOBS_1219 = Object.freeze(["v2-ueberwachung-waechter", ...SERVER_JOBS_1222]);
export const GRENZE_MINUTEN = 120;   // Standardwert, identique à la migration (v_grenze)

const QUELLE_TEXT = { kompass: "Kompass-Prüfungen", assistent: "Befunde der Assistenten" };
const quelleText = (q) => QUELLE_TEXT[q] || "Weitere Prüfungen";
const ganz = (n) => (Number.isInteger(n) && n >= 0 ? n : 0);

/** « 19.12.2026, 14:05 » (heure de Berlin) ; illisible → null. */
export function datumText(iso) {
  const t = Date.parse(iso || "");
  if (!Number.isFinite(t)) return null;
  const p = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return `${p.day}.${p.month}.${p.year}, ${p.hour}:${p.minute}`;
}

/** L'image des périodes non surveillées, par source (aucun nom de groupe technique à l'écran). Non lu → « nicht gelesen ». */
export function lueckenBild(roh) {
  const gelesen = !!(roh && Array.isArray(roh.luecken));
  if (!gelesen) return { gelesen, text: "nicht gelesen", offen: [], vorbei: 0, schreibt: false };
  const offen = new Map();
  let vorbei = 0;
  for (const l of roh.luecken) {
    if (!l || typeof l !== "object") continue;
    if (l.bis) { vorbei += 1; continue; }
    const t = Date.parse(l.seit || "");
    if (!Number.isFinite(t)) continue;
    const k = quelleText(l.quelle);
    const g = offen.get(k) || { quelle: k, gruppen: 0, seit: t, befunde: 0 };
    g.gruppen += 1; g.seit = Math.min(g.seit, t); g.befunde += ganz(l.offen);
    offen.set(k, g);
  }
  const liste = [...offen.values()].sort((a, b) => a.seit - b.seit || a.quelle.localeCompare(b.quelle, "de")).map((g) => ({
    quelle: g.quelle, gruppen: g.gruppen, seit: datumText(new Date(g.seit).toISOString()), befunde: g.befunde,
    text: `${g.quelle}: ${g.gruppen === 1 ? "1 Prüfgruppe" : `${g.gruppen} Prüfgruppen`} ohne Messung seit ${datumText(new Date(g.seit).toISOString())}`
      + ` · ${g.befunde === 1 ? "1 Befund" : `${g.befunde} Befunde`} offen, Stand ungeprüft`,
  }));
  return {
    gelesen, offen: liste, vorbei,
    text: liste.length ? `${liste.length === 1 ? "Eine Quelle" : `${liste.length} Quellen`} ohne Messung seit mehr als ${GRENZE_MINUTEN} Minuten.`
      : `Jede gemessene Prüfgruppe wurde in den letzten ${GRENZE_MINUTEN} Minuten gemeldet.`,
    vorbeiText: vorbei ? `${vorbei} frühere ${vorbei === 1 ? "Lücke" : "Lücken"} beendet (ein Browser hat wieder gemessen).` : null,
    unterschied: "„Ohne Messung“ heißt weder „nicht mehr gemeldet“ noch „geschlossen“: kein Browser hat gemeldet, die Befunde bleiben offen.",
    schreibt: false,
  };
}

const FEHLT = new Set(["42883", "PGRST202"]);
/** La porte de lecture (rpc injecté par l'écran). Refus / absence → { fehler, code, text }. */
export async function lueckenLesen(rpc) {
  if (typeof rpc !== "function") return { fehler: true, code: "", text: "nicht gelesen" };
  try { const d = await rpc("zwilling_ueberwachung_luecken_lesen", {}); return d && Array.isArray(d.luecken) ? d : { fehler: true, code: "", text: "nicht gelesen" }; }
  catch (e) {
    const code = String((e && e.code) || "");
    return { fehler: true, code, text: code === "55000" ? "Die Server-Überwachung ist am Server aus." : code === "42501" ? "Nur die Geschäftsführung sieht die Überwachung."
      : FEHLT.has(code) ? "Die Lesefunktion fehlt am Server (Migration nicht gesetzt): nicht gelesen." : "nicht gelesen" };
  }
}
