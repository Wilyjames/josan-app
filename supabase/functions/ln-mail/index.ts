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
async function schalterAn(sb: SB): Promise<boolean> {
  const { data } = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle();
  const v = data && data.value && typeof data.value === "object" ? data.value : {};
  return v[K.SCHALTER] === "an";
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
  return { key: String(p.id), name: String(p.titel || ""), anrs,
    anummer: anrs.join(", ") || String(p.pnr || ""), baustelle: Array.isArray(p.baustellen) ? p.baustellen.join(", ") : "",
    einstellungen: e ? { zustaendig: e.zustaendig, vertretung: e.vertretung, empfaenger: { an: e.an, cc: e.cc, bcc: e.bcc },
      betreff: e.betreff, text: e.text, aktiv: e.aktiv === true } : { aktiv: false }, plan: { ...(e && e.plan) } };
}
function globalSicht(g: Obj) {
  return { empfaenger: { an: g.an, cc: g.cc, bcc: g.bcc }, betreff: g.betreff, text: g.text, plan: { ...(g.plan || {}) },
    firma: String((g.plan && g.plan.firma) || "Josan GmbH") };
}

/** Les LN d'un projet pour une période, avec leur état d'envoi. */
async function lnsDerPeriode(sb: SB, projekt: Obj, periode: Obj) {
  const { data, error } = await sb.rpc("ln_mail_lns", { p_von: periode.von, p_bis: periode.bis });
  if (error) throw error;
  const rows = (data || []).filter((r: Obj) => K.lnGehoertZuProjekt({ projekt: r.projekt, anr: r.anr }, projekt));
  const ids = rows.map((r: Obj) => r.dok_id);
  const { data: vl } = ids.length
    ? await sb.from("ln_mail_versand_ln").select("dok_id,version,erneut,versand_id,ln_mail_versand(status)").in("dok_id", ids)
    : { data: [] };
  const reserviert = new Map<string, Obj>();
  for (const v of vl || []) if (!v.erneut) reserviert.set(`${v.dok_id}:${v.version}`, { status: v.ln_mail_versand?.status || "laeuft", id: v.versand_id });
  return rows.map((r: Obj) => ({ id: r.dok_id, version: r.version, nummer: r.nummer, freigegeben: r.freigegeben === true,
    datei_id: r.datei_id, tag: r.tag, zustand: r.zustand, versand: reserviert.get(`${r.dok_id}:${r.version}`)?.status || null,
    versand_id: reserviert.get(`${r.dok_id}:${r.version}`)?.id || null }));
}

