// ============================================================
//  26.12.2026 (ZWILLING-SMART-4) — UN SAKRA ÉCRIT DANS SON CANAL, DEPUIS L'APP MITARBEITER.
//  Le serveur ferme state:sakrakanal à l'écriture pour tout compte Mitarbeiter : la saisie échouait, « gelesen » aussi. Deux portes étroites
//  (20261226010100) : ajouter UN message sous le nom du compte, marquer lu pour soi seul. Le bureau garde son chemin (kanalRepository).
//  Clé read_from["ln:sakra_schreibt_1226"] = "an" (docs/schalter/ln-sakra-schreibt-1226.md) ; absente : hier.
//  Porte absente du serveur, ou compte refusé : l'écran devient « Nur lesen », rien ne part.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { queryClient } from "../../data/queryClient.js";
import { kommWelt } from "../../lib/demo/kommWelt.js";
import { DEMO } from "../../lib/storage.js";
import { logEreignis as logEreignisEcht } from "../../lib/verlauf.js";

export const SAKRA_TUER_SCHALTER = "ln:sakra_schreibt_1226";
export const NUR_MITLESEN = "Nur lesen · Schreiben ist hier für dieses Konto noch nicht möglich";
const an = () => { try { return schalterAn(SAKRA_TUER_SCHALTER); } catch { return false; } };

/** La porte vaut pour un Sakra dans l'app (sans rôle de bureau), jamais dans un monde de démonstration. */
export const sakraTuerGilt = (mich, { da = an(), demo = DEMO || !!kommWelt() } = {}) => !!(da && !demo && mich && mich.istSakra && !mich.drole && mich.id);
/** Un message adressé ou rattaché n'est pas celui de cette porte : elle le dirait à tous. */
export const nurFuerAlle = (extra = {}) => !(extra.schichtRef || extra.baustelleRef || (Array.isArray(extra.an) ? extra.an.length : extra.an));
/** « Je ne peux pas écrire ici » (porte absente, ou refus du droit), par opposition à une panne passagère. */
export const tuerZu = (e) => !!e && (["PGRST202", "42883", "42501"].includes(String(e.code || "")) || e.status === 404);

/** Ce que le serveur a répondu à cette personne, pour la session : en revenant dans le canal, le champ ne réapparaît pas un instant avant le « Nur lesen ». Chaque ouverture redemande. */
let zuFuer = null;
export const zuGemerkt = (id) => !!id && zuFuer === id;
export const zuMerken = (id, zu) => { if (zu) zuFuer = id || null; else if (zuFuer === id) zuFuer = null; return !!zu; };

/** Une clé par message voulu : la même tant que le même texte et la même pièce attendent, une neuve après l'envoi. */
export function rufMerker(neu = () => crypto.randomUUID()) {
  let k = null, ruf = null;
  return { fuer: (text, datei = null) => { const x = [String(text || "").trim(), datei]; if (!k || k[0] !== x[0] || k[1] !== x[1]) { k = x; ruf = neu(); } return ruf; }, fertig: () => { k = null; ruf = null; } };
}

const rpc = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const { data, error, status } = await supabase.rpc(name, args);
  if (error) throw Object.assign(new Error(error.message || "Kanal nicht erreichbar"), { code: error.code, status });
  return data || {};
};

export async function sakraSchreiben({ text, dateien = [], ruf = null }, { ruft = rpc, qk = null, journal: logEreignis = logEreignisEcht } = {}) {
  const r = await ruft("sakra_kanal_schreiben", { p_ruf: ruf || crypto.randomUUID(), p_text: String(text || "").trim(), p_dateien: (dateien || []).map((d) => ({ id: d.id })) });
  if (r.msg && qk) queryClient.setQueryData(qk, (s) => (s && (s.messages || []).some((m) => m && m.id === r.msg.id) ? s : { ...(s || {}), messages: [...((s && s.messages) || []), r.msg] }));
  // la même ligne au Verlauf que l'envoi du bureau ; le message est déjà parti, un journal muet ne le dit pas « échoué »
  if (r.msg && !r.doppelt) await Promise.resolve(logEreignis({ domaene: "ln", aktion: "sakra_nachricht", akteur: r.msg.vonName || null, rolle: "sakra", details: { an: "alle", dateien: (r.msg.dateien || []).length, baustelle: null } })).catch(() => {});
  return r;
}
/** An wie viele geht eine Nachricht im Kanal, ohne mich (20261226010700) ? null : der Server sagt es (noch) nicht, dann steht keine Zahl da. */
export async function sakraZahl({ ruft = rpc, demo = DEMO || !!kommWelt() } = {}) { if (demo) return null; try { const r = await ruft("sakra_kanal_zahl", {}), n = Number(r.sakras) + Number(r.buero); return Number.isInteger(n) ? n : null; } catch { return null; } }
export const sakraGelesen = async ({ ruft = rpc } = {}) => Number((await ruft("sakra_kanal_gelesen", {})).gelesen) || 0;
