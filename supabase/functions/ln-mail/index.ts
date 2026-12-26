// Edge Function "ln-mail" — M12 (03.12), lot OF-2 : LN freigegeben → e-mail (Microsoft Graph), retours signés lus.
// Logique pure : kern.js (banc src/modules/projekte/lnVersand/__tests__/of2-ln-mail-kern.test.js). Ici : la porte et la colle.
// SQL : 20261203001200_ln_mail.sql (règle d'or au serveur : ln_mail_lns / ln_mail_versand_beginnen refusent tout LN non
// freigegeben). Clé ln:mail_ms_1203 AUS → réponse « aus », rien ne part, rien n'est lu.
//
// LIVRÉE PRÊTE, NI DÉPLOYÉE NI PLANIFIÉE. Gestes de la coordination (M3), staging d'abord :
//   npx supabase functions deploy ln-mail --project-ref <ref> --no-verify-jwt --use-api
//   (--no-verify-jwt : le tic vient de pg_net avec la clé service ; les appels de l'app portent le JWT de l'utilisateur,
//    vérifié ICI par auth.getUser, et le droit sonder.ln_mail_senden jugé par hat_recht_fuer)
//   update public.ln_mail_uhr set edge_url = 'https://<ref>.supabase.co/functions/v1/ln-mail' where id = 1;
//   secret Vault « ln_mail_schluessel » = SUPABASE_SERVICE_ROLE_KEY ; job pg_cron « ln-mail » posé par la migration.
// SECRETS (noms seuls, déjà en place staging + prod) : MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET.
//   Absents → « E-Mail-Versand nicht eingerichtet », aucun appel réseau. MS_SENDER_MAILBOX : inutile (adresses en base).
// ACTIONS (corps JSON { aktion, … }) :
//   service (Bearer service_role, le tic) : faellig — envois échus de chaque projet + lecture des retours ;
//   utilisateur (JWT + sonder.ln_mail_senden) : vorschau { projekt_key, tag? } (aucun envoi) ;
//     senden { projekt_key, tag?, text? } (envoi manuel des freigegeben pas encore partis) ;
//     erneut { projekt_key, tag?, grund } (renvoi motivé) ; testmail { adresse } ; eingang (lecture des retours) ;
//     lage (P5 23.12 : ce qui manque, projet par projet ; lecture seule) ; bestaetigen { projekt_key, art, gesehen, stand }
//     (le oui d'une personne, art « einmal » = les LN vus, « immer » = aussi les suivants : sans lui, le tic n'envoie RIEN tout seul).
// JOURNAL : ids, statuts, nombres — jamais une adresse, un nom, un secret ou un contenu.

import { createClient } from "npm:@supabase/supabase-js@2";
import * as K from "./kern.js";
import { lnMailBetreff, lnNummerParse } from "../../../src/modules/ln/lnNummerKern.js";

// ---- f3:grenzen — AUDIT-SERVEUR S2/F3 (24.12.2026). Dieser Block steht wortgleich in jeder Funktion
//  (Bank : src/__tests__/ma2-edge-1224/edge-grenzen-1224.test.js).
//  fetchMitFrist : kein Ruf der Funktion an Base, Auth oder Ablage wartet ohne Ende (30 s, Antwort eingeschlossen).
//  Ein LESEN (GET, HEAD), das am Netz oder an 502/503/504 scheitert, wird EINMAL wiederholt ; ein Schreiben nie :
//  es kann angekommen sein. koerperLesen : ein zu grosser Koerper wird beim Lesen abgebrochen, nie ganz geladen.
const FRIST_MS = 30_000, WIEDERHOLEN_NACH_MS = 250;
async function fetchMitFrist(ziel: any, init: any = {}): Promise<Response> {
  const art = String(init?.method || ziel?.method || "GET").toUpperCase();
  const einmal = () => {
    const uhr = AbortSignal.timeout(FRIST_MS);
    return fetch(ziel, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, uhr]) : uhr });
  };
  if (art !== "GET" && art !== "HEAD") return einmal();
  let r: Response | null = null;
  try { r = await einmal(); } catch (e) { if (init?.signal?.aborted) throw e; }
  if (r && ![502, 503, 504].includes(r.status)) return r;
  try { await r?.body?.cancel(); } catch { /* leer */ }
  await new Promise((weiter) => setTimeout(weiter, WIEDERHOLEN_NACH_MS));
  return einmal();
}
async function koerperLesen(req: Request, max: number): Promise<{ zuGross: boolean; wert: any }> {
  if (Number(req.headers.get("content-length") || 0) > max) return { zuGross: true, wert: undefined };
  try {
    const leser = req.body?.getReader();
    const teile: Uint8Array[] = [];
    let n = 0;
    while (leser) {
      const { done, value } = await leser.read();
      if (done) break;
      n += value.byteLength;
      if (n > max) { leser.cancel().catch(() => {}); return { zuGross: true, wert: undefined }; }
      teile.push(value);
    }
    return { zuGross: false, wert: JSON.parse(await new Blob(teile as BlobPart[]).text()) };
  } catch { return { zuGross: false, wert: undefined }; }
}
// ---- /f3:grenzen
const KOERPER_MAX = 1024 * 1024;   // « gesehen » trägt die ganze angesehene Liste
// S2 (24.12.2026) : eine Person hatte hier keine Grenze. 200 Aufrufe je Konto und zehn Minuten ; der Dienst (faellig) nie.
const FENSTER_MS = 10 * 60 * 1000;
const zaehler = new Map<string, number[]>();
// ---- g6:drossel — AUD-BACK-G6-028 (04.11.2026) : die Grenze gilt je KONTO,
//  nicht je Instanz. Der Zähler lebt in der Base (edge_drossel_zaehlen, nur
//  service_role) ; antwortet sie nicht, gilt wie bisher die Map der Instanz.
async function drosselErlaubt(admin: any, uid: string, bereich: string, plafond: number,
  lokal: Map<string, number[]>, jetzt: number, fensterMs: number): Promise<boolean> {
  try {
    const { data, error } = await admin.rpc("edge_drossel_zaehlen",
      { p_uid: uid, p_bereich: bereich, p_max: plafond, p_fenster_s: Math.round(fensterMs / 1000) });
    if (!error && typeof data === "boolean") return data;
  } catch { /* Netz : lokale Drossel */ }
  const spur = (lokal.get(uid) || []).filter((t) => jetzt - t < fensterMs);
  if (spur.length >= plafond) return false;
  spur.push(jetzt); lokal.set(uid, spur);
  return true;
}
// ---- /g6:drossel

const NUMMER = { betreff: lnMailBetreff, parse: lnNummerParse };
const LOOKBACK_PERIODEN = 8;
const API_ZEILEN = 1000;

const CORS_URSPRUENGE = ["https://josan-cockpit.de", "https://www.josan-cockpit.de",
  "https://josan-app-staging.josan-cockpit.workers.dev", "capacitor://localhost", "https://localhost"];
const ursprungErlaubt = (o: string | null) => CORS_URSPRUENGE.includes(String(o || "")) || /^http:\/\/(localhost|127\.0\.0\.1)(:[0-9]{1,5})?$/.test(String(o || ""));
function cors(origin: string | null): Record<string, string> {
  const k: Record<string, string> = { "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
  if (ursprungErlaubt(origin)) k["Access-Control-Allow-Origin"] = String(origin);
  return k;
}
function gleich(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a); const y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
}
const log = (o: Record<string, unknown>) => console.log(JSON.stringify({ fn: "ln-mail", v: K.FUNKTION_VERSION, ...o }));

// deno-lint-ignore no-explicit-any
type SB = any;
// deno-lint-ignore no-explicit-any
type Obj = Record<string, any>;

