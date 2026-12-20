// ============================================================
//  M12 (03.12) OF-3 — INVITATIONS ET LIENS DE MOT DE PASSE PAR MICROSOFT (clé auth:einladung_ms_1203, AUS).
//  Pur (imports : graph.js, einladungVorlagen.gen.js — purs aussi). Chargé par admin-accounts (Deno) et les bancs.
//
//  LE CHEMIN : « ms » seulement si TOUT est vrai — clé = "an", les 3 secrets MS présents, un « Absender für
//  Einladungen » réglé (ln_mail_einstellungen '*'.einladung_absender) qui est dans la liste ln_mail_absender, actif,
//  Testmail OK, pas abwesend. Sinon « supabase » : le chemin d'aujourd'hui (Auth/Brevo), à l'octet.
//  LE LIEN : vient de auth.admin.generateLink (action_link) ; il est posé dans le modèle et part par /sendMail.
//  Il n'est JAMAIS journalisé, JAMAIS rendu à l'appelant, JAMAIS stocké. Les erreurs sont assainies (statut + code).
// ============================================================
import { graphBereit, graphToken, graphSendMail } from "./graph.js";
import { EINLADUNG_HTML, PASSWORT_HTML } from "./einladungVorlagen.gen.js";

export const EINLADUNG_SCHALTER = "auth:einladung_ms_1203";
export const MS_FEHLER_TEXT = "Einladung über Microsoft fehlgeschlagen – bitte Absender prüfen";
const txt = (v) => (v == null ? "" : String(v).trim());

/** Le modèle d'une sorte d'e-mail : « einladung » (invite.html) ou « passwort » (reset-password.html). */
export function vorlage(art) { return art === "passwort" ? PASSWORT_HTML : EINLADUNG_HTML; }

