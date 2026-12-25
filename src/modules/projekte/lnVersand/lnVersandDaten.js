// ============================================================
//  OF-2 (M12, 03.12) — accès aux données de l'écran « LN-Versand (E-Mail) ».
//  Tables de 20261203001200 (RLS : lecture sonder.ln_mail_senden / Leitung, écriture Leitung sous clé AN) et la
//  fonction de bord ln-mail (vorschau / senden / erneut / testmail / eingang). Aucune adresse dans le code.
// ============================================================
import { liveZeile } from "../../../lib/liveSpur1225.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { VORSCHAU_VOLL_SCHALTER } from "./lnVersandAnhaenge.js";
import { heuteSetzen } from "./lnMailErsatz.js";
import { REGELN_SCHALTER } from "./lnMailRegeln1204.js";

export const LN_MAIL_SCHALTER = "ln:mail_ms_1203";
let ERZWUNGEN;
/** Test seulement. */
export function lnMailSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }
/** La clé ln:mail_ms_1203 : AUS par défaut (absente = AUS). */
export function lnMailAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(LN_MAIL_SCHALTER) === true; } catch { return false; }
}

/** OF-3 : la clé auth:einladung_ms_1203 (invitations par Microsoft) — AUS par défaut. */
export const EINLADUNG_MS_SCHALTER = "auth:einladung_ms_1203";
let ERZWUNGEN_EINLADUNG;
/** Test seulement. */
export function einladungMsSetzen(an) { ERZWUNGEN_EINLADUNG = an == null ? undefined : !!an; }
export function einladungMsAn() {
  if (ERZWUNGEN_EINLADUNG !== undefined) return ERZWUNGEN_EINLADUNG;
  try { return schalterAn(EINLADUNG_MS_SCHALTER) === true; } catch { return false; }
}

/** M3 (12.12) : la clé ln:versand_vorschau_voll_1212 (Vorschau = l'e-mail entier, pièces jointes comprises) — AUS par défaut. */
export { VORSCHAU_VOLL_SCHALTER };
let ERZWUNGEN_VOLL;
/** Test seulement. */
export function vorschauVollSetzen(an) { ERZWUNGEN_VOLL = an == null ? undefined : !!an; }
export function vorschauVollAn() {
  if (ERZWUNGEN_VOLL !== undefined) return ERZWUNGEN_VOLL;
  try { return schalterAn(VORSCHAU_VOLL_SCHALTER) === true; } catch { return false; }
}

/** C2-EINSTELLEN W10 (23.12) : la clé ln:mail_ersatz_lnb_1223 (responsable absent → LN-Management), jugée aussi par le serveur — AUS par défaut. */
export const ERSATZ_SCHALTER = "ln:mail_ersatz_lnb_1223";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const ersatzAn = () => an(ERSATZ_SCHALTER);
/** Zuständig / Vertretung tels que l'envoi les lit : ceux du projet, sinon ceux du Standard (clé ln:mail_regeln_1204). */
export function wirksam(einstellungen, aktuell) {
  const g = an(REGELN_SCHALTER) ? (einstellungen || []).find((e) => e.projekt_key === "*") || {} : {};
  return { zustaendig: (aktuell && aktuell.zustaendig) || g.zustaendig || null, vertretung: (aktuell && aktuell.vertretung) || g.vertretung || null };
}

let sbLaden = null;
async function sb() {
  if (!sbLaden) sbLaden = import("../../../supabase.js").then((m) => m.supabase, (e) => { sbLaden = null; throw e; });
  return sbLaden;
}
const pruefen = ({ data, error }) => { if (error) throw error; return data; };