async function kvLesen(sb: SB, key: string): Promise<unknown> {
  const { data } = await sb.from("app_state").select("value").eq("key", key).maybeSingle();
  try { return data && data.value != null ? (typeof data.value === "string" ? JSON.parse(data.value) : data.value) : null; } catch { return null; }
}
async function schalterLesen(sb: SB): Promise<Obj> {
  const { data } = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle();
  return data && data.value && typeof data.value === "object" ? data.value : {};
}
// FONCTIONS-1 26.12 : les pièces d'un envoi (_shared/anlage.js : renvoi → stockage, empreinte vérifiée). La première qui
// manque arrête tout. Une Ablage muette ne se redemande pas avant une minute : le passage n'y perd pas son temps.
const STUMM_MS = 60_000;
let stummSeit = 0;
async function anhaengeLesen(sb: SB, lns: Obj[]): Promise<{ stand: string; anhaenge: Obj[] }> {
  if (Date.now() - stummSeit < STUMM_MS) return { stand: "stumm", anhaenge: [] };
  const anhaenge: Obj[] = [];
  for (const l of K.anhangListe(lns)) {   // M3 12.12 : LA liste des pièces, la même que montre la Vorschau complète
    const { stand, datei } = await K.anlageLesen(sb, l.datei_id);
    if (stand === "stumm") stummSeit = Date.now();
    if (stand !== "da") return { stand, anhaenge: [] };
    const pdf = K.pdfAusDatei(datei);
    if (!pdf) return { stand: "fehlt", anhaenge: [] };
    if (pdf.bytes > K.ANHANG_MAX_BYTES) return { stand: "zu_gross", anhaenge: [] };
    anhaenge.push({ name: l.name, base64: pdf.base64 });
  }
  return { stand: "da", anhaenge };
}
const ANLAGE_FEHLER: Record<string, [string, string]> = {
  fehlt: ["pdf_fehlt", "PDF fehlt."], zu_gross: ["anhang_zu_gross", "PDF zu groß."],
  unstimmig: ["pdf_unstimmig", "Das PDF im Dateispeicher ist nicht das freigegebene. Nichts wurde gesendet."],
  stumm: ["ablage_stumm", "Der Dateispeicher antwortet gerade nicht. Nichts wurde gesendet, der Versand geht von selbst raus, sobald er wieder antwortet."],
};

/** Le contexte d'un passage : projets Büro, réglages, Absender. */
async function kontext(sb: SB) {
  const projekte = ((await kvLesen(sb, "state:projekte")) as Obj[] | null) || [];
  const { data: einst } = await sb.from("ln_mail_einstellungen").select("*");
  const { data: absender } = await sb.from("ln_mail_absender").select("adresse,testmail_status,abwesend,aktiv,konto");
  const global = (einst || []).find((e: Obj) => e.projekt_key === "*") || {};
  const proEinst = new Map((einst || []).filter((e: Obj) => e.projekt_key !== "*").map((e: Obj) => [e.projekt_key, e]));
  const { data: heute } = await sb.rpc("ln_mail_absender_heute_1223");   // C2-EINSTELLEN W10 : qui est absent, qui est LN-Management ; clé AUS ou fonction absente = rien = hier
  const abs: Obj[] = K.heuteSetzen((absender || []).map((a: Obj) => ({ ...a, testmail_ok: a.testmail_status === "ok" })), heute);
  const buero = (Array.isArray(projekte) ? projekte : []).filter((p) => p && !p.archiviert && p.ln_modus === "infrago_buero");
  return { buero, global, proEinst, abs };
}
function projektSicht(p: Obj, e: Obj | undefined) {
  const anrs = Array.isArray(p.anrs) ? p.anrs.map((a: unknown) => String(a).trim()).filter(Boolean) : [];
  return { key: String(p.id), name: String(p.titel || ""), anrs, unterschriftVorFreigabe: p.unterschrift_vor_freigabe !== false, lnBuchstabe: String(p.ln_buchstabe || ""),   // M3 AUDIT C1 : le message « ohne Nummer » dit la bonne cause
    bestaetigt: !!(e && e.bestaetigt_am && !Array.isArray(e.bestaetigt_lns)),   // P5 23.12 : colonne absente ou vide = pas de oui = rien ne part tout seul
    jaLns: e && e.bestaetigt_am && Array.isArray(e.bestaetigt_lns) ? e.bestaetigt_lns : null, jaWeg: (e && e.bestaetigt_weg) || null,   // P4 23.12 : oui pour ces LN seulement ; ce qui a fait tomber un oui (déclencheurs en base)
    anummer: anrs.join(", ") || String(p.pnr || ""), baustelle: Array.isArray(p.baustellen) ? p.baustellen.join(", ") : "",
    einstellungen: e ? { zustaendig: e.zustaendig, vertretung: e.vertretung, empfaenger: { an: e.an, cc: e.cc, bcc: e.bcc },
      betreff: e.betreff, text: e.text, aktiv: e.aktiv === true } : { aktiv: false }, plan: { ...(e && e.plan) } };
}
function globalSicht(g: Obj) {
  return { empfaenger: { an: g.an, cc: g.cc, bcc: g.bcc }, betreff: g.betreff, text: g.text, plan: { ...(g.plan || {}) },
    zustaendig: g.zustaendig || null, vertretung: g.vertretung || null,   // M10-C5 D-C3-1 : « Zuständig (Standard) » / Vertretung de la portée Standard
    firma: String((g.plan && g.plan.firma) || "Josan GmbH") };
}

/** P5 23.12 : ln_mail_lns relit et découpe TOUT state:dokumente à chaque appel ; un passage la lit donc une fois, pour tous les
 *  projets et toutes les semaines. L'envoi rejuge chaque LN au serveur juste avant de partir : une lecture un peu vieille n'y change rien. */
async function lnsVorrat(sb: SB, spannen: Obj[]): Promise<Obj[]> {
  if (!spannen.length) return [];
  const lies = async (von: string, bis: string): Promise<Obj[]> => {
    const { data, error } = await sb.rpc("ln_mail_lns", { p_von: von, p_bis: bis });
    if (error) throw error;
    // l'API coupe une réponse à 1000 lignes SANS le dire : réponse pleine = la période est lue en deux moitiés
    if ((data || []).length < API_ZEILEN) return data || [];
    const tage = Math.round((Date.parse(bis) - Date.parse(von)) / 864e5);
    if (tage < 1) throw new Error("ln_mail_lns : zu viele LN an einem Tag");
    const mitte = K.tagPlus(von, Math.floor(tage / 2));
    return [...await lies(von, mitte), ...await lies(K.tagPlus(mitte, 1), bis)];
  };
  return lies(spannen.map((p) => p.von).sort()[0], spannen.map((p) => p.bis).sort().reverse()[0]);
}
/** Les LN d'un projet pour une période, avec leur état d'envoi. `vorrat` : les lignes déjà lues par ce passage. */
async function lnsDerPeriode(sb: SB, projekt: Obj, periode: Obj, bueroSichten: Obj[], abgewiesen: Obj[] = [], r1204: Obj = {}, vorrat: Obj[] | null = null) {
  const data = vorrat ? vorrat.filter((r) => String(r.tag) >= periode.von && String(r.tag) <= periode.bis) : await lnsVorrat(sb, [periode]);
  const rows = data.filter((r: Obj) => {
    const z = K.lnGehoertZuProjekt({ projekt: r.projekt, anr: r.anr, variante: r.variante }, projekt, bueroSichten);
    if (!z.ja && (z.grund === "anr_mehrdeutig" || z.grund === "variante")) abgewiesen.push({ id: r.dok_id, nummer: r.nummer, grund: z.grund });
    return z.ja;
  });
  const ids = rows.map((r: Obj) => r.dok_id);
  const vl: Obj[] = [];
  for (let i = 0; i < ids.length; i += 100) {   // P5 23.12 : par paquets (adresse trop longue sinon) ; non lu = erreur, jamais « pas encore parti »
    const { data: teil, error } = await sb.from("ln_mail_versand_ln").select("dok_id,version,erneut,versand_id,ln_mail_versand(status)").in("dok_id", ids.slice(i, i + 100));
    if (error) throw error;
    vl.push(...(teil || []));
  }
  const reserviert = new Map<string, Obj>();
  for (const v of vl) if (!v.erneut) reserviert.set(`${v.dok_id}:${v.version}`, { status: v.ln_mail_versand?.status || "laeuft", id: v.versand_id });
  return rows.map((r: Obj) => ({ id: r.dok_id, version: r.version, nummer: r.nummer, freigegeben: r.freigegeben === true,
    datei_id: r.datei_id, tag: r.tag, zustand: r.zustand, versand: reserviert.get(`${r.dok_id}:${r.version}`)?.status || null,
    versand_id: reserviert.get(`${r.dok_id}:${r.version}`)?.id || null,
    ...(r1204.baustelle ? { baustelle: r.baustelle || null } : {}) }));   // M10-C5 D-C3-6 (clé ln:mail_baustelle_1204) : Baustelle saisie par l'Einsatzleiter
}

/** M10-C5 C1-D2 : les ids des LN signés par le bureau (zone ln_management), lus au serveur ; null = lecture refusée.
 *  Partagé par l'envoi et (M3 12.12, clé ln:versand_vorschau_voll_1212) par la Vorschau complète. */
