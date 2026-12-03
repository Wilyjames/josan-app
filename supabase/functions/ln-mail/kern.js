// ============================================================
//  M12 (03.12) ln-mail — LE NOYAU (OF-2, clé ln:mail_ms_1203, AUS).
//  JS pur, SANS import : chargé par l'edge (Deno, index.ts) et par le banc (vitest),
//  comme supabase/functions/lexoffice-tankbeleg/kern.js.
//  Les helpers du numéro de LN (lnMailBetreff, lnNummerParse) viennent de src/modules/ln/lnNummer* (M9) :
//  ils sont INJECTÉS (paramètre `nummer`), jamais recopiés ici.
//
//  CE QUE CE FICHIER SAIT FAIRE :
//   · la Standardnachricht : variables {Baustelle} {A-Nummer} {Projekt} {Zeitraum} {KW} {Firma} (aucune variable de personne) ;
//   · le calendrier en Europe/Berlin : période « semaine précédente Mo–So » ou « jour précédent », KW ISO,
//     dernier Termin échu d'un Zeitplan (hebdo / quotidien / manuel, pausable) ;
//   · le choix de l'Absender : zuständig → Vertretung (si zuständig abwesend ou sans Testmail OK) ; manuel = la
//     personne connectée si elle est dans la liste ;
//   · la RÈGLE D'OR : ne garde QUE les LN freigegeben (le serveur SQL les filtre déjà ; ceci est la seconde porte) ;
//   · l'idempotence : empreinte (projet, période, liste triée « ln:version ») ;
//   · Microsoft Graph (client credentials) : jeton, brouillon + pièces + envoi (pour connaître conversationId et
//     internetMessageId), lecture des réponses ([LN …] ou conversationId connu, pièces PDF seules) ;
//   · les erreurs : texte ASSAINI (statut + code court), jamais un secret, jamais une adresse, jamais un nom.
// ============================================================

export const FUNKTION_VERSION = "ln-mail 2026-12-03.3";   // revue M3 : /sendMail + marque, pas de brouillon (Mail.ReadWrite non accordé)
export const SCHALTER = "ln:mail_ms_1203";
export const GRAPH_BASIS = "https://graph.microsoft.com/v1.0";
export const LOGIN_BASIS = "https://login.microsoftonline.com";
export const ZEITZONE = "Europe/Berlin";
/** Graph /sendMail : une requête JSON reste sous 4 Mo. Pièces regroupées en parties de ≤ 2,9 Mo de base64 ; un PDF
 *  seul au-delà ne peut pas partir par /sendMail (il faudrait une session d'upload, donc Mail.ReadWrite). */
export const TEIL_MAX_B64 = 2_900_000;
export const ANHANG_MAX_BYTES = Math.floor(TEIL_MAX_B64 * 3 / 4);
/** Le texte d'un envoi (standard ou ponctuel) : 8000 caractères au plus (client ET serveur). */
export const TEXT_MAX = 8000;
/** La propriété étendue MAPI qui porte la marque d'un envoi (filtrable dans « Gesendete Elemente »). */
export const MARKE_PROP = "String {6f1c3b2e-9a4d-4c1b-8e2f-0a7d5c3b1e94} Name JosanLnMarke";
export const MARKE_KOPF = "x-josan-ln";
export const ZEITLIMIT_MS = 20_000;
export const VARIABLEN = Object.freeze(["Baustelle", "A-Nummer", "Projekt", "Zeitraum", "KW", "Firma"]);
export const STANDARD_BETREFF = "Leistungsnachweise {Projekt} · {Zeitraum}";
export const STANDARD_TEXT = "Sehr geehrte Damen und Herren,\n\nanbei erhalten Sie die Leistungsnachweise für {Projekt} ({Baustelle}, {A-Nummer}) für den Zeitraum {Zeitraum} (KW {KW}).\nBitte unterschreiben Sie die Leistungsnachweise und senden Sie sie als Antwort auf diese E-Mail zurück.\n\nMit freundlichen Grüßen\n{Firma}";

const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;
const txt = (v) => (v == null ? "" : String(v).trim());

// ---------------------------------------------------------------- adresses
/** Une adresse e-mail plausible (forme seule ; jamais devinée). */
export function emailGueltig(a) {
  const s = txt(a);
  return s.length <= 254 && EMAIL_RE.test(s);
}
/** Liste d'adresses (tableau ou texte séparé par , ; espace) → { ok, liste (minuscules, sans doublon), falsch }. */
export function adressenLesen(roh) {
  const teile = Array.isArray(roh) ? roh : txt(roh).split(/[\s,;]+/);
  const liste = []; const falsch = [];
  for (const t of teile) {
    const s = txt(t).toLowerCase();
    if (!s) continue;
    if (!emailGueltig(s)) { falsch.push(s); continue; }
    if (!liste.includes(s)) liste.push(s);
  }
  return { ok: falsch.length === 0, liste, falsch };
}

