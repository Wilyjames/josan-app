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
//     erneut { projekt_key, tag?, grund } (renvoi motivé) ; testmail { adresse } ; eingang (lecture des retours).
// JOURNAL : ids, statuts, nombres — jamais une adresse, un nom, un secret ou un contenu.

import { createClient } from "npm:@supabase/supabase-js@2";
import * as K from "./kern.js";
import { lnMailBetreff, lnNummerParse } from "../../../src/modules/ln/lnNummerKern.js";

const NUMMER = { betreff: lnMailBetreff, parse: lnNummerParse };
const LOOKBACK_PERIODEN = 8;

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
async function dateiLaden(sb: SB, id: string): Promise<Obj | null> {
  const o = await kvLesen(sb, "file:" + id) as Obj | null;
  if (o && typeof o.data === "string") return o;
  const { data: blob } = await sb.storage.from("kv-dateien").download("file:" + id);
  if (!blob) return null;
  try { const s = JSON.parse(await blob.text()); return s && typeof s.data === "string" ? s : null; } catch { return null; }
}

/** Le contexte d'un passage : projets Büro, réglages, Absender. */
async function kontext(sb: SB) {
  const projekte = ((await kvLesen(sb, "state:projekte")) as Obj[] | null) || [];
  const { data: einst } = await sb.from("ln_mail_einstellungen").select("*");
  const { data: absender } = await sb.from("ln_mail_absender").select("adresse,testmail_status,abwesend,aktiv,konto");
  const global = (einst || []).find((e: Obj) => e.projekt_key === "*") || {};
  const proEinst = new Map((einst || []).filter((e: Obj) => e.projekt_key !== "*").map((e: Obj) => [e.projekt_key, e]));
  const abs = (absender || []).map((a: Obj) => ({ ...a, testmail_ok: a.testmail_status === "ok" }));
  const buero = (Array.isArray(projekte) ? projekte : []).filter((p) => p && !p.archiviert && p.ln_modus === "infrago_buero");
  return { buero, global, proEinst, abs };
}
function projektSicht(p: Obj, e: Obj | undefined) {
  const anrs = Array.isArray(p.anrs) ? p.anrs.map((a: unknown) => String(a).trim()).filter(Boolean) : [];
  return { key: String(p.id), name: String(p.titel || ""), anrs, unterschriftVorFreigabe: p.unterschrift_vor_freigabe !== false, lnBuchstabe: String(p.ln_buchstabe || ""),   // M3 AUDIT C1 : le message « ohne Nummer » dit la bonne cause
    anummer: anrs.join(", ") || String(p.pnr || ""), baustelle: Array.isArray(p.baustellen) ? p.baustellen.join(", ") : "",
    einstellungen: e ? { zustaendig: e.zustaendig, vertretung: e.vertretung, empfaenger: { an: e.an, cc: e.cc, bcc: e.bcc },
      betreff: e.betreff, text: e.text, aktiv: e.aktiv === true } : { aktiv: false }, plan: { ...(e && e.plan) } };
}
function globalSicht(g: Obj) {
  return { empfaenger: { an: g.an, cc: g.cc, bcc: g.bcc }, betreff: g.betreff, text: g.text, plan: { ...(g.plan || {}) },
    zustaendig: g.zustaendig || null, vertretung: g.vertretung || null,   // M10-C5 D-C3-1 : « Zuständig (Standard) » / Vertretung de la portée Standard
    firma: String((g.plan && g.plan.firma) || "Josan GmbH") };
}

