// ============================================================
//  Z1 HOTFIX 2 (13.12.2026) — LES TRÄGER D'UN PROFIL (clé fix:nur_hauptprofil_1213, AUS par défaut).
//  Le serveur (20261213121300) résout qui porte un profil : les comptes choisis par la propriétaire, sinon le profil
//  principal, sinon le secondaire hors direction, sinon « ohne Hauptträger ». Ici : lire et choisir. Clé AUS : rien n'est lu.
//  Le texte montré vient de laden.REFUS (allemand) ; jamais le message brut du serveur.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const NUR_HAUPTPROFIL_SCHALTER = "fix:nur_hauptprofil_1213";
export function nurHauptprofilAn() {
  try { return schalterAn(NUR_HAUPTPROFIL_SCHALTER) === true; } catch { return false; }
}

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
async function tor(name, args, rpc = echtesRpc) {
  try { return await rpc(name, args); } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

/** { profile: [{profil, quelle, konten, ohne_haupttraeger, gewaehlt, haupt, neben}], konten: [{id, name, drole}], darf_regeln } */
export async function traegerLesen({ rpc } = {}) {
  const r = await tor("zwilling_traeger_lesen", {}, rpc);
  return !r || r.fehler || !Array.isArray(r.profile) || !Array.isArray(r.konten) ? { fehler: true, code: (r && r.code) || "" } : r;
}

/** Choisir les Träger d'un profil (liste vide : la règle du profil principal reprend) ; écrit aussi au Verlauf de l'app. */
export async function traegerSetzen({ profil, konten }, { rpc } = {}) {
  const r = await tor("zwilling_profil_traeger_setzen", { p_profil: profil, p_konten: Array.isArray(konten) ? konten : [] }, rpc);
  if (!r || r.fehler) return { fehler: true, code: (r && r.code) || "" };
  try {
    const { logEreignis, verlaufAkteur } = await import("../../lib/verlauf.js");
    const a = (() => { try { return verlaufAkteur(); } catch { return null; } })();
    await logEreignis({ domaene: "system", aktion: "zwilling_profil_traeger", akteur: (a && a.name) || "", rolle: (a && a.drole) || "",
      ref: profil, vorher: { konten: r.vorher }, nachher: { konten: r.konten }, grund: null });
  } catch { /* le journal du serveur (zwilling_profil_traeger_verlauf) garde la trace */ }
  return r;
}

export const QUELLE = Object.freeze({
  inhaberin: "Von der Inhaberin gewählt",
  haupt: "Hauptprofil",
  neben: "Über Zweitprofil",
  ohne: "Ohne Hauptträger",
});

/** L'ordre d'affichage : d'abord les profils sans Träger (à régler), puis l'ordre du bureau. */
export function traegerOrdnung(profile) {
  const l = Array.isArray(profile) ? profile : [];
  return [...l.filter((p) => p && p.quelle === "ohne"), ...l.filter((p) => p && p.quelle !== "ohne")];
}