// ---------------------------------------------------------------- Standardnachricht
/** Remplit {Variable} ; une variable inconnue reste telle quelle ; `einzeilig` retire les retours (objet). */
export function variablenFuellen(vorlage, werte, { einzeilig = false } = {}) {
  const w = werte && typeof werte === "object" ? werte : {};
  const s = String(vorlage == null ? "" : vorlage).replace(/\{([A-Za-z-]+)\}/g, (m, k) =>
    VARIABLEN.includes(k) ? txt(w[k]) : m);
  return einzeilig ? s.replace(/[\r\n]+/g, " ").replace(/\s{2,}/g, " ").trim() : s;
}

/** L'objet : le modèle rempli + les étiquettes « [LN F-2026-0001] » (lnMailBetreff de M9) de chaque LN.
 *  Au-delà de 200 caractères d'étiquettes : la première + « (+n) » (la conversationId fait foi au retour). */
export function betreffBauen(vorlage, werte, nummern, betreffFn) {
  const kopf = variablenFuellen(vorlage || STANDARD_BETREFF, werte, { einzeilig: true });
  const tags = (Array.isArray(nummern) ? nummern : []).map((n) => (typeof betreffFn === "function" ? betreffFn(n) : "")).filter(Boolean);
  let t = tags.join(" ");
  if (t.length > 200) t = `${tags[0]} (+${tags.length - 1})`;
  return [kopf, t].filter(Boolean).join(" ");
}