/** Les LN d'un projet pour une période, avec leur état d'envoi. */
async function lnsDerPeriode(sb: SB, projekt: Obj, periode: Obj, bueroSichten: Obj[], abgewiesen: Obj[] = [], r1204: Obj = {}) {
  const { data, error } = await sb.rpc("ln_mail_lns", { p_von: periode.von, p_bis: periode.bis });
  if (error) throw error;
  const rows = (data || []).filter((r: Obj) => {
    const z = K.lnGehoertZuProjekt({ projekt: r.projekt, anr: r.anr, variante: r.variante }, projekt, bueroSichten);
    if (!z.ja && (z.grund === "anr_mehrdeutig" || z.grund === "variante")) abgewiesen.push({ id: r.dok_id, nummer: r.nummer, grund: z.grund });
    return z.ja;
  });
  const ids = rows.map((r: Obj) => r.dok_id);
  const { data: vl } = ids.length
    ? await sb.from("ln_mail_versand_ln").select("dok_id,version,erneut,versand_id,ln_mail_versand(status)").in("dok_id", ids)
    : { data: [] };
  const reserviert = new Map<string, Obj>();
  for (const v of vl || []) if (!v.erneut) reserviert.set(`${v.dok_id}:${v.version}`, { status: v.ln_mail_versand?.status || "laeuft", id: v.versand_id });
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
  const { data: b, error: be } = await sb.rpc("ln_mail_versand_beginnen", { p_projekt_key: ctx.projekt.key,
    p_periode_schluessel: ctx.periode.schluessel, p_von: ctx.periode.von, p_bis: ctx.periode.bis, p_inhalt: schluessel,
    p_art: ctx.art, p_grund: ctx.grund || null, p_absender: a.absender, p_empfaenger_anzahl: alle.length,
    p_lns: a.lns.map((l: Obj) => ({ dok_id: l.id, version: l.version, nummer: l.nummer || null, datei_id: l.datei_id })),
    p_ausgeloest_von: ctx.von || null, p_empfaenger_hash: hashes });
  if (be) return { ok: false, grund: be.code === "22023" ? "nicht_freigegeben" : be.code === "23505" ? "schon_gesendet" : be.code === "55000" ? "aus" : "db" };
  if (!b.neu) return { ok: true, versand_id: b.id, schon: true, status: b.status };
  const absender = b.wieder && b.absender ? b.absender : a.absender;   // une reprise part de la MÊME boîte (on y cherche l'envoi)
  const glocke = (text: string) => sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: String(b.id), p_titel: "LN-Versand fehlgeschlagen",
    p_text: `${ctx.projekt.name} · ${ctx.periode.zeitraum}: ${text}`, p_daten: { versand_id: b.id, projekt: ctx.projekt.key, periode: ctx.periode.schluessel } });
  const fertig = async (ok: boolean, r: Obj) => { await sb.rpc("ln_mail_versand_ergebnis", { p_id: b.id, p_ok: ok,
    p_message_id: r.message_id || null, p_internet_message_id: r.internet_message_id || null,
    p_conversation_id: r.conversation_id || null, p_fehler: r.fehler || null }); };
  const anhaenge = [];
  for (const l of K.anhangListe(a.lns)) {   // M3 12.12 : LA liste des pièces, la même que montre la Vorschau complète
    const pdf = K.pdfAusDatei(await dateiLaden(sb, l.datei_id));
    if (!pdf || pdf.bytes > K.ANHANG_MAX_BYTES) {
      await fertig(false, { fehler: pdf ? "anhang_zu_gross" : "pdf_fehlt" });
      await glocke(`PDF ${pdf ? "zu groß" : "fehlt"}.`);
      return { ok: false, grund: "pdf", versand_id: b.id };
    }
    anhaenge.push({ name: l.name, base64: pdf.base64 });
  }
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
  if (r.ok) await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: String(b.id) });
  if (r.ok && r1204.nummerPflicht) await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: nrSchluessel });
  if (r.ok && r1204.signaturPflicht) await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: `signatur|${ctx.projekt.key}:${ctx.periode.schluessel}`.replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200) });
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

/** Le passage du tic : chaque projet Büro actif. Période 0 (dernier Termin, manqué depuis MOINS d'une période) :
 *  traitée une fois, rattrapée toute seule. Périodes plus anciennes : compléments seulement si leur Termin a eu lieu ;
 *  un Termin manqué au-delà → « Versand nachholen? » (cloche), rien ne part. Reprises d'échecs, cloches, rappels. */
