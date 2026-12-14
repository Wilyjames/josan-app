// ============================================================
//  AUTO-TERRAIN (14.12.2026) — le client du domaine terrain : la carte « Mitarbeiter-App » et l'interrupteur
//  « Eskalation an die GF » sur la page Selbstständigkeit d'AUTO (selbstSchalterRegistrieren, INTERFACE-1214.md).
//  Clés : zwilling:autopilot_1214 ET autopilot:terrain_1214 = « an » ; AUS = rien de neuf (aucune lecture, rien rendu).
//  Les destinataires des Meldungen (Absage, Problem) ne sont PAS choisis ici : ils suivent le droit schreiben.plan
//  (décision Q-141, maMeldung.js).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const AUTOPILOT_TERRAIN = "autopilot:terrain_1214";
export const AUTOPILOT_MAITRE = "zwilling:autopilot_1214";

/** Les deux clés « an » (le serveur pose la même garde : autopilot_terrain_1214_an). */
export function autopilotTerrainAn(an = schalterAn) {
  try { return an(AUTOPILOT_MAITRE) === true && an(AUTOPILOT_TERRAIN) === true; } catch { return false; }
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
  return {
    titel: "Mitarbeiter-App",
    erledigt: `Heute automatisch erledigt: ${zahl(d.heute_automatisch)}`,
    wartet,
    leer: "Nichts wartet auf dich.",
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

/** La valeur posée de l'interrupteur (false tant que rien n'est posé, ou clés AUS). */
export async function terrainMeldungGfLesen(client = null) {
  if (!autopilotTerrainAn()) return false;
  try {
    const supabase = client || (await import("../../supabase.js")).supabase;
    const { data, error } = await supabase.rpc("autopilot_terrain_1214_meldung_gf_lesen", {});
    return !error && data === true;
  } catch { return false; }
}

// ── l'accroche sur la page Selbstständigkeit d'AUTO (INTERFACE-1214.md) : UN interrupteur, éteint par défaut, posé par
//    la Geschäftsführung seule (le serveur juge : autopilot_terrain_1214_meldung_gf_setzen). Stockage, droit et trace
//    restent ici. Le module d'AUTO est cherché sans import fixe : absent (branche seule), rien n'est enregistré.
export const TERRAIN_SCHALTER = Object.freeze({
  id: "terrain:eskalation_gf",
  bereich: "terrain",
  titel: "Eskalation an die GF",
  satz: "Wenn niemand eine Absage oder Problem-Meldung liest, geht sie nach 2 Std. an die Geschäftsführung.",
});

export function terrainSchalterBeschreibung({ lesen = terrainMeldungGfLesen, setzen = terrainMeldungGfSetzen } = {}) {
  return {
    ...TERRAIN_SCHALTER,
    lesen: async () => lesen(),
    setzen: async (an) => {
      try { await setzen(an === true); return {}; }
      catch { return { fehler: "Nur die Geschäftsführung kann das einstellen." }; }
    },
  };
}

export async function terrainSchalterAnmelden(module = import.meta.glob("../zwillingRegler/selbst/selbst.js")) {
  const laden = Object.values(module || {})[0];
  if (typeof laden !== "function") return false;
  try {
    const m = await laden();
    if (!m || typeof m.selbstSchalterRegistrieren !== "function") return false;
    m.selbstSchalterRegistrieren(terrainSchalterBeschreibung());
    return true;
  } catch { return false; }
}
terrainSchalterAnmelden();