// ---------------------------------------------------------------- calendrier Europe/Berlin
const WT = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
/** L'instant → les pièces de l'heure de Berlin { datum "YYYY-MM-DD", wochentag 1..7, minuten (0..1439) }. */
export function berlin(jetzt) {
  const d = jetzt instanceof Date ? jetzt : new Date(jetzt);
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: ZEITZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" });
  const p = {}; for (const x of f.formatToParts(d)) p[x.type] = x.value;
  return { datum: `${p.year}-${p.month}-${p.day}`, wochentag: WT[p.weekday], minuten: Number(p.hour) * 60 + Number(p.minute) };
}
/** "YYYY-MM-DD" ± n jours (calendrier pur, UTC, sans heure). */
export function tagPlus(datum, n) {
  const d = new Date(`${datum}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function wochentagVon(datum) { const w = new Date(`${datum}T00:00:00Z`).getUTCDay(); return w === 0 ? 7 : w; }
/** KW ISO 8601 { jahr, kw } d'un jour "YYYY-MM-DD". */
export function isoWoche(datum) {
  const donnerstag = tagPlus(datum, 4 - wochentagVon(datum));
  const jahr = Number(donnerstag.slice(0, 4));
  const tag = Math.round((Date.parse(`${donnerstag}T00:00:00Z`) - Date.parse(`${jahr}-01-01T00:00:00Z`)) / 864e5);
  return { jahr, kw: Math.floor(tag / 7) + 1 };
}
const de = (datum) => `${datum.slice(8, 10)}.${datum.slice(5, 7)}.${datum.slice(0, 4)}`;
/** La période rattachée à un jour de Termin (Berlin) : "vorwoche" = lundi→dimanche de la semaine précédente,
 *  "vortag" = la veille. { von, bis, schluessel, kw, zeitraum (texte allemand) }. */
export function periodeFuer(termintag, art = "vorwoche") {
  if (art === "vortag") {
    const t = tagPlus(termintag, -1); const w = isoWoche(t);
    return { art, von: t, bis: t, schluessel: t, kw: w.kw, jahr: w.jahr, zeitraum: de(t) };
  }
  const montag = tagPlus(termintag, -(wochentagVon(termintag) - 1) - 7);
  const sonntag = tagPlus(montag, 6); const w = isoWoche(montag);
  return { art: "vorwoche", von: montag, bis: sonntag, schluessel: `${w.jahr}-W${String(w.kw).padStart(2, "0")}`,
    kw: w.kw, jahr: w.jahr, zeitraum: `${de(montag)} – ${de(sonntag)}` };
}
/** « 2026-W48 » → le lundi « 2026-11-23 » ; « 2026-12-13 » (vortag) → lui-même ; sinon null. */
export function periodeTagAusSchluessel(schluessel) {
  const s = txt(schluessel);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = /^(\d{4})-W(\d{2})$/.exec(s);
  if (!m) return null;
  const jan4 = `${m[1]}-01-04`;
  return tagPlus(tagPlus(jan4, -(wochentagVon(jan4) - 1)), (Number(m[2]) - 1) * 7);
}
/** La période qui CONTIENT un jour d'LN (pour ranger un complément) — même découpe que periodeFuer. */
export function periodeVonTag(tag, art = "vorwoche") {
  return art === "vortag" ? periodeFuer(tagPlus(tag, 1), "vortag") : periodeFuer(tagPlus(tag, 7), "vorwoche");
}
const UHR_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
/** Le Zeitplan normalisé (défaut : hebdo, lundi, 08:00, semaine précédente, actif, complément au prochain Termin). */
export function planNormal(p) {
  const o = p && typeof p === "object" ? p : {};
  const rhythmus = ["woechentlich", "taeglich", "manuell"].includes(o.rhythmus) ? o.rhythmus : "woechentlich";
  const wt = Number(o.wochentag);
  return {
    rhythmus,
    wochentag: Number.isInteger(wt) && wt >= 1 && wt <= 7 ? wt : 1,
    uhrzeit: UHR_RE.test(txt(o.uhrzeit)) ? txt(o.uhrzeit) : "08:00",
    periode: o.periode === "vortag" ? "vortag" : "vorwoche",
    pausiert: o.pausiert === true,
    nachtrag: o.nachtrag === "sofort" ? "sofort" : "naechster_termin",
    erinnerung_tage: Number.isInteger(Number(o.erinnerung_tage)) && Number(o.erinnerung_tage) >= 1 && Number(o.erinnerung_tage) <= 30
      ? Number(o.erinnerung_tage) : 5,
  };
}
/** Le dernier Termin échu (≤ jetzt, heure de Berlin) : { tag "YYYY-MM-DD" } ou null (manuel / pause). */
export function letzterTermin(planRoh, jetzt) {
  const plan = planNormal(planRoh);
  if (plan.pausiert || plan.rhythmus === "manuell") return null;
  const b = berlin(jetzt);
  const [h, m] = plan.uhrzeit.split(":").map(Number);
  const heuteSchon = b.minuten >= h * 60 + m;
  if (plan.rhythmus === "taeglich") return { tag: heuteSchon ? b.datum : tagPlus(b.datum, -1) };
  let zurueck = (b.wochentag - plan.wochentag + 7) % 7;
  if (zurueck === 0 && !heuteSchon) zurueck = 7;
  return { tag: tagPlus(b.datum, -zurueck) };
}
/** Le prochain Termin (affichage « geplant Mo 08:00 ») : { tag, uhrzeit } ou null. */
export function naechsterTermin(planRoh, jetzt) {
  const plan = planNormal(planRoh);
  const l = letzterTermin(plan, jetzt);
  if (!l) return null;
  return { tag: tagPlus(l.tag, plan.rhythmus === "taeglich" ? 1 : 7), uhrzeit: plan.uhrzeit };
}
/** Jours ouvrés (lun–ven) écoulés entre deux jours "YYYY-MM-DD" (exclu → inclus). */
export function werktageZwischen(von, bis) {
  let n = 0; let t = von;
  for (let i = 0; i < 400 && t < bis; i += 1) { t = tagPlus(t, 1); if (wochentagVon(t) <= 5) n += 1; }
  return n;
}

// ---------------------------------------------------------------- règle d'or + idempotence
/** Le statut d'un LN tel que le serveur le rend (champ `freigegeben` booléen, posé par la RPC SQL). */
export function istFreigegeben(ln) { return !!(ln && ln.freigegeben === true); }
/** Coupe la liste : { senden: LN freigegeben, abgelehnt: ids des autres }. */
export function nurFreigegeben(lns) {
  const senden = []; const abgelehnt = [];
  for (const ln of Array.isArray(lns) ? lns : []) (istFreigegeben(ln) ? senden : abgelehnt).push(ln);
  return { senden, abgelehnt: abgelehnt.map((l) => txt(l && l.id)) };
}
/** L'empreinte d'un envoi : projet | période | « ln:version » triés. Même contenu = même empreinte. */
export function inhaltSchluessel(projektKey, periodeSchluessel, lns) {
  const teile = (Array.isArray(lns) ? lns : []).map((l) => `${txt(l.id)}:${Number(l.version) || 1}`).sort();
  return `${txt(projektKey)}|${txt(periodeSchluessel)}|${teile.join(",")}`;
}

// ---------------------------------------------------------------- Absender
/** absender : [{ adresse, testmail_ok, abwesend, aktiv }] ; einst : { zustaendig, vertretung } ;
 *  ich : adresse de la personne connectée (envoi manuel) ou null (cron).
 *  → { ok: true, adresse, grund } ou { ok: false, grund: "kein_absender" }. */
export function absenderWaehlen(absender, einst, ich = null) {
  const liste = (Array.isArray(absender) ? absender : []).filter((a) => a && a.aktiv !== false && emailGueltig(a.adresse));
  const finde = (x) => liste.find((a) => a.adresse.toLowerCase() === txt(x).toLowerCase());
  const bereit = (a) => a && a.testmail_ok === true && a.abwesend !== true;
  if (ich) { const a = finde(ich); if (bereit(a)) return { ok: true, adresse: a.adresse.toLowerCase(), grund: "ich" }; }
  const z = finde(einst && einst.zustaendig);
  if (bereit(z)) return { ok: true, adresse: z.adresse.toLowerCase(), grund: "zustaendig" };
  const v = finde(einst && einst.vertretung);
  if (bereit(v)) return { ok: true, adresse: v.adresse.toLowerCase(), grund: "vertretung" };
  return { ok: false, grund: "kein_absender" };
}
/** Les destinataires : réglage du projet s'il a au moins un To, sinon le défaut global. */
export function empfaengerWaehlen(projekt, global) {
  const lies = (o) => ({ an: adressenLesen(o && o.an).liste, cc: adressenLesen(o && o.cc).liste, bcc: adressenLesen(o && o.bcc).liste });
  const p = lies(projekt);
  return p.an.length ? { ...p, quelle: "projekt" } : { ...lies(global), quelle: "global" };
}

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
async function mitZeit(fetchFn, url, init) {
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
const graphCode = (b) => (b && b.error && (b.error.code || b.error)) || "";

/** Jeton applicatif (client credentials). { ok, token } ou { ok:false, fehler }. */
export async function graphToken(env, fetchFn) {
  if (!graphBereit(env)) return { ok: false, fehler: "nicht_eingerichtet" };
  const form = new URLSearchParams({ client_id: txt(env.MS_CLIENT_ID), client_secret: txt(env.MS_CLIENT_SECRET),
    scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" });
  const r = await mitZeit(fetchFn, `${LOGIN_BASIS}/${encodeURIComponent(txt(env.MS_TENANT_ID))}/oauth2/v2.0/token`,
    { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: form.toString() });
  if (!r.ok || !r.body || typeof r.body.access_token !== "string") return { ok: false, fehler: fehlerText(r.status, r.body && r.body.error), klasse: fehlerKlasse(r.status || 401) };
  return { ok: true, token: r.body.access_token };
}

const rcpt = (l) => (Array.isArray(l) ? l : []).map((a) => ({ emailAddress: { address: a } }));

/** Les parties d'un envoi : pièces dans l'ordre, ≤ TEIL_MAX_B64 de base64 par partie. Une pièce seule trop grande → null. */
export function anhangTeile(anhaenge, max = TEIL_MAX_B64) {
  const teile = []; let cur = []; let n = 0;
  for (const a of Array.isArray(anhaenge) ? anhaenge : []) {
    const l = String(a.base64 || "").length;
    if (l > max) return null;
    if (cur.length && n + l > max) { teile.push(cur); cur = []; n = 0; }
    cur.push(a); n += l;
  }
  if (cur.length || !teile.length) teile.push(cur);
  return teile;
}
/** La marque d'une partie : « josan-ln-v<id> » (une partie) ou « josan-ln-v<id>-t<k> ». */
export function teilMarke(marke, k, n) { return n > 1 ? `${marke}-t${k}` : marke; }

/** UN message par /sendMail (permission Mail.Send seule), marqué par l'en-tête x-josan-ln (LN:version …) et la propriété
 *  étendue (la marque, filtrable). Rend { ok } ou { ok:false, fehler, klasse } ; aucun id (Graph répond 202 sans corps). */
export async function graphSendMail({ token, absender, betreff, text, empfaenger, anhaenge, marke, kopf = "", fetchFn }) {
  const message = { subject: betreff, body: { contentType: "Text", content: text },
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

/** Cherche dans « Gesendete Elemente » le message portant la marque (ou cet internetMessageId).
 *  { ok:true, gefunden: { message_id, internet_message_id, conversation_id } | null } ou { ok:false, fehler }. */
export async function graphGesendetFinden({ token, absender, marke, internetMessageId = null, fetchFn }) {
  const filter = internetMessageId
    ? `internetMessageId eq '${String(internetMessageId).replace(/'/g, "''")}'`
    : `singleValueExtendedProperties/Any(ep: ep/id eq '${MARKE_PROP}' and ep/value eq '${String(marke).replace(/'/g, "''")}')`;
  const q = new URLSearchParams({ $filter: filter, $select: "id,internetMessageId,conversationId", $top: "1" });
  const r = await mitZeit(fetchFn, `${GRAPH_BASIS}/users/${encodeURIComponent(absender)}/mailFolders/sentitems/messages?${q}`,
    { method: "GET", headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok || !r.body) return { ok: false, fehler: fehlerText(r.status, graphCode(r.body)), klasse: fehlerKlasse(r.status) };
  const m = Array.isArray(r.body.value) ? r.body.value[0] : null;
  return { ok: true, gefunden: m ? { message_id: txt(m.id) || null, internet_message_id: txt(m.internetMessageId) || null, conversation_id: txt(m.conversationId) || null } : null };
}