/** Envoie un lot (règle d'or rejugée par le SQL). */
async function versenden(sb: SB, env: Obj, ctx: { projekt: Obj; global: Obj; abs: Obj[]; periode: Obj; lns: Obj[];
  art: string; grund?: string | null; ich?: string | null; von?: string | null; text?: string | null }) {
  const v = K.versandVorbereiten({ projekt: ctx.projekt, global: ctx.global, absender: ctx.abs, lns: ctx.lns, periode: ctx.periode,
    ich: ctx.ich || null, firma: ctx.global.firma, nummer: NUMMER, textOverride: ctx.text ?? null });
  if (!v.ok) return { ok: false, grund: v.grund };
  const a = v.auftrag;
  const schluessel = ctx.art === "erneut" ? `${a.schluessel}|erneut|${Date.now()}` : a.schluessel;
  const anzahl = a.empfaenger.an.length + a.empfaenger.cc.length + a.empfaenger.bcc.length;
  const { data: b, error: be } = await sb.rpc("ln_mail_versand_beginnen", { p_projekt_key: ctx.projekt.key,
    p_periode_schluessel: ctx.periode.schluessel, p_von: ctx.periode.von, p_bis: ctx.periode.bis, p_inhalt: schluessel,
    p_art: ctx.art, p_grund: ctx.grund || null, p_absender: a.absender, p_empfaenger_anzahl: anzahl,
    p_lns: a.lns.map((l: Obj) => ({ dok_id: l.id, version: l.version, nummer: l.nummer || null, datei_id: l.datei_id })),
    p_ausgeloest_von: ctx.von || null });
  if (be) return { ok: false, grund: be.code === "22023" ? "nicht_freigegeben" : be.code === "23505" ? "schon_gesendet" : be.code === "55000" ? "aus" : "db" };
  if (!b.neu) return { ok: true, versand_id: b.id, schon: true, status: b.status };
  const fertig = async (ok: boolean, r: Obj) => { await sb.rpc("ln_mail_versand_ergebnis", { p_id: b.id, p_ok: ok,
    p_message_id: r.message_id || null, p_internet_message_id: r.internet_message_id || null,
    p_conversation_id: r.conversation_id || null, p_fehler: r.fehler || null }); };
  const anhaenge = [];
  for (const l of a.lns) {
    const pdf = K.pdfAusDatei(await dateiLaden(sb, l.datei_id));
    if (!pdf || pdf.bytes > K.ANHANG_MAX_BYTES) {
      await fertig(false, { fehler: pdf ? "anhang_zu_gross" : "pdf_fehlt" });
      await sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: String(b.id), p_titel: "LN-Versand fehlgeschlagen",
        p_text: `${ctx.projekt.name} · ${ctx.periode.zeitraum}: PDF ${pdf ? "zu groß" : "fehlt"}.`, p_daten: { versand_id: b.id } });
      return { ok: false, grund: "pdf", versand_id: b.id };
    }
    anhaenge.push({ name: K.anhangName(l), base64: pdf.base64 });
  }
  const t = await K.graphToken(env, fetch);
  if (!t.ok) { await fertig(false, { fehler: t.fehler }); return { ok: false, grund: t.fehler === "nicht_eingerichtet" ? "nicht_eingerichtet" : "token", versand_id: b.id }; }
  const r = await K.graphSenden({ token: t.token, absender: a.absender, betreff: a.betreff, text: a.text, empfaenger: a.empfaenger, anhaenge, fetchFn: fetch });
  await fertig(r.ok, r);
  if (r.ok) await sb.rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: String(b.id) });
  else await sb.rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: String(b.id), p_titel: "LN-Versand fehlgeschlagen",
    p_text: `${ctx.projekt.name} · ${ctx.periode.zeitraum}: Versand fehlgeschlagen (${r.fehler}). Im LN-Versand « Erneut senden ».`,
    p_daten: { versand_id: b.id, projekt: ctx.projekt.key, periode: ctx.periode.schluessel } });
  log({ ereignis: "versand", versand_id: b.id, ok: r.ok, lns: a.lns.length, empfaenger: anzahl, fehler: r.ok ? null : r.fehler });
  return r.ok ? { ok: true, versand_id: b.id, lns: a.lns.length } : { ok: false, grund: r.klasse, fehler: r.fehler, versand_id: b.id };
}

/** Le passage du tic : chaque projet Büro actif. Période 0 (dernier Termin, manqué depuis MOINS d'une période) :
 *  traitée une fois, rattrapée toute seule. Périodes plus anciennes : compléments seulement si leur Termin a eu lieu ;
 *  un Termin manqué au-delà → « Versand nachholen? » (cloche), rien ne part. Reprises d'échecs, cloches, rappels. */
