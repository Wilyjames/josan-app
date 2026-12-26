// ============================================================
//  M12 (03.12) ln-mail — LE NOYAU (OF-2, clé ln:mail_ms_1203, AUS).
//  JS pur ; imports : ../_shared/graph.js et src/modules/projekte/lnVersand/lnMailRegeln.js (purs aussi). Chargé par l'edge (Deno, index.ts) et par le banc (vitest),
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

import { GRAPH_BASIS, LOGIN_BASIS, ZEITLIMIT_MS, MARKE_PROP, MARKE_KOPF, fehlerText, fehlerKlasse, graphBereit, mitZeit, graphCode,
  graphToken, graphSendMail } from "../_shared/graph.js";
// le noyau Graph est PARTAGÉ (OF-3, invitations) : ré-exporté tel quel, l'API de ce fichier ne change pas
export { GRAPH_BASIS, LOGIN_BASIS, ZEITLIMIT_MS, MARKE_PROP, MARKE_KOPF, fehlerText, fehlerKlasse, graphBereit, graphToken, graphSendMail };
import { anlageLesen } from "../_shared/anlage.js";   // la pièce d'un envoi : base ou stockage, empreinte vérifiée
export { anlageLesen };

// les règles pures (texte, adresses, calendrier Berlin, Zeitplan) vivent dans src/ (lues aussi par l'écran) ; ré-exportées telles quelles
import { FUNKTION_VERSION, SCHALTER, ZEITZONE, TEIL_MAX_B64, ANHANG_MAX_BYTES, TEXT_MAX, VARIABLEN, STANDARD_BETREFF, STANDARD_TEXT, emailGueltig, adressenLesen, variablenFuellen, betreffBauen, berlin, tagPlus, isoWoche, periodeFuer, periodeTagAusSchluessel, periodeVonTag, planNormal, letzterTermin, naechsterTermin, werktageZwischen } from "../../../src/modules/projekte/lnVersand/lnMailRegeln.js";
export { FUNKTION_VERSION, SCHALTER, ZEITZONE, TEIL_MAX_B64, ANHANG_MAX_BYTES, TEXT_MAX, VARIABLEN, STANDARD_BETREFF, STANDARD_TEXT, emailGueltig, adressenLesen, variablenFuellen, betreffBauen, berlin, tagPlus, isoWoche, periodeFuer, periodeTagAusSchluessel, periodeVonTag, planNormal, letzterTermin, naechsterTermin, werktageZwischen };
// M10-C5 (04.12) : réponses de la propriétaire D-C3-5/6/10, chacune sous sa clé AUS (règles pures, src/…/lnMailRegeln1204.js)
import { regeln1204, lnsOhneNummer, lnsOhneSignatur, einzelnTeilen, EINZELN_SCHALTER, baustelleAusLns, variablenFuellenOhneLuecke, NUMMER_PFLICHT_SCHALTER, BAUSTELLE_SCHALTER, VERLAUF_SCHALTER, SIGNATUR_PFLICHT_SCHALTER, REGELN_SCHALTER } from "../../../src/modules/projekte/lnVersand/lnMailRegeln1204.js";
export { regeln1204, lnsOhneNummer, lnsOhneSignatur, einzelnTeilen, EINZELN_SCHALTER, baustelleAusLns, variablenFuellenOhneLuecke, NUMMER_PFLICHT_SCHALTER, BAUSTELLE_SCHALTER, VERLAUF_SCHALTER, SIGNATUR_PFLICHT_SCHALTER, REGELN_SCHALTER };
// M3 (12.12) : les pièces jointes d'un envoi, une seule fonction pour l'envoi et la Vorschau (clé ln:versand_vorschau_voll_1212 côté réponse)
import { anhangName, anhangListe, vorschauAufteilen, versandReihenfolge, NICHT_GRUENDE, VORSCHAU_VOLL_SCHALTER } from "../../../src/modules/projekte/lnVersand/lnVersandAnhaenge.js";
export { anhangName, anhangListe, vorschauAufteilen, versandReihenfolge, NICHT_GRUENDE, VORSCHAU_VOLL_SCHALTER };
// C2-EINSTELLEN W10 (23.12) : responsable absent → LN-Management (clé serveur ln:mail_ersatz_lnb_1223, AUS = le choix d'hier)
import { heuteSetzen, absenderMitErsatz } from "../../../src/modules/projekte/lnVersand/lnMailErsatz.js";
export { heuteSetzen, absenderMitErsatz };
const txt = (v) => (v == null ? "" : String(v).trim());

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

