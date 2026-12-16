// ============================================================
//  V2 · DOSSIER · LECTEUR (T-A, 16.12.2026, vague 2) · lesen/projekte.js — LECTURE SEULE : l'engagement (Schicht) → projet / Los.
//  La règle reste celle de l'app : einsatzProjektLos (src/modules/projekte/einsatzProjekt.js:37-54) — le Los d'abord, puis
//  l'appartenance d'aujourd'hui ; deux Lose ou deux projets qui répondent → « mehrdeutig », on ne devine pas (E3).
//  Vague 2 (banc keine-lohn, REPRISE b4829f8781) : ce module NE L'IMPORTE PLUS (projekte/logic.js mène à la paie). L'appelant
//  (l'app) appelle einsatzProjektLos et remet ses résultats ; ce lecteur ne fait que les traduire en relations datées.
//  Ici « mehrdeutig » devient « nicht zugeordnet » avec ses candidats (concept 5.4, R11 : deux lots de même nom).
//  Entrée : zuordnungen = [{ engagementId, segment, ergebnis }] avec ergebnis = einsatzProjektLos(...) :
//    { art: "los", projekt, los } | { art: "ohne_los", projekt } | { art: "mehrdeutig", kandidaten } | { art: "kein_projekt" }.
//  zuordnungen null → « nicht gelesen ».
// ============================================================
import { beziehung } from "../beziehung.js";

export const QUELLE = "projekte";
const txt = (v) => (v == null ? "" : String(v)).trim();

export function projekteLesen(zuordnungen, { version = null, gelesenAm = null } = {}) {
  if (zuordnungen == null) return { quelle: QUELLE, zustand: "nicht gelesen", beziehungen: [], nichtZugeordnet: [], ohneProjekt: [] };
  const beziehungen = [], nichtZugeordnet = [], ohneProjekt = [];
  for (const e of Array.isArray(zuordnungen) ? zuordnungen : []) {
    if (!e || !txt(e.engagementId) || !e.segment) continue;
    const r = e.ergebnis || { art: "kein_projekt" };
    if (r.art === "mehrdeutig") { nichtZugeordnet.push({ engagementId: txt(e.engagementId), kandidaten: r.kandidaten || [], fehlt: "eindeutige Projekt- oder Los-Nummer", zustaendig: "Projektmanager" }); continue; }
    if ((r.art !== "los" && r.art !== "ohne_los") || !r.projekt || !txt(r.projekt.id)) { ohneProjekt.push(txt(e.engagementId)); continue; }
    if (r.art === "los" && (!r.los || !txt(r.los.id))) { ohneProjekt.push(txt(e.engagementId)); continue; }
    const nach = r.art === "los" ? { art: "los", id: `${txt(r.projekt.id)}#${txt(r.los.id)}` } : { art: "projekt", id: txt(r.projekt.id) };
    beziehungen.push(beziehung({ von: { art: "engagement", id: txt(e.engagementId) }, nach, typ: "gehoert_zu", bindung: "pflicht",
      segment: e.segment, quelle: QUELLE, version, gelesenAm, pruefung: "geprueft" }));
  }
  return { quelle: QUELLE, zustand: "gelesen", beziehungen, nichtZugeordnet, ohneProjekt };
}