/** UN ENVOI, de bout en bout (revue M3 n°3 et n°5) :
 *  ① reprise (wieder) : AVANT tout, chaque partie est cherchée dans « Gesendete Elemente » (marque, ou internetMessageId
 *    connu) — trouvée = déjà partie, jamais renvoyée ; recherche impossible = on n'envoie PAS (on réessaiera) ;
 *  ② `pruefen()` (la règle d'or rejugée au serveur) JUSTE AVANT le premier /sendMail ; false = rien ne part ;
 *  ③ les parties manquantes partent, marquées ; ④ les ids sont relus par la marque (3 essais), sinon plus tard.
 *  → { ok:true, message_id?, internet_message_id?, conversation_id?, wiedergefunden? } ou { ok:false, fehler, klasse, … } */
export async function versandAusfuehren({ token, fetchFn, absender, betreff, text, empfaenger, anhaenge, marke, kopf = "",
  wieder = false, internetMessageId = null, pruefen = null, warten = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  const teile = anhangTeile(anhaenge);
  if (!teile) return { ok: false, fehler: "anhang_zu_gross", klasse: "dauerhaft" };
  const n = teile.length;
  const schon = new Array(n).fill(false);
  let ids = null;
  if (wieder) {
    for (let k = 0; k < n; k += 1) {
      const f = await graphGesendetFinden({ token, absender, marke: teilMarke(marke, k + 1, n), internetMessageId: k === 0 ? internetMessageId : null, fetchFn });
      if (!f.ok) return { ok: false, fehler: f.fehler, klasse: "voruebergehend", schritt: "suche" };
      if (f.gefunden) { schon[k] = true; if (k === 0) ids = f.gefunden; }
    }
    if (schon.every(Boolean)) return { ok: true, wiedergefunden: true, ...(ids || {}) };
  }
  if (typeof pruefen === "function" && !(await pruefen())) return { ok: false, fehler: "nicht_mehr_freigegeben", klasse: "dauerhaft", abgebrochen: true };
  for (let k = 0; k < n; k += 1) {
    if (schon[k]) continue;
    const r = await graphSendMail({ token, absender, fetchFn, empfaenger, anhaenge: teile[k], marke: teilMarke(marke, k + 1, n), kopf,
      betreff: n > 1 ? `${betreff} (Teil ${k + 1}/${n})` : betreff, text });
    if (!r.ok) return { ok: false, fehler: r.fehler, klasse: r.klasse, schritt: "senden", teil: k + 1, teile: n };
  }
  for (let i = 0; i < 3 && !ids; i += 1) {
    const f = await graphGesendetFinden({ token, absender, marke: teilMarke(marke, 1, n), fetchFn });
    if (f.ok && f.gefunden) ids = f.gefunden; else if (i < 2) await warten(1500);
  }
  return { ok: true, teile: n, ...(ids || {}) };
}

/** Le Testmail : un message court de l'adresse à elle-même par /sendMail (aucune pièce). { ok } ou { ok:false, fehler, klasse }. */
export async function graphTestmail({ token, absender, fetchFn }) {
  return graphSendMail({ token, absender, fetchFn, betreff: "Josan · Testmail LN-Versand",
    text: "Diese Nachricht prüft, ob die App von dieser Adresse senden darf. Keine Antwort nötig.",
    empfaenger: { an: [absender], cc: [], bcc: [] }, anhaenge: [] });
}

/** Empreinte sha-256 (hex) d'une adresse e-mail (minuscules) — Web Crypto (Deno, Node ≥ 19). */
export async function adresseHash(a) {
  const d = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt(a).toLowerCase()));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Le PDF d'un file:<id> ({ name, type, data: "data:application/pdf;base64,…" ou base64 nu }) → base64 + octets. */