async function signiertLesen(sb: SB, lns: Obj[]): Promise<string[] | null> {
  const ids = lns.map((l: Obj) => String(l.id));
  const { data: sig, error: se } = ids.length ? await sb.rpc("ln_mail_buero_signiert", { p_dok_ids: ids }) : { data: [], error: null };
  if (se) return null;
  return (sig || []).map((x: unknown) => String(typeof x === "object" && x ? Object.values(x as Obj)[0] : x));
}

/** Envoie un lot (règle d'or rejugée par le SQL à l'ouverture ET juste avant /sendMail ; jamais de double envoi). */
async function versenden(sb: SB, env: Obj, ctx: { projekt: Obj; global: Obj; abs: Obj[]; periode: Obj; lns: Obj[];
  art: string; grund?: string | null; ich?: string | null; von?: string | null; text?: string | null; r1204?: Obj }) {
  let r1204 = ctx.r1204 || {};
  if (r1204.signaturPflicht) {   // M10-C5 C1-D2 : les LN signés par le bureau (zone ln_management), lus au serveur
    const sig = await signiertLesen(sb, ctx.lns);
    if (!sig) return { ok: false, grund: "db" };
    r1204 = { ...r1204, signiert: sig };
  }
  const v = K.versandVorbereiten({ projekt: ctx.projekt, global: ctx.global, absender: ctx.abs, lns: ctx.lns, periode: ctx.periode,
    ich: ctx.ich || null, firma: ctx.global.firma, nummer: NUMMER, textOverride: ctx.text ?? null, regeln: r1204 });
  // M10-C5 D-C3-5 (clé ln:mail_nummer_pflicht_1204) : LN sans numéro → rien ne part, cloche au LN-Management (retirée au prochain envoi réussi)
  const nrSchluessel = `nummer|${ctx.projekt.key}:${ctx.periode.schluessel}`.replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200);
  if (!v.ok && v.grund === "ohne_nummer") {
    await sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: nrSchluessel, p_titel: "LN ohne Nummer — nicht gesendet",
      p_text: `${ctx.projekt.name} · ${ctx.periode.zeitraum}: ${K.ohneNummerMeldung({ buchstabe: ctx.projekt.lnBuchstabe, anzahl: v.ohneNummer.length })}`,   // M3 AUDIT C1
      p_daten: { projekt: ctx.projekt.key, periode: ctx.periode.schluessel, lns: v.ohneNummer.slice(0, 50) } });
    log({ ereignis: "versand", ok: false, grund: "ohne_nummer", lns: v.ohneNummer.length });
    return { ok: false, grund: "ohne_nummer", ohne_nummer: v.ohneNummer.length, meldung: K.ohneNummerMeldung({ buchstabe: ctx.projekt.lnBuchstabe, anzahl: v.ohneNummer.length }) };   // M3 AUDIT C1
  }
  if (!v.ok && v.grund === "ohne_signatur") {   // M10-C5 C1-D2 (clé ln:mail_signatur_pflicht_1204)
    const sgSchluessel = `signatur|${ctx.projekt.key}:${ctx.periode.schluessel}`.replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200);
    await sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: sgSchluessel, p_titel: "LN ohne Unterschrift — nicht gesendet",
      p_text: `${ctx.projekt.name} · ${ctx.periode.zeitraum}: ${v.ohneSignatur.length} freigegebene LN ohne Unterschrift des LN-Managements — nichts wurde gesendet. Bitte unterschreiben, dann « Jetzt versenden ».`,
      p_daten: { projekt: ctx.projekt.key, periode: ctx.periode.schluessel, lns: v.ohneSignatur.slice(0, 50) } });
    log({ ereignis: "versand", ok: false, grund: "ohne_signatur", lns: v.ohneSignatur.length });
    return { ok: false, grund: "ohne_signatur", ohne_signatur: v.ohneSignatur.length };
  }
  if (!v.ok) return { ok: false, grund: v.grund };
  const a = v.auftrag;
  const schluessel = ctx.art === "erneut" ? `${a.schluessel}|erneut|${Date.now()}` : a.schluessel;
  const alle = [...a.empfaenger.an, ...a.empfaenger.cc, ...a.empfaenger.bcc];
  const hashes = await Promise.all(alle.map((x: string) => K.adresseHash(x)));
  // Une reprise (ou un « Erneut senden ») lit ses pièces AVANT d'ouvrir l'essai : tant que l'Ablage se tait, l'envoi attend
  // et aucun de ses 6 essais n'est compté. Un premier envoi s'ouvre d'abord : c'est sa ligne qui le fait reprendre.
  const wartetSchon = ctx.lns.length > 0 && ctx.lns.every((l: Obj) => l.versand === "fehler");
  let teile = wartetSchon || ctx.art === "erneut" ? await anhaengeLesen(sb, a.lns) : null;
  if (teile && teile.stand === "stumm") {
    log({ ereignis: "versand", ok: false, grund: "ablage", wartet: wartetSchon });
    return { ok: false, grund: wartetSchon ? "ablage" : "ablage_erneut" };
  }
  const { data: b, error: be } = await sb.rpc("ln_mail_versand_beginnen", { p_projekt_key: ctx.projekt.key,
    p_periode_schluessel: ctx.periode.schluessel, p_von: ctx.periode.von, p_bis: ctx.periode.bis, p_inhalt: schluessel,
    p_art: ctx.art, p_grund: ctx.grund || null, p_absender: a.absender, p_empfaenger_anzahl: alle.length,
    p_lns: a.lns.map((l: Obj) => ({ dok_id: l.id, version: l.version, nummer: l.nummer || null, datei_id: l.datei_id })),
    p_ausgeloest_von: ctx.von || null, p_empfaenger_hash: hashes });
  if (be) return { ok: false, grund: be.code === "22023" ? "nicht_freigegeben" : be.code === "23505" ? "schon_gesendet" : be.code === "55000" ? "aus" : "db" };
  if (!b.neu) return { ok: true, versand_id: b.id, schon: true, status: b.status };
  const absender = b.wieder && b.absender ? b.absender : a.absender;   // une reprise part de la MÊME boîte (on y cherche l'envoi)
  const glocke = (text: string, titel = "LN-Versand fehlgeschlagen") => sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: String(b.id), p_titel: titel,
    p_text: `${ctx.projekt.name} · ${ctx.periode.zeitraum}: ${text}`, p_daten: { versand_id: b.id, projekt: ctx.projekt.key, periode: ctx.periode.schluessel } });
  const fertig = async (ok: boolean, r: Obj) => { await sb.rpc("ln_mail_versand_ergebnis", { p_id: b.id, p_ok: ok,
    p_message_id: r.message_id || null, p_internet_message_id: r.internet_message_id || null,
    p_conversation_id: r.conversation_id || null, p_fehler: r.fehler || null }); };
  teile = teile || await anhaengeLesen(sb, a.lns);
  if (teile.stand !== "da") {
    const [fehler, satz] = ANLAGE_FEHLER[teile.stand];
    await fertig(false, { fehler });
    await glocke(satz, teile.stand === "stumm" ? "LN-Versand wartet" : undefined);
    log({ ereignis: "versand", versand_id: b.id, ok: false, fehler });
    return { ok: false, grund: teile.stand === "stumm" ? "ablage" : "pdf", versand_id: b.id };
  }
  const anhaenge = teile.anhaenge;
  const t = await K.graphToken(env, fetch);
  if (!t.ok) { await fertig(false, { fehler: t.fehler }); if (r1204.mailRegeln && t.fehler !== "nicht_eingerichtet") await glocke(`Anmeldung bei Microsoft fehlgeschlagen (${t.fehler}). Im LN-Versand « Erneut senden ».`); return { ok: false, grund: t.fehler === "nicht_eingerichtet" ? "nicht_eingerichtet" : "token", versand_id: b.id }; }
  const r = await K.versandAusfuehren({ token: t.token, fetchFn: fetch, absender, betreff: a.betreff, text: a.text, empfaenger: a.empfaenger,
    anhaenge, marke: b.marke, kopf: a.lns.map((l: Obj) => `${l.id}:${l.version}`).join(","), wieder: !!b.wieder,
    internetMessageId: b.internet_message_id || null,
    pruefen: async () => { const { data: ok } = await sb.rpc("ln_mail_freigabe_pruefen", { p_id: b.id }); return ok === true; } });
  if (r.abgebrochen) {   // ln_mail_freigabe_pruefen a déjà posé « fehler / nicht_mehr_freigegeben »
    await glocke("Ein LN ist nicht mehr freigegeben — nichts wurde gesendet.");
    log({ ereignis: "versand", versand_id: b.id, ok: false, fehler: r.fehler });
    return { ok: false, grund: "nicht_freigegeben", versand_id: b.id };
  }
  await fertig(r.ok, r);
  if (r.ok && a.absender_grund === "ln_management") await sb.rpc("ln_mail_glocke", { p_art: "erinnerung", p_schluessel: `ersatz|${b.id}`, p_titel: "LN-Versand in Vertretung",   // W10 : l'app le dit
    p_text: `${ctx.projekt.name} · ${ctx.periode.zeitraum}: Die zuständige Adresse ist abwesend, darum ging der Versand vom LN-Management raus. Antworten kommen in dieses Postfach.`,
    p_daten: { versand_id: b.id, projekt: ctx.projekt.key, periode: ctx.periode.schluessel } });
  if (r.ok) await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: String(b.id) });
  const wartet: [string, string, string[]][] = [["ohne_nummer", nrSchluessel, v.ohneNummer || []], ["ohne_signatur", `signatur|${ctx.projekt.key}:${ctx.periode.schluessel}`.replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200), v.ohneSignatur || []]];
  if (r.ok) for (const [grund, s, ids] of wartet) if (ids.length) await sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: s, p_titel: grund === "ohne_nummer" ? "LN ohne Nummer — wartet noch" : "LN ohne Unterschrift — wartet noch",   // clé ln:mail_einzeln_1223
    p_text: `${ctx.projekt.name} · ${ctx.periode.zeitraum}: ${K.wartetMeldung(ids.length, grund)}`, p_daten: { projekt: ctx.projekt.key, periode: ctx.periode.schluessel, lns: ids.slice(0, 50) } });
  if (r.ok && r1204.nummerPflicht && !(v.ohneNummer || []).length) await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: nrSchluessel });
  if (r.ok && r1204.signaturPflicht && !(v.ohneSignatur || []).length) await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: `signatur|${ctx.projekt.key}:${ctx.periode.schluessel}`.replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200) });
  if (r.ok && r1204.verlauf) {   // M10-C5 D-C3-10 (clé ln:mail_verlauf_1204) : Verlauf de l'app ET du document LN ; un échec de trace ne défait pas l'envoi, il se dit
    const { data: spur, error: se } = await sb.rpc("ln_mail_verlauf_eintragen", { p_versand_id: b.id });
    log({ ereignis: "verlauf", versand_id: b.id, ok: !se && !!spur?.ok, dokumente: spur?.dokumente ?? null, code: se?.code || null });
  }
  if (!r.ok) await glocke(`Versand fehlgeschlagen (${r.fehler}). Im LN-Versand « Erneut senden ».`);
  log({ ereignis: "versand", versand_id: b.id, ok: r.ok, wiedergefunden: !!r.wiedergefunden, lns: a.lns.length, empfaenger: alle.length, fehler: r.ok ? null : r.fehler });
  return r.ok ? { ok: true, versand_id: b.id, lns: a.lns.length, wiedergefunden: !!r.wiedergefunden } : { ok: false, grund: r.klasse, fehler: r.fehler, versand_id: b.id };
}

