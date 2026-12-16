// ============================================================
//  V2 · DOSSIER · LECTEUR (T-A, 16.12.2026) · lesen/projekte.js — LECTURE SEULE : l'engagement (Schicht) → projet / Los.
//  Réutilise la règle existante einsatzProjektLos (src/modules/projekte/einsatzProjekt.js:29-54) : le Los d'abord, puis
//  l'appartenance d'aujourd'hui ; deux Lose ou deux projets qui répondent → « mehrdeutig », on ne devine pas (E3).
//  Ici « mehrdeutig » devient « nicht zugeordnet » avec ses candidats (concept 5.4, R11 : deux lots de même nom).
//  Entrée : les lignes de Schicht (forme schichtenLesen : { sid, weekTag, bi, tag, baustelle } + `pnr`/`anr` de la cellule)
//  et la liste des projets déjà chargée. projekte null → « nicht gelesen ».
// ============================================================
import { einsatzProjektLos } from "../../../projekte/einsatzProjekt.js";
import { beziehung } from "../beziehung.js";

export const QUELLE = "projekte";
const txt = (v) => (v == null ? "" : String(v)).trim();

/** einsaetze: [{ engagementId, pnr, anr, baustelle, segment }] (segment du kern). */
export function projekteLesen(einsaetze, projekte, { version = null, gelesenAm = null } = {}) {
  if (projekte == null) return { quelle: QUELLE, zustand: "nicht gelesen", beziehungen: [], nichtZugeordnet: [], ohneProjekt: [] };
  const beziehungen = [], nichtZugeordnet = [], ohneProjekt = [];
  for (const e of Array.isArray(einsaetze) ? einsaetze : []) {
    if (!e || !txt(e.engagementId) || !e.segment) continue;
    const r = einsatzProjektLos({ pnr: e.pnr, anr: e.anr, baustelle: e.baustelle }, projekte);
    if (r.art === "mehrdeutig") { nichtZugeordnet.push({ engagementId: txt(e.engagementId), kandidaten: r.kandidaten, fehlt: "eindeutige Projekt- oder Los-Nummer", zustaendig: "Projektmanager" }); continue; }
    if (r.art === "kein_projekt") { ohneProjekt.push(txt(e.engagementId)); continue; }
    const nach = r.art === "los" ? { art: "los", id: `${txt(r.projekt.id)}#${txt(r.los.id)}` } : { art: "projekt", id: txt(r.projekt.id) };
    beziehungen.push(beziehung({ von: { art: "engagement", id: txt(e.engagementId) }, nach, typ: "gehoert_zu", bindung: "pflicht",
      segment: e.segment, quelle: QUELLE, version, gelesenAm, pruefung: "geprueft" }));
  }
  return { quelle: QUELLE, zustand: "gelesen", beziehungen, nichtZugeordnet, ohneProjekt };
}