async function faellig(sb: SB, env: Obj) {
  const { buero, global: g, proEinst, abs } = await kontext(sb);
  const global = globalSicht(g);
  const jetzt = new Date();
  const out: Obj[] = [];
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
      const lns = await lnsDerPeriode(sb, projekt, periode);
      alleLns.push(...lns);
      // reprise d'un envoi en échec : son contenu exact (même empreinte), au plus 6 essais
      for (const vid of [...new Set(lns.filter((l: Obj) => l.versand === "fehler").map((l: Obj) => l.versand_id))]) {
        const { data: vk } = await sb.from("ln_mail_versand").select("art,versuche").eq("id", vid).maybeSingle();
        if (!vk || vk.versuche >= 6) continue;
        out.push({ projekt: projekt.key, periode: periode.schluessel, reprise: vid,
          ...(await versenden(sb, env, { projekt, global, abs, periode, lns: lns.filter((l: Obj) => l.versand_id === vid), art: vk.art })) });
      }
      const offen = lns.filter((l: Obj) => l.freigegeben && !l.versand);
      const { count } = await sb.from("ln_mail_versand").select("id", { count: "exact", head: true })
        .eq("projekt_key", projekt.key).eq("periode_schluessel", periode.schluessel);
      const e = K.periodeEntscheiden({ index: i, marke: marke.get(periode.schluessel) || null, offen: offen.length,
        nachtrag: plan.nachtrag, terminLauf, schonVersand: !!count });
      if (e.markieren) await sb.rpc("ln_mail_termin_markieren", { p_projekt_key: projekt.key, p_periode: periode.schluessel, p_art: e.markieren });
      if (e.terminLauf) terminLauf = true;
      const glSchluessel = `${projekt.key}:${periode.schluessel}`.replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200);
      if (e.nachholenGlocke) {
        await sb.rpc("ln_mail_glocke", { p_art: "nachholen", p_schluessel: glSchluessel, p_titel: "LN-Versand nachholen?",
          p_text: `${projekt.name} · ${periode.zeitraum} (KW ${periode.kw}): ${offen.length} freigegebene LN wurden nicht versendet, der Termin ist verpasst. Im LN-Versand « Jetzt senden » oder warten.`,
          p_daten: { projekt: projekt.key, periode: periode.schluessel, von: periode.von } });
        continue;
      }
      if (e.senden) out.push({ projekt: projekt.key, periode: periode.schluessel,
        ...(await versenden(sb, env, { projekt, global, abs, periode, lns: offen, art: e.art })) });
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
  const { data: seitRoh } = await sb.rpc("ln_mail_eingang_seit", { p_neu: null });
  const seit = new Date(seitRoh || Date.now() - 14 * 864e5).toISOString();
  const { data: abs } = await sb.from("ln_mail_absender").select("adresse").eq("aktiv", true).eq("testmail_status", "ok");
  const { data: konv } = await sb.from("ln_mail_versand").select("id,conversation_id,absender,gesendet_am").eq("status", "gesendet");
  const bekannt = new Set((konv || []).filter((k: Obj) => k.conversation_id).map((k: Obj) => k.conversation_id));
  let neu = 0; let max = seit;
  const abgelehnt = { typ: 0, zu_gross: 0, zu_viele: 0 };
  for (const { adresse } of abs || []) {
    // seulement les boîtes qui ont déjà envoyé, et seulement après leur PREMIER envoi
    const erste = (konv || []).filter((k: Obj) => k.absender === adresse && k.gesendet_am).map((k: Obj) => k.gesendet_am).sort()[0];
    if (!erste) continue;
    const ab = erste > seit ? erste : seit;
    const pf = await K.graphPosteingang({ token: t.token, postfach: adresse, seit: new Date(ab).toISOString(), fetchFn: fetch });
    if (!pf.ok) { log({ ereignis: "eingang", ok: false, fehler: pf.fehler }); continue; }
    for (const n of pf.nachrichten) {
      if (n.receivedDateTime && n.receivedDateTime > max) max = n.receivedDateTime;
      const p = K.rueckmeldungPruefen(n, bekannt, NUMMER.parse);
      if (!p.treffer) continue;
      const vid = (konv || []).find((k: Obj) => k.conversation_id === p.conversation_id)?.id;
      const { data: vlns } = vid ? await sb.from("ln_mail_versand_ln").select("dok_id,nummer").eq("versand_id", vid)
        : p.nummern.length ? await sb.from("ln_mail_versand_ln").select("dok_id,nummer").in("nummer", p.nummern) : { data: [] };
      const versandLns = (vlns || []).map((x: Obj) => ({ id: x.dok_id, nummer: x.nummer }));
      const an = await K.graphAnhaenge({ token: t.token, postfach: adresse, messageId: n.id, fetchFn: fetch });
      if (!an.ok) continue;
      const wahl = K.pdfAnhaengeAuswahl(an.anhaenge);
      for (const k of Object.keys(abgelehnt) as (keyof typeof abgelehnt)[]) abgelehnt[k] += wahl.abgelehnt[k];
      for (const a of wahl.behalten) {
        const z = K.anhangZuordnen(a, { nummern: p.nummern, versandLns });
        const { data: id } = await sb.rpc("ln_mail_eingang_ablegen", { p_postfach: adresse, p_graph_id: n.id,
          p_anhang_name: String(a.name).slice(0, 255), p_inhalt: a.contentBytes, p_conversation_id: p.conversation_id,
          p_nummern: p.nummern, p_dok_id: z && z.ln_id ? z.ln_id : null, p_via: z ? z.via : p.via, p_empfangen_am: n.receivedDateTime || null });
        if (id) neu += 1;
      }
    }
  }
  await sb.rpc("ln_mail_eingang_seit", { p_neu: max });
  log({ ereignis: "eingang", ok: true, neu, abgelehnt });
  return { ok: true, neu, abgelehnt };
}