/** Les ids d'un envoi parti sans ids relus (Graph lent) : relus par la marque au passage suivant. */
async function idsNachholen(sb: SB, token: string) {
  const { data } = await sb.from("ln_mail_versand").select("id,absender,marke").eq("status", "gesendet").is("conversation_id", null).not("marke", "is", null).limit(20);
  for (const v of data || []) {
    const f = await K.graphGesendetFinden({ token, absender: v.absender, marke: v.marke, fetchFn: fetch });
    const g = f.ok && f.gefunden ? f.gefunden : (await K.graphGesendetFinden({ token, absender: v.absender, marke: `${v.marke}-t1`, fetchFn: fetch })).gefunden;
    if (g) await sb.rpc("ln_mail_versand_ids_setzen", { p_id: v.id, p_message_id: g.message_id, p_internet_message_id: g.internet_message_id, p_conversation_id: g.conversation_id });
  }
}

/** La cloche « wartet auf eine Bestätigung » d'un projet, au Termin d'une période. */
const jaSchluessel = (projektKey: string, periode: string) => `ja|${projektKey}:${periode}`.replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200);
/** Un envoi de cette période est-il vraiment parti ? */
async function gesendetIn(sb: SB, projektKey: string, periode: string): Promise<number> {
  const { count } = await sb.from("ln_mail_versand").select("id", { count: "exact", head: true })
    .eq("projekt_key", projektKey).eq("periode_schluessel", periode).eq("status", "gesendet");
  return Number(count) || 0;
}

/** P5 23.12 — L'état de chaque projet Büro (actif ou non), avec le code même de l'envoi. Lecture seule, aucun appel Microsoft. */
async function lageLesen(sb: SB, env: Obj, r1204: Obj, nurKey: string | null = null) {
  // l'empreinte des réglages d'abord : changés entre les deux lectures, le oui est refusé, jamais donné pour autre chose que ce qui est montré
  const { data: staende } = await sb.rpc("ln_mail_ja_staende");
  const { buero, global: g, proEinst, abs } = await kontext(sb);
  const global = globalSicht(g); const jetzt = new Date();
  const sichten = buero.map((x) => projektSicht(x, proEinst.get(String(x.id)) as Obj | undefined));
  const out: Obj[] = [];
  // une seule lecture : un an, pour montrer aussi ce que le tic ne regarde plus
  const vorrat = await lnsVorrat(sb, [{ von: K.tagPlus(K.berlin(jetzt).datum, -365), bis: K.berlin(jetzt).datum }]);
  for (const projekt of sichten) {
    if (nurKey && projekt.key !== nurKey) continue;
    const plan = K.planNormal({ ...global.plan, ...projekt.plan });
    // en pause ou manuel, il n'y a pas de Termin : on regarde les mêmes semaines que l'envoi manuel
    const liste = K.periodenListe({ ...plan, pausiert: false, rhythmus: plan.rhythmus === "manuell" ? "woechentlich" : plan.rhythmus }, jetzt, LOOKBACK_PERIODEN);
    const { data: marken } = await sb.from("ln_mail_termin_lauf").select("periode_schluessel,art").eq("projekt_key", projekt.key);
    const marke = new Map((marken || []).map((m: Obj) => [m.periode_schluessel, m.art]));
    const abgewiesen: Obj[] = [];
    const alle = await lnsDerPeriode(sb, projekt, { von: liste[liste.length - 1].von, bis: liste[0].bis }, sichten, abgewiesen, r1204, vorrat);
    const alt = (await lnsDerPeriode(sb, projekt, { von: "0000", bis: K.tagPlus(liste[liste.length - 1].von, -1) }, sichten, [], r1204, vorrat)).filter((l: Obj) => l.freigegeben && !l.versand);
    const { data: weg } = await sb.from("ln_mail_versand").select("periode_schluessel").eq("projekt_key", projekt.key).eq("status", "gesendet");
    const perioden = liste.map((periode: Obj, i: number) => ({ periode, marke: marke.get(periode.schluessel) || null,
      gesendet: (weg || []).filter((v: Obj) => v.periode_schluessel === periode.schluessel).length,
      lns: alle.filter((l: Obj) => l.tag >= periode.von && l.tag <= periode.bis), abgewiesen: i === 0 ? abgewiesen : [] }));
    for (const s of [...new Set(alt.map((l: Obj) => K.periodeVonTag(l.tag, plan.periode).schluessel))].sort().reverse()) {   // LN prêts, trop anciens pour le tic : montrés, jamais envoyés tout seuls
      const lns = alt.filter((l: Obj) => K.periodeVonTag(l.tag, plan.periode).schluessel === s);
      perioden.push({ periode: K.periodeVonTag(lns[0].tag, plan.periode), marke: marke.get(s) || null, gesendet: 0, lns, abgewiesen: [], alt: true } as Obj as typeof perioden[0]);
    }
    const signiert = r1204.signaturPflicht ? await signiertLesen(sb, [...alle, ...alt].filter((l: Obj) => l.freigegeben && !l.versand)) : null;
    out.push({ ...K.projektLage({ projekt, global, absender: abs, perioden, signiert, regeln: r1204, eingerichtet: K.graphBereit(env), jetzt }),
      stand: (staende || []).find((x: Obj) => x.projekt_key === projekt.key)?.stand || null });
  }
  return out;
}

/** Le passage du tic : chaque projet Büro actif. Période 0 (dernier Termin, manqué depuis MOINS d'une période) :
 *  traitée une fois, rattrapée toute seule. Périodes plus anciennes : compléments seulement si leur Termin a eu lieu ;
 *  un Termin manqué au-delà → « Versand nachholen? » (cloche), rien ne part. Reprises d'échecs, cloches, rappels. */
