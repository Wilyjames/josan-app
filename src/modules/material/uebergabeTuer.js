// ============================================================
//  P004-02 (MAJEUR) · M2.ouv-p001-025 · 11.11.2026 — LA RÉPONSE À UNE
//  ÜBERGABE PAR LA PORTE ÉTROITE (migration 20261111428700,
//  public.material_uebergabe_beantworten).
//
//  Constat : deux onglets sur la même Übergabe ; l'onglet périmé refusait,
//  disait « Ablehnung dokumentiert », et rien n'était écrit (409 réglé par la
//  file APRÈS que le geste avait rendu « ok »). La porte juge « encore ouverte »
//  sous le verrou du serveur et refuse (22023 « Übergabe bereits beantwortet »).
//
//  Interrupteur `read_from["material:uebergabe_tuer"] = "an"`, STANDARD AUS
//  (fiche docs/schalter/material-uebergabe-tuer.md) : AUS, `uebergabeTuerAn()`
//  rend false et repository.js écrit comme aujourd'hui, byte-gleich. EIN : la
//  réponse part par la porte ; porte absente (42883 / PGRST202 / 404) ou pas de
//  réseau → le chemin d'aujourd'hui ; un refus du serveur JETTE (rien n'est dit
//  « dokumentiert »), celui d'une remise déjà répondue avec un texte allemand.
// ============================================================

export const UEBERGABE_TUER = "material_uebergabe_beantworten";
export const UEBERGABE_SCHALTER = "material:uebergabe_tuer";
export const BEREITS_BEANTWORTET_TEXT = "Diese Übergabe wurde inzwischen beantwortet — bitte die Ansicht neu laden.";

const OHNE_RPC = (error, status) => !!error && (error.code === "PGRST202" || error.code === "42883" || status === 404 || error.status === 404);
const NETZ = (error, status) => !!error && !error.code && !(Number(status) >= 400) && !(Number(error.status) >= 400);

/** Le seul lecteur de l'interrupteur (standard AUS). `an` force la valeur (bancs). */
export async function uebergabeTuerAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return (await import("../../data/backendFlag.js")).schalterAn(UEBERGABE_SCHALTER) === true; }
  catch { return false; }
}

/** Envoie UNE réponse par la porte.
 *  Rend { gesendet: true, version } · { fehlt: true } (porte absente) · { netz: true } (pas de réponse) ;
 *  un refus du serveur jette une Error (code = celui du serveur). */
export async function uebergabeTuerSenden({ id, neu, dazu = [], audit = null, client = null } = {}) {
  let sb = client;
  if (!sb) { try { sb = (await import("../../supabase.js")).supabase; } catch { return { fehlt: true }; } }
  if (!sb || typeof sb.rpc !== "function") return { fehlt: true };
  let antwort;
  try { antwort = await sb.rpc(UEBERGABE_TUER, { p_id: id, p_neu: neu, p_dazu: dazu, p_audit: audit }); }
  catch (e) { return { netz: true, fehler: e }; }
  const { data, error, status } = antwort || {};
  if (error) {
    if (OHNE_RPC(error, status)) return { fehlt: true };
    if (NETZ(error, status)) return { netz: true, fehler: error };
    const bereits = error.code === "22023" && /bereits beantwortet/i.test(String(error.message || ""));
    const f = new Error(bereits ? BEREITS_BEANTWORTET_TEXT : (error.message || "Antwort abgelehnt"));
    f.code = error.code; f.status = status; f.bereitsBeantwortet = bereits;
    throw f;
  }
  return { gesendet: true, version: data && data.version != null ? Number(data.version) : null };
}
