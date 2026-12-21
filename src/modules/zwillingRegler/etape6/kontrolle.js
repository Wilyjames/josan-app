// ============================================================
//  Z1 · ÉTAPE 6 (13.12.2026) — CONTRÔLER LE DÉROULÉ, PRÉVOIR, DÉTECTER (clé zwilling:ablauf_kontrolle_1213).
//  · ablaufKontrolleLesen() : la porte serveur zwilling_ablauf_kontrolle (écarts de chaque Ablauf réel à son modèle, avec
//    « Warum? ») ; clé AUS : null, aucun appel.
//  · befundText / ursacheText : les phrases allemandes de l'écran (profil, jamais une personne).
//  Fichier pur hors la porte (le réseau est importé à l'appel).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { DROLE_LABEL } from "../../../lib/roles.js";

export const KONTROLLE_SCHALTER = "zwilling:ablauf_kontrolle_1213";
export function kontrolleAn() {
  try { return schalterAn(KONTROLLE_SCHALTER) === true; } catch { return false; }
}

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** → null (clé AUS) | { gelesen:true, tag, alles, befunde:[…] } | { fehler:true, code } */
export async function ablaufKontrolleLesen({ rpc = echtesRpc, an = kontrolleAn } = {}) {
  if (!an()) return null;
  let d;
  try { d = await rpc("zwilling_ablauf_kontrolle", {}); } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
  if (!d || d.gelesen !== true || !Array.isArray(d.befunde)) return { fehler: true, code: "" };
  return d;
}

export const ART = Object.freeze({
  verspaetet: { titel: "Schritt in Verzug", ton: "gefahr", rang: 0 },
  ohne_vertretung: { titel: "Träger abwesend, keine Vertretung", ton: "gefahr", rang: 1 },
  uebersprungen: { titel: "Schritt übersprungen", ton: "warn", rang: 2 },
});
const EXTRA = { buero: "Büro", mitarbeiter: "Mitarbeitende", sakra: "SAKRA" };
export const profilName = (p) => DROLE_LABEL[p] || EXTRA[p] || String(p || "");

const kurz = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  return m ? `${m[3]}.${m[2]}.` : "";
};
export { kurz as datumKurz };

/** Le porteur, dit par son profil. */
export function traegerText(t) {
  if (!t) return "ohne Träger";
  if (t.ich) return "du";
  return t.art === "profil" ? `Profil ${profilName(t.profil)}` : profilName(t.profil);
}

/** Une phrase par maillon de « Warum? » (du constat vers le premier événement). */
export function ursacheText(u) {
  if (!u) return "";
  switch (u.art) {
    case "frist": return `Frist überschritten (${kurz(u.am)})`;
    case "abwesend": return u.am ? `Träger abwesend seit ${kurz(u.am)}` : "Träger abwesend";   // C14 ② (sicherheit:krank_datum_1217) : le serveur ne rend plus la date ; AUS : la date est toujours là, le texte d'hier
    case "keine_vertretung": return "Keine anwesende Vertretung eingetragen";
    case "vertretung": return `Vertretung: ${profilName(u.profil)}`;
    case "vorgaenger_spaet": return `Vorheriger Schritt erst am ${kurz(u.am)} erledigt (Frist ${kurz(u.frist)})`;
    case "start": return u.am ? `Ablauf gestartet am ${kurz(u.am)}` : "Ablauf gestartet";
    default: return String(u.text || "");
  }
}

/** La ligne de tête d'un écart. */
export function befundZeile(b) {
  if (b.art === "verspaetet") return `${b.tage} ${b.tage === 1 ? "Tag" : "Tage"} über der Frist`;
  if (b.art === "ohne_vertretung") return "Niemand kann den Schritt heute übernehmen";
  return "Ein späterer Schritt läuft schon";
}

/** Tri : le plus grave d'abord, puis le plus en retard. */
export function sortieren(befunde) {
  return (Array.isArray(befunde) ? befunde : []).slice().sort((a, b) =>
    (ART[a.art]?.rang ?? 9) - (ART[b.art]?.rang ?? 9) || (b.tage || 0) - (a.tage || 0) || String(a.name).localeCompare(String(b.name), "de"));
}