async function faellig(sb: SB, env: Obj, r1204: Obj = {}) {
  const { buero, global: g, proEinst, abs } = await kontext(sb);
  const global = globalSicht(g);
  const jetzt = new Date();
  const out: Obj[] = [];
  // revue M3 n°4 : un envoi resté « laeuft » > 15 min → « fehler » + cloche ; sa reprise cherche d'abord dans « Gesendete Elemente »
  const { data: haengend } = await sb.rpc("ln_mail_haengende_aufraeumen");
  for (const id of haengend || []) {
    await sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: String(id), p_titel: "LN-Versand unterbrochen",
      p_text: "Ein Versand blieb über 15 Minuten ohne Ergebnis. Er wird erst nach Prüfung der « Gesendeten Elemente » wiederholt.", p_daten: { versand_id: id } });
  }
  const bueroSichten = buero.map((x) => projektSicht(x, proEinst.get(String(x.id)) as Obj | undefined));
  const vorrat = await lnsVorrat(sb, bueroSichten.filter((p) => p.einstellungen.aktiv).flatMap((p) => K.periodenListe(K.planNormal({ ...global.plan, ...p.plan }), jetzt, LOOKBACK_PERIODEN)));
  for (const p of buero) {
    const projekt = projektSicht(p, proEinst.get(String(p.id)) as Obj | undefined);
    if (!projekt.einstellungen.aktiv) continue;
    let wartetAufJa = 0;
    const plan = K.planNormal({ ...global.plan, ...projekt.plan });
    const perioden = K.periodenListe(plan, jetzt, LOOKBACK_PERIODEN);
    const { data: marken } = await sb.from("ln_mail_termin_lauf").select("periode_schluessel,art").eq("projekt_key", projekt.key);
    const marke = new Map((marken || []).map((m: Obj) => [m.periode_schluessel, m.art]));
    let terminLauf = false;
    const alleLns: Obj[] = [];
    for (const [i, periode] of perioden.entries()) {
      const abgewiesen: Obj[] = [];
      const lns = await lnsDerPeriode(sb, projekt, periode, bueroSichten, abgewiesen, r1204, vorrat);
      if (abgewiesen.length) out.push({ projekt: projekt.key, periode: periode.schluessel, abgewiesen });
      alleLns.push(...lns);
      // reprise d'un envoi en échec : son contenu exact (même empreinte), au plus 6 essais
      for (const vid of [...new Set(lns.filter((l: Obj) => l.versand === "fehler").map((l: Obj) => l.versand_id))]) {
        const { data: vk } = await sb.from("ln_mail_versand").select("art,versuche").eq("id", vid).maybeSingle();
        if (!vk || vk.versuche >= 6) continue;
        if (!K.darfAlleine(projekt, vk.art, lns.filter((l: Obj) => l.versand_id === vid))) { wartetAufJa += lns.filter((l: Obj) => l.versand_id === vid).length; continue; }   // P5 23.12
        // M10-C5 D-C3-4 (clé ln:mail_regeln_1204, M40-CB ; AUS = hier) : un « Erneut senden » RÉUSSI de chaque LN de cet envoi l'a remplacé — pas de reprise (sinon le LN part deux fois)
        if (r1204.mailRegeln) {
          const teil = lns.filter((l: Obj) => l.versand_id === vid);
          const { data: ern } = await sb.from("ln_mail_versand_ln").select("dok_id,version,ln_mail_versand(status)").eq("erneut", true).in("dok_id", teil.map((l: Obj) => l.id));
          const ersetzt = new Set((ern || []).filter((x: Obj) => x.ln_mail_versand?.status === "gesendet").map((x: Obj) => `${x.dok_id}:${x.version}`));
          if (teil.length && teil.every((l: Obj) => ersetzt.has(`${l.id}:${l.version}`))) { await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: String(vid) }); continue; }
        }
        out.push({ projekt: projekt.key, periode: periode.schluessel, reprise: vid,
          ...(await versenden(sb, env, { projekt, global, abs, periode, lns: lns.filter((l: Obj) => l.versand_id === vid), art: vk.art, r1204: { ...r1204, einzeln: false } })) });   // une reprise garde son contenu exact : jamais une partie
      }
      const offen = lns.filter((l: Obj) => l.freigegeben && !l.versand);
      const { count } = await sb.from("ln_mail_versand").select("id", { count: "exact", head: true })
        .eq("projekt_key", projekt.key).eq("periode_schluessel", periode.schluessel);
      const e = K.periodeEntscheiden({ index: i, marke: marke.get(periode.schluessel) || null, offen: offen.length,
        nachtrag: plan.nachtrag, terminLauf, schonVersand: !!count });
      const frei = offen.filter((l: Obj) => K.jaGilt(projekt, l));   // P4 23.12 : un oui « pour cette liste » n'emmène pas les LN arrivés après lui
      const markieren = async () => { if (e.markieren) await sb.rpc("ln_mail_termin_markieren", { p_projekt_key: projekt.key, p_periode: periode.schluessel, p_art: e.markieren }); };
      const geht = e.senden && frei.length > 0;
      if (!geht) await markieren();   // sinon après l'envoi (26.12) : la base muette avant l'ouverture de sa ligne ne fait pas perdre le Termin
      if (e.terminLauf) terminLauf = true;
      const glSchluessel = `${projekt.key}:${periode.schluessel}`.replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200);
      if (e.nachholenGlocke) {
        await sb.rpc("ln_mail_glocke", { p_art: "nachholen", p_schluessel: glSchluessel, p_titel: "LN-Versand nachholen?",
          p_text: `${projekt.name} · ${periode.zeitraum} (KW ${periode.kw}): ${offen.length} freigegebene LN wurden nicht versendet, der Termin ist verpasst. Im LN-Versand « Jetzt senden » oder warten.`,
          p_daten: { projekt: projekt.key, periode: periode.schluessel, von: periode.von } });
        continue;
      }
      if (e.senden && frei.length < offen.length) {   // P5 23.12 : personne n'a encore vu et confirmé — rien ne part, on le dit
        out.push({ projekt: projekt.key, periode: periode.schluessel, ok: false, grund: "bestaetigung" });
      }
      if (geht) {
        const r = await versenden(sb, env, { projekt, global, abs, periode, lns: frei, art: e.art, r1204 });
        if (r.ok || r.grund !== "db") await markieren();
        out.push({ projekt: projekt.key, periode: periode.schluessel, ...r });
        // M10-C5 D-C3-2 (clé ln:mail_regeln_1204, M40-CB ; AUS = hier) : un réglage manquant ne fait plus échouer le Termin en silence — cloche au LN-Management, retirée au prochain envoi réussi
        const einstSchluessel = `einst|${glSchluessel}`.slice(0, 200);
        if (r1204.mailRegeln) {
          if (!r.ok && (r.grund === "kein_absender" || r.grund === "keine_empfaenger"))
            await sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: einstSchluessel, p_titel: "LN-Versand nicht möglich",
              p_text: `${projekt.name} · ${periode.zeitraum}: ${MELDUNG[r.grund]} ${frei.length} freigegebene LN warten. Einstellungen im LN-Versand prüfen, dann « Jetzt versenden ».`,
              p_daten: { projekt: projekt.key, periode: periode.schluessel, grund: r.grund } });
          else if (r.ok) await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: einstSchluessel });
        }
      }
      if (!projekt.bestaetigt && (e.markieren === "gelaufen" || ["gelaufen", "nachgeholt"].includes(String(marke.get(periode.schluessel) || "")))) wartetAufJa += offen.length - frei.length;   // P5 23.12 : à chaque passage, pas seulement au Termin
      // LN pas encore freigegeben d'une période dont le Termin a eu lieu : cloche « fehlt » (mise à jour), retirée quand plus rien ne manque
      const m = marke.get(periode.schluessel) || e.markieren;
      if (m === "gelaufen" || m === "nachgeholt") {
        const fehlend = lns.filter((l: Obj) => !l.freigegeben && !l.versand && !["abgelehnt", "archiviert"].includes(String(l.zustand || "")));
        if (fehlend.length) await sb.rpc("ln_mail_glocke", { p_art: "fehlt", p_schluessel: glSchluessel, p_titel: "LN noch nicht freigegeben",
          p_text: `${projekt.name}: ${fehlend.length} LN der KW ${periode.kw} noch nicht freigegeben — ${await gesendetIn(sb, projekt.key, periode.schluessel) ? "versendet wurden nur die freigegebenen" : "für diese KW wurde noch nichts versendet"}. Nach der Freigabe gehen sie ${plan.nachtrag === "sofort" ? "sofort" : "zum nächsten Termin"} raus.`,
          p_daten: { projekt: projekt.key, periode: periode.schluessel, anzahl: fehlend.length } });
        else await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehlt", p_schluessel: glSchluessel });
      }
    }
    // P5 23.12 : une cloche par projet et par Termin tant que des LN attendent le oui d'une personne (retirée par « bestaetigen »)
    if (!projekt.bestaetigt && perioden.length) {
      if (wartetAufJa) await sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: jaSchluessel(projekt.key, perioden[0].schluessel), p_titel: "LN-Versand wartet auf eine Bestätigung",
        p_text: `${projekt.name}: ${wartetAufJa} freigegebene LN sind bereit und wurden nicht gesendet. ${K.wegSatz(projekt.jaWeg)} Im LN-Versand die Liste ansehen und bestätigen.`.replace(/ {2,}/g, " "),
        p_daten: { projekt: projekt.key, anzahl: wartetAufJa } });
      else await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: jaSchluessel(projekt.key, perioden[0].schluessel) });
      if (perioden[1]) await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: jaSchluessel(projekt.key, perioden[1].schluessel) });
    }
    // rappel : pas de retour signé après N jours ouvrés (envois des périodes regardées)
    const { data: gesendet } = await sb.from("ln_mail_versand").select("id,gesendet_am,periode_von,periode_bis")
      .eq("projekt_key", projekt.key).eq("status", "gesendet");
    for (const v of gesendet || []) {
      const { data: vl } = await sb.from("ln_mail_versand_ln").select("dok_id,nummer").eq("versand_id", v.id);
      const ids = (vl || []).map((x: Obj) => x.dok_id);
      if (!ids.length) continue;
      const { data: ein } = await sb.from("ln_mail_eingang").select("dok_id").eq("status", "bestaetigt").in("dok_id", ids);
      const fertig = new Set((ein || []).map((x: Obj) => x.dok_id));
      for (const l of alleLns) if (ids.includes(l.id) && l.zustand === "unterschrieben") fertig.add(l.id);
      const offenRueck = (vl || []).filter((x: Obj) => !fertig.has(x.dok_id));
      if (!offenRueck.length) { await sb.rpc("ln_mail_glocke_zurueck", { p_art: "erinnerung", p_schluessel: String(v.id) }); continue; }
      if (K.erinnerungFaellig(v.gesendet_am, jetzt, plan.erinnerung_tage)) {
        await sb.rpc("ln_mail_glocke", { p_art: "erinnerung", p_schluessel: String(v.id), p_titel: "Unterschrift Bauüberwacher fehlt",
          p_text: `${projekt.name}: seit ${plan.erinnerung_tage} Werktagen kein unterschriebener Rücklauf für ${offenRueck.map((x: Obj) => x.nummer || "LN").join(", ")}. Im LN-Versand « Erneut senden ».`,
          p_daten: { versand_id: v.id, projekt: projekt.key, offen: offenRueck.length } });
      }
    }
  }
  return out;
}