async function faellig(sb: SB, env: Obj, r1204: Obj = {}, lnAp = false) {   // lnAp : Z1 AUTO-LN lot 2 (autopilot:ln_1214 + zwilling:autopilot_1214 ; false = hier)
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
  for (const p of buero) {
    const projekt = projektSicht(p, proEinst.get(String(p.id)) as Obj | undefined);
    if (!projekt.einstellungen.aktiv) continue;
    const plan = K.planNormal({ ...global.plan, ...projekt.plan });
    const perioden = K.periodenListe(plan, jetzt, LOOKBACK_PERIODEN);
    const { data: marken } = await sb.from("ln_mail_termin_lauf").select("periode_schluessel,art").eq("projekt_key", projekt.key);
    const marke = new Map((marken || []).map((m: Obj) => [m.periode_schluessel, m.art]));
    let terminLauf = false;
    const alleLns: Obj[] = [];
    for (const [i, periode] of perioden.entries()) {
      const abgewiesen: Obj[] = [];
      const lns = await lnsDerPeriode(sb, projekt, periode, bueroSichten, abgewiesen, r1204);
      if (abgewiesen.length) out.push({ projekt: projekt.key, periode: periode.schluessel, abgewiesen });
      alleLns.push(...lns);
      // reprise d'un envoi en échec : son contenu exact (même empreinte), au plus 6 essais
      for (const vid of [...new Set(lns.filter((l: Obj) => l.versand === "fehler").map((l: Obj) => l.versand_id))]) {
        const { data: vk } = await sb.from("ln_mail_versand").select("art,versuche").eq("id", vid).maybeSingle();
        if (!vk || vk.versuche >= 6) continue;
        // M10-C5 D-C3-4 (clé ln:mail_regeln_1204, M40-CB ; AUS = hier) : un « Erneut senden » RÉUSSI de chaque LN de cet envoi l'a remplacé — pas de reprise (sinon le LN part deux fois)
        if (r1204.mailRegeln) {
          const teil = lns.filter((l: Obj) => l.versand_id === vid);
          const { data: ern } = await sb.from("ln_mail_versand_ln").select("dok_id,version,ln_mail_versand(status)").eq("erneut", true).in("dok_id", teil.map((l: Obj) => l.id));
          const ersetzt = new Set((ern || []).filter((x: Obj) => x.ln_mail_versand?.status === "gesendet").map((x: Obj) => `${x.dok_id}:${x.version}`));
          if (teil.length && teil.every((l: Obj) => ersetzt.has(`${l.id}:${l.version}`))) { await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: String(vid) }); continue; }
        }
        out.push({ projekt: projekt.key, periode: periode.schluessel, reprise: vid,
          ...(await versenden(sb, env, { projekt, global, abs, periode, lns: lns.filter((l: Obj) => l.versand_id === vid), art: vk.art, r1204 })) });
      }
      const offen = lns.filter((l: Obj) => l.freigegeben && !l.versand);
      const { count } = await sb.from("ln_mail_versand").select("id", { count: "exact", head: true })
        .eq("projekt_key", projekt.key).eq("periode_schluessel", periode.schluessel);
      const e = K.periodeEntscheiden({ index: i, marke: marke.get(periode.schluessel) || null, offen: offen.length,
        nachtrag: plan.nachtrag, terminLauf, schonVersand: !!count });
      if (e.markieren) await sb.rpc("ln_mail_termin_markieren", { p_projekt_key: projekt.key, p_periode: periode.schluessel, p_art: e.markieren });
      if (e.terminLauf) terminLauf = true;
      const glSchluessel = `${projekt.key}:${periode.schluessel}`.replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200);
      if (e.nachholenGlocke) { const ap = lnAp ? await nachholenAutopilot(sb, env, { projekt, global, abs, periode, offen, glSchluessel, r1204 }) : null; if (ap) { out.push({ projekt: projekt.key, periode: periode.schluessel, ...ap }); continue; }   // Z1 AUTO-LN lot 2 : sous la clé, nachgeholt seul après l'Einspruch (null = la cloche d'hier)
        await sb.rpc("ln_mail_glocke", { p_art: "nachholen", p_schluessel: glSchluessel, p_titel: "LN-Versand nachholen?",
          p_text: `${projekt.name} · ${periode.zeitraum} (KW ${periode.kw}): ${offen.length} freigegebene LN wurden nicht versendet, der Termin ist verpasst. Im LN-Versand « Jetzt senden » oder warten.`,
          p_daten: { projekt: projekt.key, periode: periode.schluessel, von: periode.von } });
        continue;
      }
      if (e.senden) {
        const r = await versenden(sb, env, { projekt, global, abs, periode, lns: offen, art: e.art, r1204 });
        out.push({ projekt: projekt.key, periode: periode.schluessel, ...r });
        // M10-C5 D-C3-2 (clé ln:mail_regeln_1204, M40-CB ; AUS = hier) : un réglage manquant ne fait plus échouer le Termin en silence — cloche au LN-Management, retirée au prochain envoi réussi
        const einstSchluessel = `einst|${glSchluessel}`.slice(0, 200);
        if (r1204.mailRegeln) {
          if (!r.ok && (r.grund === "kein_absender" || r.grund === "keine_empfaenger"))
            await sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: einstSchluessel, p_titel: "LN-Versand nicht möglich",
              p_text: `${projekt.name} · ${periode.zeitraum}: ${MELDUNG[r.grund]} ${offen.length} freigegebene LN warten. Einstellungen im LN-Versand prüfen, dann « Jetzt versenden ».`,
              p_daten: { projekt: projekt.key, periode: periode.schluessel, grund: r.grund } });
          else if (r.ok) await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: einstSchluessel });
        }
      }
      // LN pas encore freigegeben d'une période dont le Termin a eu lieu : cloche « fehlt » (mise à jour), retirée quand plus rien ne manque
      const m = marke.get(periode.schluessel) || e.markieren;
      if (m === "gelaufen" || m === "nachgeholt") {
        const fehlend = lns.filter((l: Obj) => !l.freigegeben && !l.versand && !["abgelehnt", "archiviert"].includes(String(l.zustand || "")));
        if (fehlend.length) await sb.rpc("ln_mail_glocke", { p_art: "fehlt", p_schluessel: glSchluessel, p_titel: "LN noch nicht freigegeben",
          p_text: `${projekt.name}: ${fehlend.length} LN der KW ${periode.kw} noch nicht freigegeben — versendet wurden nur die freigegebenen. Nach der Freigabe gehen sie ${plan.nachtrag === "sofort" ? "sofort" : "zum nächsten Termin"} raus.`,
          p_daten: { projekt: projekt.key, periode: periode.schluessel, anzahl: fehlend.length } });
        else await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehlt", p_schluessel: glSchluessel });
      }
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
  const abgelehnt = { typ: 0, zu_gross: 0, zu_viele: 0 };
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
    boxen.push({ ok: heil });
  }
  log({ ereignis: "eingang", ok: boxen.every((x) => x.ok), boxen: boxen.length, neu, abgelehnt });
  return { ok: boxen.every((x) => x.ok), neu, abgelehnt };
}