export function pdfAusDatei(o) {
  if (!o || typeof o.data !== "string") return null;
  const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(o.data);
  const typ = txt((m && m[1]) || o.type).toLowerCase();
  const b64 = (m ? m[3] : o.data).replace(/\s+/g, "");
  if (m && !m[2]) return null;
  if (typ && typ !== "application/pdf") return null;
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(b64) || !b64) return null;
  const bytes = Math.floor(b64.length * 3 / 4) - (b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0);
  return { base64: b64, bytes };
}
/** Nom de pièce : « F-2026-0001.pdf » (numéro) sinon « LN-<id court>.pdf » ; jamais un nom de personne. */
export function anhangName(ln) {
  const n = txt(ln && ln.nummer);
  if (/^[A-Z]-\d{4}-\d{4,}$/.test(n)) return `${n}.pdf`;
  return `LN-${txt(ln && ln.id).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 24) || "x"}.pdf`;
}

// ---------------------------------------------------------------- retours (Mail.Read)
/** Les numéros « [LN F-2026-0001] » d'un objet (parse injecté = lnNummerParse de M9). */
export function nummernAusBetreff(betreff, parseFn) {
  const out = [];
  const re = /\[LN ([A-Z]-\d{4}-\d{4,})\]/g; let m;
  while ((m = re.exec(String(betreff || "")))) if (typeof parseFn !== "function" || parseFn(m[1])) { if (!out.includes(m[1])) out.push(m[1]); }
  return out;
}
/** Une réponse reçue est-elle un retour ? (conversationId d'un envoi connu, ou numéro [LN …] dans l'objet). */
export function rueckmeldungPruefen(nachricht, bekannteKonversationen, parseFn) {
  const conv = txt(nachricht && nachricht.conversationId);
  const nummern = nummernAusBetreff(nachricht && nachricht.subject, parseFn);
  const viaKonv = !!conv && (bekannteKonversationen instanceof Set ? bekannteKonversationen.has(conv) : false);
  return { treffer: viaKonv || nummern.length > 0, via: viaKonv ? "konversation" : nummern.length ? "betreff" : null, nummern, conversation_id: conv || null };
}
/** Retours : PDF seulement, ≤ 10 Mo chacun, au plus 5 par message (revue M3 03.12 n°7). */
export const EINGANG_MAX_BYTES = 10 * 1024 * 1024;
export const EINGANG_MAX_ANZAHL = 5;
/** Les pièces d'un message reçu : { behalten, abgelehnt: { typ, zu_gross, zu_viele } } (refus comptés pour le journal,
 *  jamais nommés). Gardé = fileAttachment, PDF (type ou extension), contenu présent, ≤ max, dans les `anzahl` premiers (5). */
