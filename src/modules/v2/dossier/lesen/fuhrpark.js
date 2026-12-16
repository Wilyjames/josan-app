// ============================================================
//  V2 · DOSSIER · LECTEUR (T-A, 16.12.2026) · lesen/fuhrpark.js — LECTURE SEULE des affectations véhicule ↔ personne.
//  Forme native (src/modules/fuhrpark/logic.js:324-345, :388-400) : zuordnungen [{ id, fahrzeugId, mitarbeiterId, von, bis }],
//  bornes en JOURS INCLUS (von ≤ jour ≤ bis), bis null = période ouverte. Le module natif répond « qui conduit tel jour ? » ;
//  le jumeau a besoin d'un INTERVALLE daté : on convertit la même règle en [von 00:00, bis+1 00:00) Berlin — sans importer
//  fuhrpark/logic.js (qui tire le droit d'accès, donc le réseau) : la conversion est une lecture, pas un second calcul.
//  Rend des relations personne → fahrzeug « faehrt », vérifiées (le registre du Fuhrpark fait foi).
//  Une panne / indisponibilité du véhicule n'est PAS dans ces lignes : elle arrive comme signal (segmente.js), lot R-C.
// ============================================================
import { berlinMinuten, plusTage, istIsoTag } from "../../kern/zeit.js";
import { beziehung } from "../beziehung.js";
import { fahrzeugIdentitaet } from "../identitaet.js";

export const QUELLE = "fuhrpark";
const txt = (v) => (v == null ? "" : String(v)).trim();

export function fuhrparkLesen(zuordnungen, { version = null, gelesenAm = null } = {}) {
  if (zuordnungen == null) return { quelle: QUELLE, zustand: "nicht gelesen", beziehungen: [], fehlendeDaten: [], nichtZugeordnet: [] };
  const beziehungen = [], fehlendeDaten = [], nichtZugeordnet = [];
  for (const z of Array.isArray(zuordnungen) ? zuordnungen : []) {
    if (!z) continue;
    const fz = fahrzeugIdentitaet(z.fahrzeugId);
    const von = txt(z.von).slice(0, 10), bis = txt(z.bis).slice(0, 10);
    if (!fz) { fehlendeDaten.push(`Fahrzeug-Kennung der Zuordnung ${txt(z.id) || "ohne Kennung"}`); continue; }
    if (!txt(z.mitarbeiterId)) { nichtZugeordnet.push({ zuordnung: txt(z.id), fahrzeug: fz.id, fehlt: "Personalnummer", zustaendig: "Fuhrpark" }); continue; }
    if (!istIsoTag(von) || (bis && !istIsoTag(bis)) || (bis && bis < von)) { fehlendeDaten.push(`Zeitraum der Zuordnung ${txt(z.id) || fz.id}`); continue; }
    beziehungen.push(beziehung({
      von: { art: "person", id: txt(z.mitarbeiterId) }, nach: { art: "fahrzeug", id: fz.id }, typ: "faehrt", bindung: "pflicht",
      segment: { von: berlinMinuten(von, "00:00"), bis: bis ? berlinMinuten(plusTage(bis, 1), "00:00") : null },
      quelle: QUELLE, version, gelesenAm, pruefung: "geprueft", merkmale: { zuordnung: txt(z.id) },
    }));
  }
  return { quelle: QUELLE, zustand: "gelesen", beziehungen, fehlendeDaten, nichtZugeordnet };
}