/** L'objet, lu dans le commentaire « Betreff/Subject: … » du modèle (le même que dans Supabase). */
export function vorlageBetreff(html) {
  const m = /<!--\s*Betreff\/Subject:\s*([^\n]*?)\s*-->/.exec(String(html || ""));
  return m ? m[1] : "Josan Cockpit";
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Pose le lien (échappé HTML) à chaque {{ .ConfirmationURL }}. Un lien qui n'est pas https:// → null (rien ne part). */
export function vorlageFuellen(html, link) {
  const l = txt(link);
  if (!/^https:\/\/[^\s"<>]+$/.test(l)) return null;
  return String(html || "").replace(/\{\{\s*\.ConfirmationURL\s*\}\}/g, esc(l));
}

/** Le chemin : { weg: "ms", absender } ou { weg: "supabase", grund }. Ne jette jamais. */
export function einladungsWeg({ schalter, env, absenderZeilen, einladungAbsender }) {
  if (schalter !== "an") return { weg: "supabase", grund: "aus" };
  if (!graphBereit(env)) return { weg: "supabase", grund: "nicht_eingerichtet" };
  const ziel = txt(einladungAbsender).toLowerCase();
  if (!ziel) return { weg: "supabase", grund: "kein_absender" };
  const a = (Array.isArray(absenderZeilen) ? absenderZeilen : []).find((x) => x && txt(x.adresse).toLowerCase() === ziel);
  if (!a || a.aktiv === false || a.abwesend === true || a.testmail_status !== "ok") return { weg: "supabase", grund: "absender_nicht_bereit" };
  return { weg: "ms", absender: ziel };
}

/** Envoie l'e-mail par Graph. { ok: true } ou { ok: false, fehler, klasse } — jamais le lien, jamais l'adresse. */
export async function einladungMsSenden({ art, link, an, absender, env, fetchFn }) {
  const html = vorlage(art);
  const inhalt = vorlageFuellen(html, link);
  if (!inhalt) return { ok: false, fehler: "link_ungueltig", klasse: "dauerhaft" };
  const t = await graphToken(env, fetchFn);
  if (!t.ok) return { ok: false, fehler: t.fehler, klasse: t.klasse || "berechtigung" };
  const r = await graphSendMail({ token: t.token, absender, fetchFn, html: true, betreff: vorlageBetreff(html), text: inhalt,
    empfaenger: { an: [txt(an).toLowerCase()], cc: [], bcc: [] }, anhaenge: [] });
  return r.ok ? { ok: true } : { ok: false, fehler: r.fehler, klasse: r.klasse };
}

/** Le pas complet pour admin-accounts (injecté : admin = client service, heute = l'appel Supabase d'hier).
 *  Clé ≠ "an", secrets absents, Absender pas prêt, ou toute erreur de lecture → `heute()` tel quel (+ ms:false).
 *  Sinon generateLink (invite | recovery) → modèle → Graph. Rend { data, error, ms } (forme de l'appel d'hier).
 *  `kontoVorhanden(email)` (invite) : le compte existait-il avant ? Sur échec Graph, seul un compte né de CET appel est
 *  supprimé (aucun compte orphelin sans profil ni rôle) ; un compte préexistant ou un doute → rien n'est supprimé.
 *  Échec Graph : JAMAIS de repli silencieux sur Supabase/Brevo — error.quelle = "ms_versand" (M3 : l'erreur doit se voir).
 *  `protokoll(code)` ne reçoit que le code Graph assaini. Le lien ne sort jamais de cette fonction. */
// HOTFIX 18.12.2026 — le scanner de la messagerie (Outlook Safe Links) ouvrait le
// lien Supabase /verify avant la personne et usait le jeton à usage unique : « Dieser
// Link ist abgelaufen ». Clé AN : le lien mène à l'APP avec `token_hash` ; un GET
// n'use rien, l'app échange le jeton au clic (src/lib/ankunft.js, AuthGate). AUS,
// sans jeton ou sans retour autorisé : le lien d'hier, mot pour mot.
export const EINLADUNG_TOKENHASH_SCHALTER = "auth:einladung_tokenhash_1218";
export function einladungsLink({ tokenLink, actionLink, hashedToken, redirectTo, typ }) {
  if (!tokenLink || !hashedToken || typeof redirectTo !== "string" || !/^https?:\/\//.test(redirectTo)) return actionLink;
  let basis;
  try { const u = new URL(redirectTo); basis = u.origin + u.pathname.replace(/\/+$/, ""); } catch { return actionLink; }
  return `${basis}/?token_hash=${encodeURIComponent(String(hashedToken))}&type=${typ === "recovery" ? "recovery" : "invite"}`;
}

export async function einladungOderHeute({ admin, env, typ, art, email, redirectTo, heute, fetchFn, protokoll = () => {}, kontoVorhanden }) {
  let weg = { weg: "supabase" };
  let tokenLink = false;   // HOTFIX 18.12 (auth:einladung_tokenhash_1218) : lien vers l'APP, jeton échangé au clic
  try {
    const { data: cfg } = await admin.from("app_config").select("value").eq("key", "read_from").maybeSingle();
    tokenLink = !!(cfg && cfg.value && typeof cfg.value === "object" && cfg.value[EINLADUNG_TOKENHASH_SCHALTER] === "an");
    const schalter = cfg && cfg.value && typeof cfg.value === "object" ? cfg.value[EINLADUNG_SCHALTER] : undefined;
    if (schalter === "an") {
      const { data: e } = await admin.from("ln_mail_einstellungen").select("einladung_absender").eq("projekt_key", "*").maybeSingle();
      const { data: abs } = await admin.from("ln_mail_absender").select("adresse,aktiv,abwesend,testmail_status");
      weg = einladungsWeg({ schalter, env, absenderZeilen: abs || [], einladungAbsender: e && e.einladung_absender });
    }
  } catch { weg = { weg: "supabase" }; }
  if (weg.weg !== "ms" || !weg.absender) { const h = await heute(); return { ...(h || {}), ms: false }; }
  // Revue M3 F1 : generateLink(invite) CRÉE le compte Auth avant l'envoi. On note AVANT s'il existait déjà :
  // vorher === false → ce compte naît de CET appel et sera retiré si Graph échoue ; true ou inconnu → jamais touché.
  let vorher = null;
  if (typ === "invite" && typeof kontoVorhanden === "function") {
    try { vorher = (await kontoVorhanden(txt(email).toLowerCase())) === true; } catch { vorher = null; }
  }
  const { data: link, error } = await admin.auth.admin.generateLink({ type: typ, email, options: redirectTo ? { redirectTo } : undefined });
  // recovery sur une adresse sans compte : comme resetPasswordForEmail (aucun refus visible) — rien ne part
  if (error && typ === "recovery" && (error.status === 404 || /not found/i.test(String(error.message || "")))) return { data: {}, error: null, ms: true };
  const actionLink = link && link.properties && link.properties.action_link;
  if (error || !actionLink) return { data: null, error: error || { message: "generateLink ohne Link", status: 500 }, ms: true };
  const r = await einladungMsSenden({ art, link: einladungsLink({ tokenLink, actionLink, hashedToken: link.properties.hashed_token, redirectTo, typ }), an: email, absender: weg.absender, env, fetchFn });
  if (!r.ok) {
    protokoll(r.fehler);
    const neuId = typ === "invite" && vorher === false && link.user && link.user.id;
    if (neuId) {
      try {
        const d = await admin.auth.admin.deleteUser(String(neuId));
        if (d && d.error) protokoll("aufraeumen_fehlgeschlagen");
      } catch { protokoll("aufraeumen_fehlgeschlagen"); }
    } else if (typ === "invite" && vorher === null) protokoll("konto_vorher_unbekannt");
    return { data: null, error: { message: `ms_versand ${r.fehler}`, status: r.klasse === "voruebergehend" ? 503 : 502, quelle: "ms_versand" }, ms: true };
  }
  return { data: { user: link.user }, error: null, ms: true };
}