export function pdfAnhaengeAuswahl(anhaenge, { max = EINGANG_MAX_BYTES, anzahl = EINGANG_MAX_ANZAHL } = {}) {
  const abgelehnt = { typ: 0, zu_gross: 0, zu_viele: 0 };
  const behalten = [];
  for (const a of Array.isArray(anhaenge) ? anhaenge : []) {
    const pdf = a && a["@odata.type"] === "#microsoft.graph.fileAttachment"
      && (txt(a.contentType).toLowerCase() === "application/pdf" || /\.pdf$/i.test(txt(a.name)))
      && typeof a.contentBytes === "string" && a.contentBytes.length > 0;
    if (!pdf) { abgelehnt.typ += 1; continue; }
    const bytes = Number(a.size) || Math.floor(a.contentBytes.length * 3 / 4);
    if (bytes > max) { abgelehnt.zu_gross += 1; continue; }
    if (behalten.length >= anzahl) { abgelehnt.zu_viele += 1; continue; }
    behalten.push(a);
  }
  return { behalten, abgelehnt };
}
export function pdfAnhaengeFiltern(anhaenge, max = EINGANG_MAX_BYTES) { return pdfAnhaengeAuswahl(anhaenge, { max }).behalten; }

/** Rattachement d'une pièce à un LN : numéro dans le nom du fichier, sinon l'unique numéro de l'objet,
 *  sinon l'unique LN de l'envoi d'origine ; sinon null (→ Postfach « Zuordnen »). */
