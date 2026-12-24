// ============================================================
//  V2-TERRAIN · AUDIT §10.5 + §12 (18.12.2026, docs/plan-1217/audit/AUDIT-10-5-12.md) — les écarts simples, sous UNE clé :
//  concept:v2_audit_terrain_1218, livrée AUS. AUS : dossiersBilden et v2Signale rendent EXACTEMENT ce qu'ils rendaient
//  (aucun champ ajouté, aucun événement ajouté). PUR (lecture de la carte des clés seulement).
//   · A1 (12.1 l. 882) : chaque dossier porte le CRITÈRE DE FIN de ses événements (`abschluss`, textes du catalogue) ;
//   · A2 (12.2 l. 908) : la VERSION de chaque objet atteint (`stand`, si l'appelant la connaît) et les ACTIONS DÉJÀ
//     RÉALISÉES (`getan`, si l'appelant les connaît) ; inconnues → « nicht gelesen », jamais 0 ni [] inventé ;
//   · A3 (12.1 + 12.2 l. 906) : les faits « ereignis » du serveur (zwilling_fakten) deviennent des événements V2
//     (`ereignisseAusFakten`) — même id que la porte du serveur : un fait reçu par deux canaux compte une fois.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_AUDIT_TERRAIN = "concept:v2_audit_terrain_1218";
export const auditTerrainAn = () => { try { return schalterAn(V2_AUDIT_TERRAIN) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();
const GESUNDHEIT = new Set(["krankmeldung", "arbeitsunfall", "ausfall"]);

/**
 * A3 — les faits du serveur (quelle « ereignis ») → événements bruts pour ereignisNormalisieren.
 * Rien d'autre n'est repris : ni titre, ni melder, ni inhaber (le catalogue dit qui réagit). Un fait fermé n'est pas un
 * événement ouvert ; un fait de santé n'entre jamais par cette voie (il a la sienne, sans motif).
 * @param fakten  lignes de zwilling_fakten { id, quelle, herkunft, objekt_art, objekt_ref, frist, offen }
 * @param fristMin (iso) → minutes, fourni par l'appelant (aucune horloge ici) ; absent → frist null
 */
export function ereignisseAusFakten(fakten, { fristMin = null } = {}) {
  if (!Array.isArray(fakten)) return [];
  const out = [];
  for (const f of fakten) {
    if (!f || f.quelle !== "ereignis" || f.offen === false) continue;
    const art = txt(f.herkunft), objektArt = txt(f.objekt_art), objektRef = txt(f.objekt_ref);
    if (!art || !objektArt || !objektRef || GESUNDHEIT.has(art)) continue;
    const id = `ereignis:${art}:${objektArt}:${objektRef}`.toLowerCase();
    if (txt(f.id) && txt(f.id) !== id) continue;   // une autre forme d'id : pas un fait de la porte, laissé
    let frist = null;
    if (typeof fristMin === "function" && txt(f.frist)) { try { const m = fristMin(txt(f.frist)); frist = Number.isInteger(m) ? m : null; } catch { frist = null; } }
    out.push({ id, art, objektArt, objektRef, frist, kanal: "server" });
  }
  return out;
}

/** A1 + A2 — les champs ajoutés à un dossier (clé AN seulement, appelé par dossiersBilden). */
export function dossierZusatz(d, evs, { defVon, versionVon = null, getan = null } = {}) {
  const abschluss = [...new Set(evs.map((e) => (defVon(e.def) || {}).abschluss).filter(Boolean))];
  const objekte = [`${d.quelle}`, ...d.engagements.map((id) => `engagement:${id}`)];
  const stand = objekte.map((o) => {
    const v = versionVon && Object.prototype.hasOwnProperty.call(versionVon, o) ? versionVon[o] : undefined;
    return { objekt: o, version: Number.isInteger(v) ? v : null, gelesen: Number.isInteger(v) };
  });
  // JUMEAU-2 24.12 : les marques LUES sans aucune marque pour ce dossier = lu et vide (« noch nichts »), plus « nicht gelesen ».
  //  `getan` null : la lecture est tombée (« nicht gelesen ») ; `getan.laedt` : pas encore lue (rien n'est dit, elle arrive).
  if (getan && getan.laedt === true) return { abschluss, stand, getan: null };
  const g = getan && typeof getan === "object" ? (Array.isArray(getan[d.id]) ? getan[d.id].map(txt).filter(Boolean) : []) : null;
  return { abschluss, stand, getan: g === null ? { gelesen: false, aktionen: [] } : { gelesen: true, aktionen: g } };
}