const MELDUNG: Record<string, string> = {
  aus: "E-Mail-Versand ist ausgeschaltet.",
  nicht_eingerichtet: "E-Mail-Versand nicht eingerichtet.",
  nicht_freigegeben: "Nur freigegebene Leistungsnachweise werden versendet.",
  kein_absender: "Kein Absender bereit (Testmail fehlt oder abwesend).",
  keine_empfaenger: "Keine Empfänger eingetragen.",
  berechtigung: "Diese Adresse ist für den Versand nicht freigegeben.",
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
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const env = { MS_TENANT_ID: Deno.env.get("MS_TENANT_ID") || "", MS_CLIENT_ID: Deno.env.get("MS_CLIENT_ID") || "",
    MS_CLIENT_SECRET: Deno.env.get("MS_CLIENT_SECRET") || "" };
  const body = await req.json().catch(() => ({}));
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
      const r = await sb.rpc("hat_recht_fuer", { p_uid: u.user.id, p_recht: "sonder.ln_mail_senden" });
      if (r.error || r.data !== true) return antworten({ ok: false, grund: "recht" }, 403);
      uid = u.user.id; ich = String(u.user.email || "").toLowerCase() || null;
    } else if (aktion !== "faellig") return antworten({ ok: false, grund: "aktion" }, 400);
    if (!dienst && aktion === "faellig") return antworten({ ok: false, grund: "recht" }, 403);   // revue M3 n°1 : réservé au service
    if (b.text != null && (typeof b.text !== "string" || b.text.length > K.TEXT_MAX)) return antworten({ ok: false, grund: "text_zu_lang", meldung: MELDUNG.text_zu_lang }, 400);
    const sw = await schalterLesen(sb);
    if (sw[K.SCHALTER] !== "an") return antworten({ ok: false, grund: "aus", meldung: MELDUNG.aus });
    const r1204 = K.regeln1204(sw); const lnAp = sw["autopilot:ln_1214"] === "an" && sw["zwilling:autopilot_1214"] === "an";   /* Z1 AUTO-LN lot 2 */   // M10-C5 : D-C3-5/6/10, chacune sous sa clé (AUS = hier) ; M40-CB : D-C3-1/2/3/4/7 sous ln:mail_regeln_1204
    const bereit = K.graphBereit(env);
    if (aktion === "faellig") {
      if (!bereit) return antworten({ ok: false, grund: "nicht_eingerichtet", meldung: MELDUNG.nicht_eingerichtet });
      const versand = await faellig(sb, env, r1204, lnAp);
      const tk = await K.graphToken(env, fetch);
      if (tk.ok) await idsNachholen(sb, tk.token);
      const eingang = await eingangLesen(sb, env);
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
      if (alt.data === "verpasst") await sb.rpc("ln_mail_glocke_zurueck", { p_art: "nachholen", p_schluessel: glSchluessel }); if (lnAp && alt.data === "verpasst") await sb.rpc("ln_autopilot_entfallen_schluessel", { p_art: "versand_nachholen", p_schluessel: glSchluessel, p_grund: "Von Hand nachgeholt (Jetzt senden)" });   // Z1 AUTO-LN lot 2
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

// ============================================================
//  Z1 / AUTO-LN lot 2 (14.12.2026) — « Verpasste Termine — Versand nachholen? » (katalog 7fa320b8b6) SANS CLIC, sous
//  autopilot:ln_1214 + zwilling:autopilot_1214. Le LN part chez le client : irréversible → vormerkt au registre
//  (ln_autopilot_vormerken, une cloche au LN-Management qui dit quand), puis, après le délai d'Einspruch du moteur (24 Std.),
//  le MÊME geste que « Jetzt senden » : période marquée « nachgeholt », cloche « nachholen? » retirée, envoi des LN
//  freigegeben pas encore partis (art « manuell », comme le bouton), trace « automatisch » au Verlauf (ln_autopilot_ausgefuehrt).
//  → null : la voie d'hier (cloche « Versand nachholen? ») — registre absent ou en refus, action stoppée (Einspruch).
// ============================================================
async function nachholenAutopilot(sb: SB, env: Obj, c: Obj): Promise<Obj | null> {
  const { projekt, periode, offen, glSchluessel } = c;
  const { data: v, error } = await sb.rpc("ln_autopilot_vormerken", { p_art: "versand_nachholen", p_schluessel: glSchluessel,
    p_titel: `LN-Versand nachholen · ${projekt.name} · KW ${periode.kw}`.slice(0, 200),
    p_grund: `Termin verpasst: ${offen.length} freigegebene LN (${periode.zeitraum}) nicht versendet — werden nach der Einspruchsfrist automatisch nachgeholt`.slice(0, 500),
    p_daten: { projekt: projekt.key, periode: periode.schluessel, anzahl: offen.length } });
  if (error || !v || v.stand !== "vorgemerkt") return null;
  if (!v.faellig) return { autopilot: "einspruch", faellig_ab: v.faellig_ab };
  await sb.rpc("ln_mail_termin_markieren", { p_projekt_key: projekt.key, p_periode: periode.schluessel, p_art: "nachgeholt" });
  await sb.rpc("ln_mail_glocke_zurueck", { p_art: "nachholen", p_schluessel: glSchluessel });
  const r = await versenden(sb, env, { projekt, global: c.global, abs: c.abs, periode, lns: offen, art: "manuell", r1204: c.r1204 });
  await sb.rpc("ln_autopilot_ausgefuehrt", { p_id: v.id, p_ergebnis: { ok: !!r.ok, versand_id: (r as Obj).versand_id ?? null, anzahl: offen.length } });
  return { autopilot: "nachgeholt", ...r };
}
