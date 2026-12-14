// ============================================================
//  AUTO-TERRAIN lot 2 (14.12.2026) — « Kann nicht (Absage) » et « Problem melden » à UN profil.
//  Sous les deux clés (zwilling:autopilot_1214 ET autopilot:terrain_1214 = « an »), l'Absage et le Problem du
//  Mitarbeiter ne sonnent plus tous les profils qui écrivent le plan, mais UN seul : l'Einsatzleiter s'il a le droit
//  d'écrire le plan, sinon le premier dans l'ordre Einsatzleiter › Geschäftsführung › Master. Le serveur
//  (20261214140100, lauf B) fait monter la Meldung d'un cran si elle reste ungelesen 2 Std.
//  Le Notfall n'est jamais réduit (tout le monde + Sakra). AUS = la liste d'hier, à l'identique.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const AUTOPILOT_TERRAIN = "autopilot:terrain_1214";
export const AUTOPILOT_MAITRE = "zwilling:autopilot_1214";
export const MELDUNG_REIHENFOLGE = Object.freeze(["einsatzleiter", "chefin", "master"]);
/** LA ligne de réglage des gestes du client (même forme que autopilot_terrain_1214_regel au serveur). Niveau : 1 Vorschlag
 *  (le geste ne se fait pas seul) · 2 Warnung · 3 automatisch. La console d'autonomie la remplacera, au même endroit. */
export const TERRAIN_REGELN = Object.freeze({
  "terrain:meldung_ein_profil": Object.freeze({ klasse: "plan", stufe: 3 }),
});

/** Les deux clés « an » (le serveur pose la même garde : autopilot_terrain_1214_an). */
export function autopilotTerrainAn(an = schalterAn) {
  try { return an(AUTOPILOT_MAITRE) === true && an(AUTOPILOT_TERRAIN) === true; } catch { return false; }
}

/** Les profils qu'une Meldung sonne : sous les clés, un seul pour absage/problem ; sinon `rollen` tel quel. */
export function meldungRollen(art, rollen, an = schalterAn, regel = TERRAIN_REGELN["terrain:meldung_ein_profil"]) {
  const liste = Array.isArray(rollen) ? rollen : [];
  if ((art !== "absage" && art !== "problem") || liste.length < 2 || !autopilotTerrainAn(an) || !(regel && regel.stufe >= 2)) return liste;
  const erster = MELDUNG_REIHENFOLGE.find((r) => liste.includes(r)) || liste[0];
  return [erster];
}

// ── la carte « Mitarbeiter-App » : ce qui s'est fait seul aujourd'hui, et ce qui attend vraiment (l'Einspruch en cours)
const zahl = (x) => (Number.isFinite(+x) && +x > 0 ? Math.round(+x) : 0);
export const TERRAIN_ARTEN = Object.freeze({
  anforderung_schliessen: "Anforderung wird nicht mehr verfolgt",
});

/** La vue de la carte ; null si la lecture est illisible (clés AUS : le serveur refuse, la carte ne rend rien). */
export function terrainKarteSicht(d, jetzt = Date.now()) {
  if (!d || typeof d !== "object" || !Array.isArray(d.wartet)) return null;
  const wartet = d.wartet.filter((w) => w && Number.isFinite(+w.id)).map((w) => {
    const ms = Date.parse(w.faellig_am) - jetzt;
    const std = Number.isFinite(ms) ? Math.max(1, Math.ceil(ms / 3600e3)) : null;
    return {
      id: +w.id,
      titel: TERRAIN_ARTEN[w.art] || "Automatischer Schritt",
      grund: String(w.grund || ""),
      frist: std ? `Wird in ${std} Std. automatisch ausgeführt` : "Wird automatisch ausgeführt",
    };
  });
  const gf = d.meldung_gf && typeof d.meldung_gf === "object" ? d.meldung_gf : null;
  return {
    titel: "Mitarbeiter-App",
    erledigt: `Heute automatisch erledigt: ${zahl(d.heute_automatisch)}`,
    wartet,
    leer: "Nichts wartet auf dich.",
    // l'interrupteur de la Geschäftsführung (éteint par défaut) : montré à elle seule
    schalter: gf && gf.darf === true
      ? { an: gf.an === true, text: `Ungelesene Meldungen nach ${zahl(gf.std) || 2} Std. an die Geschäftsführung` }
      : null,
  };
}

export async function terrainHeuteLesen(client = null) {
  if (!autopilotTerrainAn()) return null;
  try {
    const supabase = client || (await import("../../supabase.js")).supabase;
    const { data, error } = await supabase.rpc("autopilot_terrain_1214_heute", {});
    return error ? null : data;
  } catch { return null; }
}

/** Einspruch : le geste annoncé n'a pas lieu. Rend true si le serveur l'a arrêté. */
export async function terrainEinspruch(id, client = null) {
  const supabase = client || (await import("../../supabase.js")).supabase;
  const { data, error } = await supabase.rpc("autopilot_terrain_1214_einspruch", { p_id: id });
  if (error) throw error;
  return data === true;
}

/** L'interrupteur « Ungelesene Meldungen … an die Geschäftsführung » (la Geschäftsführung seule ; le serveur juge). */
export async function terrainMeldungGfSetzen(an, client = null) {
  const supabase = client || (await import("../../supabase.js")).supabase;
  const { data, error } = await supabase.rpc("autopilot_terrain_1214_meldung_gf_setzen", { p_an: an === true });
  if (error) throw error;
  return data === true;
}
