// ============================================================
//  M12 (03.12) — LE NOYAU MICROSOFT GRAPH PARTAGÉ (OF-2 ln-mail, OF-3 invitations). JS pur, SANS import : chargé par
//  les fonctions de bord (Deno) et par les bancs (vitest). Client credentials (MS_TENANT_ID, MS_CLIENT_ID,
//  MS_CLIENT_SECRET), POST /users/{absender}/sendMail (permission Mail.Send seule). Erreurs ASSAINIES : statut + code
//  court ; jamais un secret, une adresse, un lien ou un contenu.
// ============================================================
export const GRAPH_BASIS = "https://graph.microsoft.com/v1.0";
export const LOGIN_BASIS = "https://login.microsoftonline.com";
export const ZEITLIMIT_MS = 20_000;
/** La propriété étendue MAPI qui porte la marque d'un envoi (filtrable dans « Gesendete Elemente »). */
export const MARKE_PROP = "String {6f1c3b2e-9a4d-4c1b-8e2f-0a7d5c3b1e94} Name JosanLnMarke";
export const MARKE_KOPF = "x-josan-ln";
const txt = (v) => (v == null ? "" : String(v).trim());

// ---------------------------------------------------------------- erreurs assainies
export function fehlerText(status, code) {
  const c = txt(code).replace(/[^A-Za-z0-9_.-]/g, "").slice(0, 60);
  return `${Number(status) || 0}${c ? ":" + c : ""}`.slice(0, 80);
}
export function fehlerKlasse(status) {
  const s = Number(status) || 0;
  if (s === 401 || s === 403) return "berechtigung";
  if (s === 404) return "postfach";
  if (s === 0 || s === 429 || s >= 500) return "voruebergehend";
  return "dauerhaft";
}

// ---------------------------------------------------------------- Microsoft Graph
/** Sans les trois secrets : pas de réseau. */
export function graphBereit(env) {
  return !!(txt(env && env.MS_TENANT_ID) && txt(env && env.MS_CLIENT_ID) && txt(env && env.MS_CLIENT_SECRET));
}
/** Un appel sous délai. F3 (24.12.2026) : une LECTURE (GET) ou la demande du jeton (`nochmal`) qui se perd (réseau, délai,
 *  502/503/504) est redemandée UNE fois ; un /sendMail jamais : il a pu partir. */
export async function mitZeit(fetchFn, url, init, { nochmal = init && init.method === "GET" } = {}) {
  const r = await einmalMitZeit(fetchFn, url, init);
  return nochmal && [0, 502, 503, 504].includes(r.status) ? einmalMitZeit(fetchFn, url, init) : r;
}
async function einmalMitZeit(fetchFn, url, init) {
  const ac = typeof AbortController === "function" ? new AbortController() : null;
  const t = ac ? setTimeout(() => ac.abort(), ZEITLIMIT_MS) : null;
  try {
    const r = await fetchFn(url, ac ? { ...init, signal: ac.signal } : init);
    let body = null;
    const roh = await r.text();
    try { body = roh ? JSON.parse(roh) : null; } catch { body = null; }
    return { status: r.status, ok: r.status >= 200 && r.status < 300, body };
  } catch {
    return { status: 0, ok: false, body: null };
  } finally { if (t) clearTimeout(t); }
}
export const graphCode = (b) => (b && b.error && (b.error.code || b.error)) || "";

/** Jeton applicatif (client credentials). { ok, token } ou { ok:false, fehler }. */
// Cache en mémoire (par instance de la fonction) : le jeton sert jusqu'à son expiration MOINS 5 min (revue M3 OF-3).
// Seulement si Microsoft donne expires_in ; jamais écrit ailleurs, jamais journalisé.
const TOKEN_CACHE = new Map();
const TOKEN_MARGE_MS = 5 * 60 * 1000;
export function graphTokenCacheLeeren() { TOKEN_CACHE.clear(); }
export async function graphToken(env, fetchFn, jetzt = Date.now) {
  if (!graphBereit(env)) return { ok: false, fehler: "nicht_eingerichtet" };
  const schluessel = `${txt(env.MS_TENANT_ID)}|${txt(env.MS_CLIENT_ID)}|${txt(env.MS_CLIENT_SECRET)}`;
  const c = TOKEN_CACHE.get(schluessel);
  if (c && c.bis > jetzt()) return { ok: true, token: c.token };
  const form = new URLSearchParams({ client_id: txt(env.MS_CLIENT_ID), client_secret: txt(env.MS_CLIENT_SECRET),
    scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" });
  const r = await mitZeit(fetchFn, `${LOGIN_BASIS}/${encodeURIComponent(txt(env.MS_TENANT_ID))}/oauth2/v2.0/token`,
    { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: form.toString() }, { nochmal: true });
  if (!r.ok || !r.body || typeof r.body.access_token !== "string") return { ok: false, fehler: fehlerText(r.status, r.body && r.body.error), klasse: fehlerKlasse(r.status || 401) };
  const sek = Number(r.body.expires_in);
  if (Number.isFinite(sek) && sek * 1000 > TOKEN_MARGE_MS) TOKEN_CACHE.set(schluessel, { token: r.body.access_token, bis: jetzt() + sek * 1000 - TOKEN_MARGE_MS });
  else TOKEN_CACHE.delete(schluessel);
  return { ok: true, token: r.body.access_token };
}

export const rcpt = (l) => (Array.isArray(l) ? l : []).map((a) => ({ emailAddress: { address: a } }));

/** UN message par /sendMail (permission Mail.Send seule), marqué par l'en-tête x-josan-ln (LN:version …) et la propriété
 *  étendue (la marque, filtrable). Rend { ok } ou { ok:false, fehler, klasse } ; aucun id (Graph répond 202 sans corps). */
export async function graphSendMail({ token, absender, betreff, text, empfaenger, anhaenge, marke, kopf = "", html = false, fetchFn }) {
  const message = { subject: betreff, body: { contentType: html ? "HTML" : "Text", content: text },
    toRecipients: rcpt(empfaenger.an), ccRecipients: rcpt(empfaenger.cc), bccRecipients: rcpt(empfaenger.bcc),
    attachments: (Array.isArray(anhaenge) ? anhaenge : []).map((a) => ({ "@odata.type": "#microsoft.graph.fileAttachment",
      name: a.name, contentType: "application/pdf", contentBytes: a.base64 })) };
  if (marke) {
    message.singleValueExtendedProperties = [{ id: MARKE_PROP, value: marke }];
    message.internetMessageHeaders = [{ name: MARKE_KOPF, value: (kopf || marke).slice(0, 900) }];
  }
  const r = await mitZeit(fetchFn, `${GRAPH_BASIS}/users/${encodeURIComponent(absender)}/sendMail`, { method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ message, saveToSentItems: true }) });
  return r.ok ? { ok: true } : { ok: false, fehler: fehlerText(r.status, graphCode(r.body)), klasse: fehlerKlasse(r.status) };
}

