// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑦ — les NOMS COMPLETS dans Team (Wilfrid : « c'est les noms et prénoms qui doivent être
//  dans les chats, pas les coupures d'e-mail »). Le serveur (team_namen_lesen) rend, pour « Alle Mitarbeiter » et pour
//  un groupe Team, le nom de chaque auteur et de chaque membre : la fiche Stammdaten d'un Mitarbeiter, sinon le nom du
//  compte, sinon (comme avant) le nom tiré de l'e-mail. Tant que la migration n'est pas posée, ou en démo : null —
//  l'écran garde les noms d'avant, rien ne casse.
// ============================================================
import { DEMO } from "../../../lib/storage.js";

const LEER = Object.freeze({ nachrichten: Object.freeze({}), mitglieder: Object.freeze({}) });
const rpc = async (name, args) => {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Namen nicht erreichbar"); e.code = error.code; throw e; }
  return data;
};

/** Range la réponse du serveur : deux dictionnaires de chaînes non vides, rien d'autre. */
export function namenAus(r) {
  const nur = (o) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {})
    .filter(([k, v]) => k && typeof v === "string" && v.trim() && !v.includes("@")).map(([k, v]) => [k, v.trim()]));
  if (!r || typeof r !== "object") return LEER;
  return { nachrichten: nur(r.nachrichten), mitglieder: nur(r.mitglieder) };
}

/** Le nom à afficher : le nom complet s'il est connu, sinon celui d'avant. */
export const nameFuer = (namen, id, vorher) => (namen && namen[id]) || vorher;

export const teamNamen = {
  /** quelle : "alle" | "gruppe" (avec gruppe) → { nachrichten, mitglieder } ou null (démo, pas de migration, refus). */
  async lesen(quelle, gruppe = null) {
    if (DEMO) return null;
    try { return namenAus(await rpc("team_namen_lesen", { p_quelle: quelle, p_gruppe: gruppe })); }
    catch (e) { console.warn("[komm] Namen", e && e.code); return null; }
  },
};

/** Nachrichteninfo d'un groupe (112100) : le serveur y rend l'ANCIEN nom affiché (team_anzeige_name). Les membres du groupe
 *  portent ce même ancien nom avec leur id : ancien nom → id → nom complet. Un ancien nom porté par deux membres reste tel quel. */
export function volleNamenFuerInfo(liste, mitglieder, volle) {
  const zahl = new Map(), zuId = new Map();
  for (const m of mitglieder || []) { if (!m || !m.name) continue; zahl.set(m.name, (zahl.get(m.name) || 0) + 1); zuId.set(m.name, String(m.id)); }
  return (liste || []).map((x) => {
    const id = zahl.get(x && x.name) === 1 ? zuId.get(x.name) : null;
    return id && volle && volle[id] ? { ...x, name: volle[id] } : x;
  });
}