/** Lecture des retours dans les boîtes d'envoi (Mail.Read). Rattachement PROPOSÉ ; la reprise est humaine. */
async function eingangLesen(sb: SB, env: Obj) {
  const t = await K.graphToken(env, fetch);
  if (!t.ok) return { ok: false, grund: t.fehler };
  const { data: abs } = await sb.from("ln_mail_absender").select("adresse").eq("aktiv", true).eq("testmail_status", "ok");
  const { data: konv } = await sb.from("ln_mail_versand").select("id,conversation_id,absender,gesendet_am,empfaenger_hash").eq("status", "gesendet");
  const bekannt = new Set((konv || []).filter((k: Obj) => k.conversation_id).map((k: Obj) => k.conversation_id));
  let neu = 0;
  const abgelehnt = { typ: 0, zu_gross: 0, zu_viele: 0 }; let ohnePdf = 0;
  const boxen: Obj[] = [];
  for (const { adresse } of abs || []) {
    // seulement les boîtes qui ont déjà envoyé, et seulement après leur PREMIER envoi ; un curseur PAR boîte (revue M3 n°2)
    const erste = (konv || []).filter((k: Obj) => k.absender === adresse && k.gesendet_am).map((k: Obj) => k.gesendet_am).sort()[0];
    if (!erste) continue;
    const { data: cursor } = await sb.rpc("ln_mail_eingang_seit", { p_postfach: adresse, p_neu: null });
    const ab = cursor && cursor > erste ? cursor : erste;
    const pf = await K.graphPosteingang({ token: t.token, postfach: adresse, seit: new Date(ab).toISOString(), fetchFn: fetch });
    if (!pf.ok) { boxen.push({ ok: false, fehler: pf.fehler }); continue; }
    let max = ab; let heil = pf.vollstaendig;
    for (const n of pf.nachrichten) {
      const p = K.rueckmeldungPruefen(n, bekannt, NUMMER.parse);
      if (p.treffer) {
        const vk = (konv || []).find((k: Obj) => k.conversation_id === p.conversation_id);
        const { data: vlns } = vk ? await sb.from("ln_mail_versand_ln").select("dok_id,nummer,versand_id").eq("versand_id", vk.id)
          : p.nummern.length ? await sb.from("ln_mail_versand_ln").select("dok_id,nummer,versand_id").in("nummer", p.nummern) : { data: [] };
        const versandLns = (vlns || []).map((x: Obj) => ({ id: x.dok_id, nummer: x.nummer }));
        // « Absender unbekannt » : l'expéditeur n'est pas parmi les destinataires de l'envoi d'origine (marque, sans blocage)
        const urIds = new Set((vlns || []).map((x: Obj) => x.versand_id));
        const urHashes = new Set((konv || []).filter((k: Obj) => urIds.has(k.id)).flatMap((k: Obj) => k.empfaenger_hash || []));
        const von = n.from && n.from.emailAddress && n.from.emailAddress.address;
        const unbekannt = !von || !urHashes.has(await K.adresseHash(von));
        const an = await K.graphAnhaenge({ token: t.token, postfach: adresse, messageId: n.id, fetchFn: fetch });
        if (!an.ok) { heil = false; break; }   // le curseur n'avance pas au-delà d'un message non lu
        const wahl = K.pdfAnhaengeAuswahl(an.anhaenge);
        for (const k of Object.keys(abgelehnt) as (keyof typeof abgelehnt)[]) abgelehnt[k] += wahl.abgelehnt[k];
        // P5 23.12 : une réponse à un envoi connu, avec pièce mais sans PDF lisible (photo, trop gros) : dite, plus jetée en silence
        if (!wahl.behalten.length && p.via === "konversation") {
          ohnePdf += 1;
          await sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: `antwort|${await K.adresseHash(n.id)}`, p_titel: "Antwort auf LN-Versand ohne PDF",
            p_text: `Zu ${p.nummern.join(", ") || versandLns.map((l: Obj) => l.nummer || "LN").slice(0, 5).join(", ") || "einem LN"} kam eine Antwort mit Anhang, aber ohne lesbares PDF (z. B. Foto oder zu groß). Bitte im Absender-Postfach ansehen und den LN dort zuordnen.`,
            p_daten: { versand_id: vk ? vk.id : null } });
        }
        let fehler = false;
        for (const a of wahl.behalten) {
          const z = K.anhangZuordnen(a, { nummern: p.nummern, versandLns });
          const { data: id, error } = await sb.rpc("ln_mail_eingang_ablegen", { p_postfach: adresse, p_graph_id: n.id,
            p_anhang_name: String(a.name).slice(0, 255), p_inhalt: a.contentBytes, p_conversation_id: p.conversation_id,
            p_nummern: p.nummern, p_dok_id: z && z.ln_id ? z.ln_id : null, p_via: z ? z.via : p.via,
            p_empfangen_am: n.receivedDateTime || null, p_absender_unbekannt: unbekannt });
          if (error) fehler = true; else if (id) neu += 1;
        }
        if (fehler) { heil = false; break; }
      }
      if (n.receivedDateTime && n.receivedDateTime > max) max = n.receivedDateTime;
    }
    // le curseur avance jusqu'au dernier message traité ; une page manquante (pagination coupée) le laisse au dernier lu
    if (max !== ab) await sb.rpc("ln_mail_eingang_seit", { p_postfach: adresse, p_neu: max });
    boxen.push(heil ? { ok: true } : { ok: false, fehler: pf.vollstaendig ? "anhang_nicht_gelesen" : "postfach_nicht_fertig" });
  }
  log({ ereignis: "eingang", ok: boxen.every((x) => x.ok), boxen: boxen.length, neu, abgelehnt });
  return { ok: boxen.every((x) => x.ok), neu, abgelehnt, ohne_pdf: ohnePdf, boxen: boxen.length, fehler: (boxen.find((x) => x.fehler) || {}).fehler || null };
}