const MELDUNG: Record<string, string> = {
  aus: "E-Mail-Versand ist ausgeschaltet.",
  nicht_eingerichtet: "E-Mail-Versand nicht eingerichtet.",
  nicht_freigegeben: "Nur freigegebene Leistungsnachweise werden versendet.",
  kein_absender: "Kein Absender bereit (Testmail fehlt oder abwesend).",
  keine_empfaenger: "Keine Empfänger eingetragen.",
  berechtigung: "Diese Adresse ist für den Versand nicht freigegeben.",
  nichts: "Keine freigegebenen Leistungsnachweise in diesem Zeitraum.",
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
    const dienst = gleich(req.headers.get("authorization") || "", `Bearer ${key}`);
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
    if (!(await schalterAn(sb))) return antworten({ ok: false, grund: "aus", meldung: MELDUNG.aus });
    const bereit = K.graphBereit(env);
    if (aktion === "faellig") {
      if (!bereit) return antworten({ ok: false, grund: "nicht_eingerichtet", meldung: MELDUNG.nicht_eingerichtet });
      const versand = await faellig(sb, env);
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
      await sb.rpc("ln_mail_testmail_ergebnis", { p_adresse: adresse, p_ok: r.ok, p_fehler: r.ok ? null : r.fehler });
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
      const lns = await lnsDerPeriode(sb, projekt, periode);
      if (aktion === "vorschau") {
        const v = K.versandVorbereiten({ projekt, global, absender: abs, lns: lns.filter((l: Obj) => !l.versand), periode, ich, firma: global.firma, nummer: NUMMER, textOverride: b.text ?? null });
        return antworten({ ok: true, periode, lns: lns.map((l: Obj) => ({ id: l.id, nummer: l.nummer, freigegeben: l.freigegeben, versand: l.versand })),
          vorschau: v.ok ? { absender: v.auftrag.absender, betreff: v.auftrag.betreff, text: v.auftrag.text, empfaenger: v.auftrag.empfaenger, anzahl: v.auftrag.lns.length } : null,
          grund: v.ok ? null : v.grund, meldung: v.ok ? null : MELDUNG[v.grund] || null, eingerichtet: bereit });
      }
      if (!bereit) return antworten({ ok: false, grund: "nicht_eingerichtet", meldung: MELDUNG.nicht_eingerichtet });
      if (aktion === "erneut" && String(b.grund || "").trim().length < 3) return antworten({ ok: false, grund: "grund_fehlt" }, 400);
      const glSchluessel = `${projekt.key}:${periode.schluessel}`.replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200);
      const alt = await sb.rpc("ln_mail_termin_markieren", { p_projekt_key: projekt.key, p_periode: periode.schluessel, p_art: "nachgeholt" });
      if (alt.data === "verpasst") await sb.rpc("ln_mail_glocke_zurueck", { p_art: "nachholen", p_schluessel: glSchluessel });
      const auswahl = aktion === "erneut" ? lns.filter((l: Obj) => l.freigegeben) : lns.filter((l: Obj) => l.freigegeben && !l.versand);
      const r = await versenden(sb, env, { projekt, global, abs, periode, lns: auswahl, art: aktion === "erneut" ? "erneut" : "manuell",
        grund: aktion === "erneut" ? String(b.grund).trim().slice(0, 500) : null, ich, von: uid, text: b.text ?? null });
      return antworten({ ...r, meldung: r.ok ? null : MELDUNG[String(r.grund)] || null });
    }
    return antworten({ ok: false, grund: "aktion" }, 400);
  } catch (e) {
    const code = e && typeof e === "object" && "code" in e ? String((e as { code?: unknown }).code).replace(/[^A-Za-z0-9]/g, "").slice(0, 10) : "";
    log({ fehler: "lauf", code });
    return antworten({ ok: false, grund: "lauf", code }, 500);
  }
});