// ---------------------------------------------------------------- Absender, Empfänger, Lage (P5 23.12 : src/…/lnMailLage.js, lus aussi par l'écran)
import { absenderWaehlen, empfaengerWaehlen, projektLage, laufErgebnis, gleicheListe, darfAlleine, jaGilt, lnMarke, wegSatz, eindeutigeNamen } from "../../../src/modules/projekte/lnVersand/lnMailLage.js";
export { absenderWaehlen, empfaengerWaehlen, projektLage, laufErgebnis, gleicheListe, darfAlleine, jaGilt, lnMarke, wegSatz, eindeutigeNamen };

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
/** Nom de pièce, liste des pièces d'un envoi, Vorschau complète : src/…/lnVersandAnhaenge.js (M3 12.12, clé
 *  ln:versand_vorschau_voll_1212) — UNE fonction pour l'envoi (index.ts versenden) et pour la Vorschau. */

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
  return { behalten: eindeutigeNamen(behalten), abgelehnt };   // P5 23.12 : deux « scan.pdf » dans un message = deux retours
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
export function versandVorbereiten({ projekt, global, absender, lns, periode, ich = null, firma = "", nummer = {}, textOverride = null, regeln = null }) {
  if (textOverride != null && String(textOverride).length > TEXT_MAX) return { ok: false, grund: "text_zu_lang", abgelehnt: [] };
  const { senden: frei, abgelehnt } = nurFreigegeben(lns); let senden = frei; const halt = {};
  if (!senden.length) return { ok: false, grund: abgelehnt.length ? "nicht_freigegeben" : "nichts", abgelehnt };
  const r1204 = regeln || {};   // M10-C5 : null / AUS = hier
  if (r1204.nummerPflicht) {   // D-C3-5 (clé ln:mail_nummer_pflicht_1204) : un LN sans numéro ne part pas — rien ne part
    const ohne = lnsOhneNummer(senden);
    const t = r1204.einzeln ? einzelnTeilen(senden, ohne) : { gut: [] };   // clé ln:mail_einzeln_1223 : les autres partent, ceux-ci attendent et sont nommés
    if (ohne.length && !t.gut.length) return { ok: false, grund: "ohne_nummer", ohneNummer: ohne.map((l) => l.id), abgelehnt };
    if (ohne.length) { senden = t.gut; halt.ohneNummer = t.halt; }
  }
  if (r1204.signaturPflicht && Array.isArray(r1204.signiert)) {   // C1-D2 (clé ln:mail_signatur_pflicht_1204) : sans signature bureau, rien ne part
    const ohne = lnsOhneSignatur(senden, r1204.signiert, { pflicht: !(projekt && projekt.unterschriftVorFreigabe === false) });
    const t = r1204.einzeln ? einzelnTeilen(senden, ohne) : { gut: [] };
    if (ohne.length && !t.gut.length) return { ok: false, grund: "ohne_signatur", ohneSignatur: ohne.map((l) => l.id), ...halt, abgelehnt };
    if (ohne.length) { senden = t.gut; halt.ohneSignatur = t.halt; }
  }
  const einst = (projekt && projekt.einstellungen) || {};
  const g = r1204.mailRegeln ? global || {} : {};   // M10-C5 D-C3-1 (clé ln:mail_regeln_1204, M40-CB) : un projet sans zuständige / Vertretung propre prend celles de « Standard (alle Projekte) » ; AUS = hier
  const ab = absenderMitErsatz(absenderWaehlen, absender, { zustaendig: einst.zustaendig || g.zustaendig, vertretung: einst.vertretung || g.vertretung }, ich);
  if (!ab.ok) return { ok: false, grund: ab.grund, abgelehnt };
  const emp = empfaengerWaehlen(einst.empfaenger, global && global.empfaenger);
  if (!emp.an.length) return { ok: false, grund: "keine_empfaenger", abgelehnt };
  const baustelle = r1204.baustelle && !txt(projekt.baustelle) ? baustelleAusLns(senden) : projekt.baustelle;   // D-C3-6 : saisie de l'Einsatzleiter
  const werte = { Baustelle: baustelle, "A-Nummer": projekt.anummer, Projekt: projekt.name,
    Zeitraum: periode.zeitraum, KW: periode.kw, Firma: firma };
  const vorlage = { betreff: txt(einst.betreff) || txt(global && global.betreff) || STANDARD_BETREFF,
    text: txt(einst.text) || txt(global && global.text) || STANDARD_TEXT };
  const sortiert = versandReihenfolge(senden);   // M3 12.12 : l'ordre partagé avec la Vorschau (lnVersandAnhaenge.js)
  return { ok: true, abgelehnt, ...halt, auftrag: {
    absender: ab.adresse, absender_grund: ab.grund, empfaenger: emp,
    betreff: betreffBauen(vorlage.betreff, werte, sortiert.map((l) => l.nummer), nummer.betreff),
    text: (r1204.baustelle ? variablenFuellenOhneLuecke : variablenFuellen)(textOverride != null && txt(textOverride) ? textOverride : vorlage.text, werte),
    lns: sortiert, schluessel: inhaltSchluessel(projekt.key, periode.schluessel, sortiert) } };
}

// ---------------------------------------------------------------- M3 AUDIT C1 (08.12.2026) : le refus « ohne_nummer » qui dit QUOI faire
/** Clé ln:mail_einzeln_1223 : ce qui attend encore pendant que les LN en ordre sont partis. */
export function wartetMeldung(anzahl, grund) {
  const n = Number(anzahl) || 0, was = grund === "ohne_signatur" ? "die Unterschrift des LN-Managements" : "die Nummer (F/K/L/M)";
  return `${n === 1 ? "1 freigegebener LN wartet noch: ihm fehlt" : `${n} freigegebene LN warten noch: ihnen fehlt`} ${was}. Die anderen LN dieses Zeitraums sind gesendet.`;
}
/** Le texte du refus « LN ohne Nummer » (réponse de l'Edge et cloche du LN-Management). Deux causes, deux gestes :
 *  le projet n'a pas de LN-Buchstabe → le poser, puis « Nummer ziehen » ; il en a un → le LN est né sans numéro
 *  (lettre posée après, panne du tirage) → « Nummer ziehen » dans le LN-Postfach. `anzahl` = LN bloquants. */
export function ohneNummerMeldung({ buchstabe = "", anzahl = 0 } = {}) {
  const n = Number(anzahl) || 0;
  const wie = n === 1 ? "1 freigegebener LN hat" : `${n} freigegebene LN haben`;
  const kopf = `Nicht gesendet: ${wie} keine Nummer (F/K/L/M) — ohne Nummer geht für diesen Zeitraum nichts hinaus.`;
  return txt(buchstabe)
    ? `${kopf} Bitte im LN-Postfach beim betroffenen LN « Nummer ziehen », dann erneut senden.`
    : `${kopf} Bitte im Projekt den LN-Buchstaben setzen, dann im LN-Postfach « Nummer ziehen » und erneut senden.`;
}