let LADEN_ERSATZ = null;   // banc navigateur seulement (scène projekt-format) : null en production
export function lnMailLadenErsetzen(fn) { LADEN_ERSATZ = typeof fn === "function" ? fn : null; }
export async function lnMailLaden() {
  if (LADEN_ERSATZ) return LADEN_ERSATZ();
  const s = await sb();
  const [absender, einstellungen, versand, versandLn, eingang, verlauf, perioden, heute] = await Promise.all([
    s.from("ln_mail_absender").select("id,adresse,testmail_status,testmail_am,testmail_fehler,abwesend,aktiv").order("adresse"),
    s.from("ln_mail_einstellungen").select("*"),
    s.from("ln_mail_versand").select("id,projekt_key,periode_schluessel,periode_von,periode_bis,art,grund,absender,empfaenger_anzahl,status,fehler,angelegt_am,gesendet_am,versuche,internet_message_id").order("id", { ascending: false }).limit(100),
    s.from("ln_mail_versand_ln").select("versand_id,dok_id,version,nummer").order("versand_id", { ascending: false }).limit(500),
    s.from("ln_mail_eingang").select("id,postfach,anhang_name,dok_id,nummern,via,status,empfangen_am,versand_id,absender_unbekannt").order("id", { ascending: false }).limit(100),
    s.from("ln_mail_einstellungen_verlauf").select("id,tabelle,schluessel,am").order("id", { ascending: false }).limit(30),
    s.from("ln_mail_termin_lauf").select("projekt_key,periode_schluessel,art,am").eq("art", "verpasst"),
    ersatzAn() ? s.rpc("ln_mail_absender_heute_1223") : { data: null },   // C2-EINSTELLEN W10 ; un échec ne ferme pas l'écran : la liste reste celle d'hier
  ]);
  return { absender: heuteSetzen(pruefen(absender) || [], heute.data), einstellungen: pruefen(einstellungen) || [], versand: pruefen(versand) || [],
    versandLn: pruefen(versandLn) || [], eingang: pruefen(eingang) || [], verlauf: pruefen(verlauf) || [],
    verpasst: pruefen(perioden) || [] };
}
/** LIVE 25.12.2026 : une ligne au Verlauf, sans l'adresse. */
const spurDanach = (aktion, r, id = null) => { liveZeile({ domaene: "ln", aktion, ...(id != null ? { ref: String(id) } : {}) }); return r; };
export async function absenderAnlegen(adresse) {
  const s = await sb(); return spurDanach("ln_mail_absender_angelegt", pruefen(await s.from("ln_mail_absender").insert({ adresse: String(adresse).trim().toLowerCase() }).select("id")));
}
export async function absenderAendern(id, felder) {
  const s = await sb(); return spurDanach("ln_mail_absender_geaendert", pruefen(await s.from("ln_mail_absender").update(felder).eq("id", id).select("id")), id);
}
/** Le réglage d'un projet ('*' = défaut). PAS d'upsert : PostgREST écrirait projekt_key dans le DO UPDATE SET, colonne que
 *  `authenticated` ne peut pas mettre à jour (grant update sans projekt_key, 20261203001200) → 42501 (M10-C2 D-C2-4).
 *  D'abord la mise à jour des seuls champs ; si aucune ligne, l'insertion ; si une autre session vient de la créer (23505),
 *  encore la mise à jour. Aucun droit élargi. */
export async function einstellungenSpeichern(projektKey, felder) {
  const s = await sb();
  const aendern = async () => pruefen(await s.from("ln_mail_einstellungen").update(felder).eq("projekt_key", projektKey).select("projekt_key"));
  const geaendert = await aendern();
  if (Array.isArray(geaendert) && geaendert.length) return geaendert;
  const neu = await s.from("ln_mail_einstellungen").insert({ projekt_key: projektKey, ...felder }).select("projekt_key");
  if (neu.error && neu.error.code === "23505") {   // revue train 18 (M3, 05.12) : la 2e mise à jour peut ne toucher AUCUNE ligne (effacée ou cachée entre-temps) — jamais « Gespeichert. » sur rien
    const nochmal = await aendern();
    if (Array.isArray(nochmal) && nochmal.length) return nochmal;
    throw Object.assign(new Error("ln_mail_einstellungen : keine Zeile gespeichert (" + projektKey + ")"), { code: "keine_zeile" });
  }
  return pruefen(neu);
}
/** La fonction de bord. Rend toujours un objet { ok, grund?, meldung?, … } (jamais une exception réseau). */
let AUFRUF_ERSATZ = null;   // banc navigateur seulement (scène projekt-detail-lnversand) : null en production
export function lnMailAufrufErsetzen(fn) { AUFRUF_ERSATZ = typeof fn === "function" ? fn : null; }
export async function lnMailAufruf(aktion, werte = {}) {
  if (AUFRUF_ERSATZ) return AUFRUF_ERSATZ(aktion, werte);
  try {
    const s = await sb();
    const { data, error } = await s.functions.invoke("ln-mail", { body: { aktion, ...werte } });
    if (error) {
      let body = null;
      try { body = error.context && typeof error.context.json === "function" ? await error.context.json() : null; } catch { body = null; }
      return body && typeof body === "object" ? body : { ok: false, grund: "netz", meldung: "Server nicht erreichbar." };
    }
    return data && typeof data === "object" ? data : { ok: false, grund: "antwort" };
  } catch {
    return { ok: false, grund: "netz", meldung: "Server nicht erreichbar." };
  }
}
export async function eingangErledigen(id, status, dokId = null) {
  const s = await sb(); return pruefen(await s.rpc("ln_mail_eingang_erledigen", { p_id: id, p_status: status, p_dok_id: dokId }));
}
export async function eingangDatei(id) {
  const s = await sb();
  const d = pruefen(await s.from("ln_mail_eingang_datei").select("inhalt").eq("eingang_id", id).maybeSingle());
  return d && d.inhalt ? `data:application/pdf;base64,${d.inhalt}` : null;
}