const MELDUNG: Record<string, string> = {
  aus: "E-Mail-Versand ist ausgeschaltet.",
  nicht_eingerichtet: "E-Mail-Versand nicht eingerichtet.",
  nicht_freigegeben: "Nur freigegebene Leistungsnachweise werden versendet.",
  kein_absender: "Kein Absender bereit (Testmail fehlt oder abwesend).",
  keine_empfaenger: "Keine Empfänger eingetragen.",
  berechtigung: "Diese Adresse ist für den Versand nicht freigegeben.",
  unvollstaendig: "Erst die fehlenden Einstellungen ergänzen, dann bestätigen.",   // P5 23.12
  stand_geaendert: "Empfänger, Absender oder Termin haben sich geändert. Bitte neu ansehen und dann bestätigen.",   // P4 23.12
  liste_geaendert: "Die Liste hat sich geändert. Bitte neu ansehen und dann bestätigen.",
  nicht_gespeichert: "Die Bestätigung wurde nicht gespeichert.",
  pdf: "Ein PDF fehlt, ist zu groß oder ist nicht das freigegebene. Nichts wurde gesendet.",
  ablage: "Der Dateispeicher antwortet gerade nicht. Nichts wurde gesendet, der Versand geht von selbst raus, sobald er wieder antwortet.",
  ablage_erneut: "Der Dateispeicher antwortet gerade nicht. Nichts wurde gesendet. Bitte in ein paar Minuten noch einmal « Erneut senden ».",
  nichts: "Keine freigegebenen Leistungsnachweise in diesem Zeitraum.",
  text_zu_lang: "Der Text ist zu lang (höchstens 8000 Zeichen).",
  ohne_signatur: "Nicht gesendet: freigegebene LN ohne Unterschrift des LN-Managements. Bitte zuerst unterschreiben.",   // M10-C5 C1-D2
  ohne_nummer: "Nicht gesendet: freigegebene LN ohne Nummer (F/K/L/M). Bitte im Projekt den LN-Buchstaben setzen — das LN-Management ist benachrichtigt.",   // M10-C5 D-C3-5
  anr_mehrdeutig: "Diese A-Nummer gehört zu mehreren Büro-Projekten — LN ohne Projektzuordnung werden nicht versendet.",
};

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { status: ursprungErlaubt(origin) ? 200 : 403, headers: cors(origin) });
  const antworten = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", ...cors(origin) } });
  if (req.method !== "POST") return antworten({ fehler: "methode" }, 405);
  const url = Deno.env.get("SUPABASE_URL") || ""; const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!url || !key) return antworten({ fehler: "env" }, 500);
  const sb = createClient(url, key, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
  const env = { MS_TENANT_ID: Deno.env.get("MS_TENANT_ID") || "", MS_CLIENT_ID: Deno.env.get("MS_CLIENT_ID") || "",
    MS_CLIENT_SECRET: Deno.env.get("MS_CLIENT_SECRET") || "" };
  const gelesen = await koerperLesen(req, KOERPER_MAX);
  if (gelesen.zuGross) return antworten({ ok: false, grund: "zu_gross", meldung: "Die Anfrage ist zu groß." }, 413);
  const body = gelesen.wert;
  const b: Obj = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const aktion = String(b.aktion || "");
  try {
    const kopf = req.headers.get("authorization") || "";
    let dienst = gleich(kopf, `Bearer ${key}`);
    // 04.12 (M3) : le tic peut aussi prouver par l'aléa né dans la base (Vault ln_mail_schluessel), vérifié PAR la base ;
    // seulement pour « faellig », jamais journalisé, jamais rendu
    if (!dienst && aktion === "faellig" && /^Bearer [A-Za-z0-9_-]{32,200}$/.test(kopf)) {
      const ok = await sb.rpc("ln_mail_dienst_ok", { p_schluessel: kopf.slice(7) });
      dienst = !ok.error && ok.data === true;
    }
    let uid: string | null = null; let ich: string | null = null;
    if (!dienst) {
      const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
      if (!jwt) return antworten({ ok: false, grund: "anmeldung" }, 401);
      const { data: u, error } = await sb.auth.getUser(jwt);
      if (error || !u?.user) return antworten({ ok: false, grund: "anmeldung" }, 401);
      if (!(await drosselErlaubt(sb, u.user.id, "ln_mail", 200, zaehler, Date.now(), FENSTER_MS)))
        return antworten({ ok: false, grund: "zu_viele_anfragen", meldung: "Zu viele Anfragen. Bitte einige Minuten warten." }, 429);
      const r = await sb.rpc("hat_recht_fuer", { p_uid: u.user.id, p_recht: "sonder.ln_mail_senden" });   // gesperrtes Konto : rollen_von gibt keine Rolle, also nein
      if (r.error || r.data !== true) return antworten({ ok: false, grund: "recht" }, 403);
      uid = u.user.id; ich = String(u.user.email || "").toLowerCase() || null;
    } else if (aktion !== "faellig") return antworten({ ok: false, grund: "aktion" }, 400);
    if (!dienst && aktion === "faellig") return antworten({ ok: false, grund: "recht" }, 403);   // revue M3 n°1 : réservé au service
    if (b.text != null && (typeof b.text !== "string" || b.text.length > K.TEXT_MAX)) return antworten({ ok: false, grund: "text_zu_lang", meldung: MELDUNG.text_zu_lang }, 400);
    const sw = await schalterLesen(sb);
    if (sw[K.SCHALTER] !== "an") return antworten({ ok: false, grund: "aus", meldung: MELDUNG.aus });
    const r1204 = K.regeln1204(sw);   // M10-C5 : D-C3-5/6/10, chacune sous sa clé (AUS = hier) ; M40-CB : D-C3-1/2/3/4/7 sous ln:mail_regeln_1204
    const bereit = K.graphBereit(env);
    if (aktion === "faellig") {
      if (!bereit) { await sb.rpc("ln_mail_lauf_ergebnis", { p_ergebnis: { ok: false, grund: "nicht_eingerichtet" } }); return antworten({ ok: false, grund: "nicht_eingerichtet", meldung: MELDUNG.nicht_eingerichtet }); }
      const versand = await faellig(sb, env, r1204);
      const tk = await K.graphToken(env, fetch);
      if (tk.ok) await idsNachholen(sb, tk.token);
      const eingang = await eingangLesen(sb, env);
      await sb.rpc("ln_mail_lauf_ergebnis", { p_ergebnis: K.laufErgebnis(versand, eingang) });   // P5 23.12 : « 200 » ne dit rien, ceci si
      return antworten({ ok: true, versand, eingang });
    }
    if (aktion === "testmail") {
      const adresse = String(b.adresse || "").toLowerCase();
      const { data: a } = await sb.from("ln_mail_absender").select("adresse").eq("adresse", adresse).maybeSingle();
      if (!a) return antworten({ ok: false, grund: "unbekannt" }, 404);
      if (!bereit) return antworten({ ok: false, grund: "nicht_eingerichtet", meldung: MELDUNG.nicht_eingerichtet });
      const t = await K.graphToken(env, fetch);
      const r = t.ok ? await K.graphTestmail({ token: t.token, absender: adresse, fetchFn: fetch }) : { ok: false, fehler: t.fehler, klasse: "berechtigung" };
      if (!r1204.mailRegeln || r.ok || r.klasse !== "voruebergehend") await sb.rpc("ln_mail_testmail_ergebnis", { p_adresse: adresse, p_ok: r.ok, p_fehler: r.ok ? null : r.fehler });   // M10-C5 D-C3-7 (clé ln:mail_regeln_1204, M40-CB ; AUS = hier) : une panne passagère (429/5xx/réseau) ne change pas l'état de l'adresse
      return antworten(r.ok ? { ok: true } : { ok: false, grund: r.klasse, meldung: r.klasse === "berechtigung" || r.klasse === "postfach" ? MELDUNG.berechtigung : `Fehler ${r.fehler}` });
    }
    if (aktion === "lage") {   // P5 23.12 : lecture seule
      const { data: uhr } = await sb.from("ln_mail_uhr").select("*").eq("id", 1).maybeSingle();
      const { count } = await sb.from("ln_mail_versand").select("id", { count: "exact", head: true }).eq("status", "gesendet");
      return antworten({ ok: true, projekte: await lageLesen(sb, env, r1204), gesendet_gesamt: Number(count) || 0,
        lauf: { am: uhr?.letzter_aufruf || null, ergebnis: uhr?.ergebnis || null, ergebnis_am: uhr?.ergebnis_am || null } });
    }
    if (aktion === "bestaetigen") {   // P5 23.12 : une personne a VU la liste et dit oui ; la liste vue doit être encore celle qui attend
      if (!uid) return antworten({ ok: false, grund: "recht" }, 403);
      const l = (await lageLesen(sb, env, r1204, String(b.projekt_key || "")))[0];
      if (!l) return antworten({ ok: false, grund: "projekt" }, 404);
      if (!l.bereit) return antworten({ ok: false, grund: "unvollstaendig", meldung: MELDUNG.unvollstaendig });
      if (!Array.isArray(b.gesehen) || !K.gleicheListe(b.gesehen, l.wartend)) return antworten({ ok: false, grund: "liste_geaendert", meldung: MELDUNG.liste_geaendert });
      const einmal = b.art === "einmal";
      if (!einmal && b.art !== "immer") return antworten({ ok: false, grund: "form", meldung: MELDUNG.liste_geaendert }, 400);
      const vor = l.wartend.filter((x: Obj) => !x.nur_hand).map(K.lnMarke);   // « einmal » : les LN vus qui partiraient tout seuls
      if (einmal && !vor.length) return antworten({ ok: false, grund: "liste_geaendert", meldung: MELDUNG.liste_geaendert });
      const { data: ja, error: je } = b.stand ? await sb.rpc("ln_mail_bestaetigen", { p_projekt_key: l.key, p_von: uid, p_stand: String(b.stand), p_lns: einmal ? vor : null }) : { data: "stand", error: null };
      if (!je && ja === "stand") return antworten({ ok: false, grund: "stand_geaendert", meldung: MELDUNG.stand_geaendert });
      if (je || ja !== "ok") return antworten({ ok: false, grund: "db", meldung: MELDUNG.nicht_gespeichert });
      for (const p of l.perioden.slice(0, 2)) await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: jaSchluessel(l.key, p.schluessel) });
      log({ ereignis: "bestaetigt", art: b.art, lns: l.wartend.length });
      return antworten({ ok: true, projekt: l.key, art: b.art, anzahl: einmal ? vor.length : l.wartend.length });
    }
    if (aktion === "eingang") {
      if (!bereit) return antworten({ ok: false, grund: "nicht_eingerichtet", meldung: MELDUNG.nicht_eingerichtet });
      return antworten(await eingangLesen(sb, env));
    }
    if (aktion === "vorschau" || aktion === "senden" || aktion === "erneut") {
      const { buero, global: g, proEinst, abs } = await kontext(sb);
      const p = buero.find((x) => String(x.id) === String(b.projekt_key || ""));
      if (!p) return antworten({ ok: false, grund: "projekt" }, 404);
      const projekt = projektSicht(p, proEinst.get(String(p.id)) as Obj | undefined);
      const global = globalSicht(g);
      const plan = K.planNormal({ ...global.plan, ...projekt.plan });
      const tag = /^\d{4}-\d{2}-\d{2}$/.test(String(b.tag || "")) ? String(b.tag) : (K.letzterTermin({ ...plan, pausiert: false, rhythmus: plan.rhythmus === "manuell" ? "woechentlich" : plan.rhythmus }, new Date())?.tag || K.berlin(new Date()).datum);
      const periode = b.tag ? K.periodeVonTag(tag, plan.periode) : K.periodeFuer(tag, plan.periode);
      const abgewiesen: Obj[] = [];
      const lns = await lnsDerPeriode(sb, projekt, periode, buero.map((x) => projektSicht(x, proEinst.get(String(x.id)) as Obj | undefined)), abgewiesen, r1204);
      if (aktion === "vorschau" && sw[K.VORSCHAU_VOLL_SCHALTER] === "an") {   // M3 12.12 (clé ln:versand_vorschau_voll_1212) : l'e-mail ENTIER — AUS = la branche d'hier, ci-dessous, à l'octet
        const offen = lns.filter((l: Obj) => !l.versand);
        let regeln = r1204;
        if (r1204.signaturPflicht) {   // comme versenden : les signatures du bureau, sinon la Vorschau promettrait un envoi refusé
          const sig = await signiertLesen(sb, offen.filter((l: Obj) => l.freigegeben));
          if (sig) regeln = { ...r1204, signiert: sig };
        }
        const v = K.versandVorbereiten({ projekt, global, absender: abs, lns: offen, periode, ich, firma: global.firma, nummer: NUMMER, textOverride: b.text ?? null, regeln });
        const teile = K.vorschauAufteilen({ lns, auftragLns: v.ok ? v.auftrag.lns : null, grund: v.ok ? null : v.grund,
          ohneNummer: v.ohneNummer || [], ohneSignatur: v.ohneSignatur || [], abgewiesen });
        return antworten({ ok: true, voll: true, periode, lns: lns.map((l: Obj) => ({ id: l.id, nummer: l.nummer, freigegeben: l.freigegeben, versand: l.versand })),
          vorschau: v.ok ? { absender: v.auftrag.absender, absender_grund: v.auftrag.absender_grund, betreff: v.auftrag.betreff, text: v.auftrag.text,
            empfaenger: v.auftrag.empfaenger, anzahl: v.auftrag.lns.length, anhaenge: teile.anhaenge } : null,
          nicht_gesendet: teile.nicht,
          grund: v.ok ? null : v.grund, meldung: v.ok ? null : v.grund === "ohne_nummer" ? K.ohneNummerMeldung({ buchstabe: projekt.lnBuchstabe, anzahl: (v.ohneNummer || []).length }) : MELDUNG[v.grund] || null, eingerichtet: bereit, abgewiesen });
      }
      if (aktion === "vorschau") {
        const v = K.versandVorbereiten({ projekt, global, absender: abs, lns: lns.filter((l: Obj) => !l.versand), periode, ich, firma: global.firma, nummer: NUMMER, textOverride: b.text ?? null, regeln: r1204 });
        return antworten({ ok: true, periode, lns: lns.map((l: Obj) => ({ id: l.id, nummer: l.nummer, freigegeben: l.freigegeben, versand: l.versand })),
          vorschau: v.ok ? { absender: v.auftrag.absender, betreff: v.auftrag.betreff, text: v.auftrag.text, empfaenger: v.auftrag.empfaenger, anzahl: v.auftrag.lns.length } : null,
          grund: v.ok ? null : v.grund, meldung: v.ok ? null : v.grund === "ohne_nummer" ? K.ohneNummerMeldung({ buchstabe: projekt.lnBuchstabe, anzahl: (v.ohneNummer || []).length }) : MELDUNG[v.grund] || null, eingerichtet: bereit, abgewiesen });   // M3 AUDIT C1
      }
      if (!bereit) return antworten({ ok: false, grund: "nicht_eingerichtet", meldung: MELDUNG.nicht_eingerichtet });
      if (aktion === "erneut" && String(b.grund || "").trim().length < 3) return antworten({ ok: false, grund: "grund_fehlt" }, 400);
      const glSchluessel = `${projekt.key}:${periode.schluessel}`.replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200);
      const alt = await sb.rpc("ln_mail_termin_markieren", { p_projekt_key: projekt.key, p_periode: periode.schluessel, p_art: "nachgeholt" });
      if (alt.data === "verpasst") await sb.rpc("ln_mail_glocke_zurueck", { p_art: "nachholen", p_schluessel: glSchluessel });
      const auswahl = aktion === "erneut" ? lns.filter((l: Obj) => l.freigegeben) : lns.filter((l: Obj) => l.freigegeben && !l.versand);
      const r = await versenden(sb, env, { projekt, global, abs, periode, lns: auswahl, art: aktion === "erneut" ? "erneut" : "manuell",
        grund: aktion === "erneut" ? String(b.grund).trim().slice(0, 500) : null, ich, von: uid, text: b.text ?? null, r1204 });
      return antworten({ ...r, meldung: r.ok ? null : (r as Obj).meldung || MELDUNG[String(r.grund)] || null });   // M3 AUDIT C1 : un refus qui porte sa phrase la garde
    }
    return antworten({ ok: false, grund: "aktion" }, 400);
  } catch (e) {
    const code = e && typeof e === "object" && "code" in e ? String((e as { code?: unknown }).code).replace(/[^A-Za-z0-9]/g, "").slice(0, 10) : "";
    log({ fehler: "lauf", code });
    return antworten({ ok: false, grund: "lauf", code }, 500);
  }
});
