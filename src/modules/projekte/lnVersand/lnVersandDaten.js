// ============================================================
//  OF-2 (M12, 03.12) — accès aux données de l'écran « LN-Versand (E-Mail) ».
//  Tables de 20261203001200 (RLS : lecture sonder.ln_mail_senden / Leitung, écriture Leitung sous clé AN) et la
//  fonction de bord ln-mail (vorschau / senden / erneut / testmail / eingang). Aucune adresse dans le code.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { versandSpeichernAn } from "./lnVersandText.js";   // M10-C5 D-C2-4 (clé ln:versand_speichern_1204, AUS)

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

let sbLaden = null;
async function sb() {
  if (!sbLaden) sbLaden = import("../../../supabase.js").then((m) => m.supabase, (e) => { sbLaden = null; throw e; });
  return sbLaden;
}
const pruefen = ({ data, error }) => { if (error) throw error; return data; };

export async function lnMailLaden() {
  const s = await sb();
  const [absender, einstellungen, versand, versandLn, eingang, verlauf, perioden] = await Promise.all([
    s.from("ln_mail_absender").select("id,adresse,testmail_status,testmail_am,testmail_fehler,abwesend,aktiv").order("adresse"),
    s.from("ln_mail_einstellungen").select("*"),
    s.from("ln_mail_versand").select("id,projekt_key,periode_schluessel,periode_von,periode_bis,art,grund,absender,empfaenger_anzahl,status,fehler,angelegt_am,gesendet_am,versuche,internet_message_id").order("id", { ascending: false }).limit(100),
    s.from("ln_mail_versand_ln").select("versand_id,dok_id,version,nummer").order("versand_id", { ascending: false }).limit(500),
    s.from("ln_mail_eingang").select("id,postfach,anhang_name,dok_id,nummern,via,status,empfangen_am,versand_id,absender_unbekannt").order("id", { ascending: false }).limit(100),
    s.from("ln_mail_einstellungen_verlauf").select("id,tabelle,schluessel,am").order("id", { ascending: false }).limit(30),
    s.from("ln_mail_termin_lauf").select("projekt_key,periode_schluessel,art,am").eq("art", "verpasst"),
  ]);
  return { absender: pruefen(absender) || [], einstellungen: pruefen(einstellungen) || [], versand: pruefen(versand) || [],
    versandLn: pruefen(versandLn) || [], eingang: pruefen(eingang) || [], verlauf: pruefen(verlauf) || [],
    verpasst: pruefen(perioden) || [] };
}
export async function absenderAnlegen(adresse) {
  const s = await sb(); return pruefen(await s.from("ln_mail_absender").insert({ adresse: String(adresse).trim().toLowerCase() }).select("id"));
}
export async function absenderAendern(id, felder) {
  const s = await sb(); return pruefen(await s.from("ln_mail_absender").update(felder).eq("id", id).select("id"));
}
export async function einstellungenSpeichern(projektKey, felder) {
  const s = await sb();
  if (versandSpeichernAn()) {   // M10-C5 D-C2-4 (clé ln:versand_speichern_1204) : jamais projekt_key dans un UPDATE
    const { projekt_key: _weg, ...werte } = felder || {};   // eslint-disable-line no-unused-vars
    const t = () => s.from("ln_mail_einstellungen");
    const da = pruefen(await t().update(werte).eq("projekt_key", projektKey).select("projekt_key"));
    if (Array.isArray(da) && da.length) return da;
    const neu = await t().insert({ projekt_key: projektKey, ...werte }).select("projekt_key");
    if (neu.error && neu.error.code === "23505") return pruefen(await t().update(werte).eq("projekt_key", projektKey).select("projekt_key"));   // posée entre-temps
    return pruefen(neu);
  }
  return pruefen(await s.from("ln_mail_einstellungen").upsert({ projekt_key: projektKey, ...felder }, { onConflict: "projekt_key" }).select("projekt_key"));
}
/** La fonction de bord. Rend toujours un objet { ok, grund?, meldung?, … } (jamais une exception réseau). */
export async function lnMailAufruf(aktion, werte = {}) {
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