export function anhangZuordnen(anhang, { nummern = [], versandLns = [] } = {}) {
  const imNamen = /([A-Z]-\d{4}-\d{4,})/.exec(txt(anhang && anhang.name));
  const finde = (nr) => versandLns.find((l) => txt(l.nummer) === nr);
  if (imNamen) { const l = finde(imNamen[1]); return l ? { ln_id: l.id, via: "dateiname" } : { nummer: imNamen[1], via: "dateiname" }; }
  if (nummern.length === 1) { const l = finde(nummern[0]); return l ? { ln_id: l.id, via: "betreff" } : { nummer: nummern[0], via: "betreff" }; }
  if (versandLns.length === 1) return { ln_id: versandLns[0].id, via: "versand" };
  return null;
}
/** Lecture d'une boîte : messages reçus depuis `seit` avec pièce, pagination @odata.nextLink (au plus `seiten` pages).
 *  { ok, nachrichten, vollstaendig } ou { ok:false, fehler }. `from` est lu pour la marque « Absender unbekannt », jamais stocké. */
export async function graphPosteingang({ token, postfach, seit, fetchFn, seiten = 20 }) {
  const q = new URLSearchParams({ $filter: `receivedDateTime ge ${seit} and hasAttachments eq true`,
    $select: "id,subject,conversationId,receivedDateTime,from", $top: "50", $orderby: "receivedDateTime asc" });
  let url = `${GRAPH_BASIS}/users/${encodeURIComponent(postfach)}/mailFolders/inbox/messages?${q}`;
  const nachrichten = [];
  for (let i = 0; i < seiten && url; i += 1) {
    const r = await mitZeit(fetchFn, url, { method: "GET", headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok || !r.body) return { ok: false, fehler: fehlerText(r.status, graphCode(r.body)), klasse: fehlerKlasse(r.status) };
    if (Array.isArray(r.body.value)) nachrichten.push(...r.body.value);
    const next = txt(r.body["@odata.nextLink"]);
    url = next.startsWith(GRAPH_BASIS + "/") ? next : "";
  }
  return { ok: true, nachrichten, vollstaendig: !url };
}
export async function graphAnhaenge({ token, postfach, messageId, fetchFn }) {
  const r = await mitZeit(fetchFn, `${GRAPH_BASIS}/users/${encodeURIComponent(postfach)}/messages/${encodeURIComponent(messageId)}/attachments`,
    { method: "GET", headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok || !r.body) return { ok: false, fehler: fehlerText(r.status, graphCode(r.body)) };
  return { ok: true, anhaenge: Array.isArray(r.body.value) ? r.body.value : [] };
}

// ---------------------------------------------------------------- périodes, rattrapage, rappels
/** Les périodes regardées par un passage : celle du dernier Termin (index 0) puis `n - 1` précédentes. */
export function periodenListe(planRoh, jetzt, n = 8) {
  const plan = planNormal(planRoh);
  const t0 = letzterTermin(plan, jetzt);
  if (!t0) return [];
  const out = []; let t = t0.tag;
  for (let i = 0; i < n; i += 1) { out.push({ ...periodeFuer(t, plan.periode), termin: t }); t = tagPlus(t, plan.periode === "vortag" ? -1 : -7); }
  return out;
}
/** Que faire d'une période ? (règle M3 03.12 : un Termin manqué de MOINS d'une période est rattrapé tout seul — c'est
 *  toujours la période 0, celle du dernier Termin ; au-delà, rien ne part tout seul : « Versand nachholen? »).
 *  index : 0 = dernier Termin ; marke : null | gelaufen | verpasst | nachgeholt ; offen : LN freigegeben pas encore partis.
 *  → { markieren: art|null, senden: boolean, art: "termin"|"nachtrag"|null, nachholenGlocke: boolean } */
export function periodeEntscheiden({ index, marke, offen, nachtrag = "naechster_termin", terminLauf = false, schonVersand = false }) {
  if (index === 0 && !marke) return { markieren: "gelaufen", senden: offen > 0, art: offen > 0 ? (schonVersand ? "nachtrag" : "termin") : null, nachholenGlocke: false, terminLauf: true };
  if (marke === "gelaufen" || marke === "nachgeholt") {
    const darf = offen > 0 && (terminLauf || nachtrag === "sofort");
    return { markieren: null, senden: darf, art: darf ? "nachtrag" : null, nachholenGlocke: false, terminLauf: false };
  }
  if (offen > 0) return { markieren: marke ? null : "verpasst", senden: false, art: null, nachholenGlocke: true, terminLauf: false };
  return { markieren: null, senden: false, art: null, nachholenGlocke: false, terminLauf: false };
}
/** Le rappel « pas de retour signé » est-il dû ? (jours ouvrés lun–ven, heure de Berlin) */
export function erinnerungFaellig(gesendetAm, jetzt, tage = 5) {
  if (!gesendetAm) return false;
  return werktageZwischen(berlin(gesendetAm).datum, berlin(jetzt).datum) >= (Number(tage) || 5);
}
/** Un LN appartient-il au projet ? (revue M3 n°8, réponse M9) Le projet posé sur le LN par la préparation Büro (OF-1 :
 *  rec.lnProjekt, variante « infrago_buero ») fait foi. Sans lui, repli sur l'A-Nummer SEULEMENT si elle n'appartient
 *  qu'à UN projet Büro ; partagée → refus explicite « anr_mehrdeutig ».
 *  → { ja: boolean, grund: "projekt" | "anr" | "anderes_projekt" | "variante" | "anr_mehrdeutig" | "kein_bezug" } */
export function lnGehoertZuProjekt(ln, projekt, bueroProjekte = [projekt]) {
  if (!ln || !projekt) return { ja: false, grund: "kein_bezug" };
  if (txt(ln.projekt)) {
    if (txt(ln.projekt) !== txt(projekt.key)) return { ja: false, grund: "anderes_projekt" };
    if (txt(ln.variante) && txt(ln.variante) !== "infrago_buero") return { ja: false, grund: "variante" };
    return { ja: true, grund: "projekt" };
  }
  const anr = txt(ln.anr).toLowerCase();
  const hat = (p) => (Array.isArray(p && p.anrs) ? p.anrs : []).map((a) => txt(a).toLowerCase()).includes(anr);
  if (!anr || !hat(projekt)) return { ja: false, grund: "kein_bezug" };
  const n = (Array.isArray(bueroProjekte) ? bueroProjekte : []).filter(hat).length;
  return n > 1 ? { ja: false, grund: "anr_mehrdeutig" } : { ja: true, grund: "anr" };
}

// ---------------------------------------------------------------- un envoi de projet (orchestration pure)
/** Prépare l'envoi d'un projet pour une période. Rien de réseau ici.
 *  { ok:true, auftrag:{ absender, empfaenger, betreff, text, lns, schluessel } } ou { ok:false, grund }. */
export function versandVorbereiten({ projekt, global, absender, lns, periode, ich = null, firma = "", nummer = {}, textOverride = null }) {
  if (textOverride != null && String(textOverride).length > TEXT_MAX) return { ok: false, grund: "text_zu_lang", abgelehnt: [] };
  const { senden, abgelehnt } = nurFreigegeben(lns);
  if (!senden.length) return { ok: false, grund: abgelehnt.length ? "nicht_freigegeben" : "nichts", abgelehnt };
  const einst = (projekt && projekt.einstellungen) || {};
  const ab = absenderWaehlen(absender, { zustaendig: einst.zustaendig, vertretung: einst.vertretung }, ich);
  if (!ab.ok) return { ok: false, grund: ab.grund, abgelehnt };
  const emp = empfaengerWaehlen(einst.empfaenger, global && global.empfaenger);
  if (!emp.an.length) return { ok: false, grund: "keine_empfaenger", abgelehnt };
  const werte = { Baustelle: projekt.baustelle, "A-Nummer": projekt.anummer, Projekt: projekt.name,
    Zeitraum: periode.zeitraum, KW: periode.kw, Firma: firma };
  const vorlage = { betreff: txt(einst.betreff) || txt(global && global.betreff) || STANDARD_BETREFF,
    text: txt(einst.text) || txt(global && global.text) || STANDARD_TEXT };
  const sortiert = [...senden].sort((a, b) => txt(a.nummer || a.id).localeCompare(txt(b.nummer || b.id)));
  return { ok: true, abgelehnt, auftrag: {
    absender: ab.adresse, absender_grund: ab.grund, empfaenger: emp,
    betreff: betreffBauen(vorlage.betreff, werte, sortiert.map((l) => l.nummer), nummer.betreff),
    text: variablenFuellen(textOverride != null && txt(textOverride) ? textOverride : vorlage.text, werte),
    lns: sortiert, schluessel: inhaltSchluessel(projekt.key, periode.schluessel, sortiert) } };
}
