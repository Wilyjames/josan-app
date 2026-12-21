// ============================================================
//  M10-C2 (04.12.2026) · OFFENBACH — L'EDGE `ln-mail` SIMULÉE POUR LE BANC CHROMIUM (JAMAIS UN ENVOI RÉEL).
//  supabase/functions/ln-mail/index.ts tourne sous Deno, contre Supabase et Microsoft Graph : rien de cela n'existe
//  dans le banc. Ce fichier est le PORT en Node des actions UTILISATEUR de index.ts (testmail, vorschau, senden,
//  erneut — lignes 327-408 de la base ecb654f141), avec :
//    · le VRAI noyau pur `supabase/functions/ln-mail/kern.js` (choix de l'Absender, des destinataires, message
//      standard, objet « [LN …] », règle « nur freigegebene », découpe des pièces, marque) ;
//    · les VRAIES fonctions SQL du serveur (migrations 20261203001200 et suivantes) jouées sur PGlite sous le rôle
//      `service_role` (ln_mail_lns, ln_mail_versand_beginnen, ln_mail_freigabe_pruefen, ln_mail_versand_ergebnis,
//      ln_mail_testmail_ergebnis, ln_mail_termin_markieren, ln_mail_glocke…, hat_recht_fuer) ;
//    · un Microsoft de papier (`postausgang`) : jeton, POST /sendMail → 202 et le message est RANGÉ ici pour que le
//      banc le lise (objet, texte, destinataires, pièces), recherche dans « Gesendete Elemente » par la marque.
//  Ce qui n'est PAS prouvé ici (et le rapport le dit) : index.ts lui-même (Deno, CORS, secrets), Graph réel, le tic
//  pg_cron (`faellig`) et la lecture des retours (`eingang`).
// ============================================================
import * as K from "../../../supabase/functions/ln-mail/kern.js";
import { lnMailBetreff, lnNummerParse } from "../../modules/ln/lnNummerKern.js";

const NUMMER = { betreff: lnMailBetreff, parse: lnNummerParse };
const MELDUNG = {
  aus: "E-Mail-Versand ist ausgeschaltet.", nicht_eingerichtet: "E-Mail-Versand nicht eingerichtet.",
  nicht_freigegeben: "Nur freigegebene Leistungsnachweise werden versendet.", kein_absender: "Kein Absender bereit (Testmail fehlt oder abwesend).",
  keine_empfaenger: "Keine Empfänger eingetragen.", berechtigung: "Diese Adresse ist für den Versand nicht freigegeben.",
  nichts: "Keine freigegebenen Leistungsnachweise in diesem Zeitraum.", text_zu_lang: "Der Text ist zu lang (höchstens 8000 Zeichen).",
  anr_mehrdeutig: "Diese A-Nummer gehört zu mehreren Büro-Projekten — LN ohne Projektzuordnung werden nicht versendet.",
};
const ENV = { MS_TENANT_ID: "banc-tenant", MS_CLIENT_ID: "banc-client", MS_CLIENT_SECRET: "banc-kein-geheimnis" };   // valeurs de papier, aucun secret

/** Le Microsoft de papier : tout ce que l'edge « envoie » atterrit dans `gesendet`. `verweigert` : adresses que Graph refuse (403). */
export function postausgang({ verweigert = [] } = {}) {
  const gesendet = [];
  const antwort = (status, body) => ({ status, text: async () => (body == null ? "" : JSON.stringify(body)) });
  const fetchFn = async (url, init = {}) => {
    const u = String(url);
    if (u.includes("/oauth2/")) return antwort(200, { access_token: "banc-token", expires_in: 3600 });
    const m = u.match(/\/users\/([^/]+)\//); const absender = m ? decodeURIComponent(m[1]) : "";
    if (u.endsWith("/sendMail")) {
      if (verweigert.includes(absender)) return antwort(403, { error: { code: "ErrorAccessDenied" } });
      const b = JSON.parse(init.body || "{}"); const msg = b.message || {};
      gesendet.push({ absender, betreff: msg.subject, text: msg.body && msg.body.content, textArt: msg.body && msg.body.contentType,
        an: (msg.toRecipients || []).map((x) => x.emailAddress.address), cc: (msg.ccRecipients || []).map((x) => x.emailAddress.address),
        bcc: (msg.bccRecipients || []).map((x) => x.emailAddress.address),
        anhaenge: (msg.attachments || []).map((a) => ({ name: a.name, typ: a.contentType, kopf: Buffer.from(String(a.contentBytes || "").slice(0, 16), "base64").toString("latin1").slice(0, 5), b64: String(a.contentBytes || "").length })),
        marke: ((msg.singleValueExtendedProperties || [])[0] || {}).value || null,
        kopf: Object.fromEntries((msg.internetMessageHeaders || []).map((h) => [h.name, h.value])), sentItems: b.saveToSentItems === true });
      return antwort(202, null);
    }
    if (u.includes("/mailFolders/sentitems/messages")) {
      const q = decodeURIComponent(u.replace(/\+/g, " ")); const mm = q.match(/ep\/value eq '([^']+)'/);
      const i = mm ? gesendet.findIndex((g) => g.absender === absender && g.marke === mm[1]) : -1;
      return antwort(200, { value: i >= 0 ? [{ id: `banc-msg-${i + 1}`, conversationId: `banc-conv-${i + 1}`, internetMessageId: `<banc-${i + 1}@example.invalid>` }] : [] });
    }
    return antwort(404, { error: { code: "banc_unbekannt" } });
  };
  return { gesendet, fetchFn };
}

/** Rend `edge(name, { sub, konto, body, db })` pour weltStarten. `seriell` = la file de la base (PgRest.seriell). */
export function lnMailEdge({ post, jetzt = () => new Date() }) {
  return async function edge(name, { sub, konto, body, db }) {
    if (name !== "ln-mail") return { status: 404, body: { message: "edge inconnue" } };
    const seriell = (fn) => { const k = db.__kette || Promise.resolve(); const p = k.then(fn, fn); db.__kette = p.catch(() => {}); return p; };
    const sql = (text, params = []) => seriell(() => db.transaction(async (tx) => { await tx.exec("set local role service_role"); return (await tx.query(text, params)).rows; }));
    const rpc = async (fn, args) => {
      const namen = Object.keys(args);
      try { const rows = await sql(`select public.${fn}(${namen.map((n, i) => `${n} => $${i + 1}`).join(", ")}) as r`, namen.map((n) => (args[n] !== null && typeof args[n] === "object" && !Array.isArray(args[n]) ? JSON.stringify(args[n]) : args[n])));
        return { data: rows[0] ? rows[0].r : null, error: null }; }
      catch (e) { return { data: null, error: { code: e.code || "P0001", message: String(e.message || e) } }; }
    };
    const kvLesen = async (key) => { const r = (await sql("select value from public.app_state where key = $1", [key]))[0]; if (!r) return null; return typeof r.value === "string" ? JSON.parse(r.value) : r.value; };
    const b = body && typeof body === "object" && !Array.isArray(body) ? body : {};
    const aktion = String(b.aktion || "");
    const antworten = (o, status = 200) => ({ status, body: o });
    // --- l'identité : JWT + sonder.ln_mail_senden, jugé AU SERVEUR (index.ts 346-353)
    if (!sub) return antworten({ ok: false, grund: "anmeldung" }, 401);
    const r0 = await rpc("hat_recht_fuer", { p_uid: sub, p_recht: "sonder.ln_mail_senden" });
    if (r0.error || r0.data !== true) return antworten({ ok: false, grund: "recht" }, 403);
    const uid = sub; const ich = String(konto.email || "").toLowerCase() || null;
    if (aktion === "faellig") return antworten({ ok: false, grund: "recht" }, 403);
    if (b.text != null && (typeof b.text !== "string" || b.text.length > K.TEXT_MAX)) return antworten({ ok: false, grund: "text_zu_lang", meldung: MELDUNG.text_zu_lang }, 400);
    const rf = (await sql("select value from public.app_config where key = 'read_from'"))[0];
    if (!(rf && rf.value && rf.value[K.SCHALTER] === "an")) return antworten({ ok: false, grund: "aus", meldung: MELDUNG.aus });
    const bereit = K.graphBereit(ENV);
    if (aktion === "testmail") {
      const adresse = String(b.adresse || "").toLowerCase();
      const a = (await sql("select adresse from public.ln_mail_absender where adresse = $1", [adresse]))[0];
      if (!a) return antworten({ ok: false, grund: "unbekannt" }, 404);
      const t = await K.graphToken(ENV, post.fetchFn);
      const r = t.ok ? await K.graphTestmail({ token: t.token, absender: adresse, fetchFn: post.fetchFn }) : { ok: false, fehler: t.fehler, klasse: "berechtigung" };
      await rpc("ln_mail_testmail_ergebnis", { p_adresse: adresse, p_ok: r.ok, p_fehler: r.ok ? null : r.fehler });
      return antworten(r.ok ? { ok: true } : { ok: false, grund: r.klasse, meldung: r.klasse === "berechtigung" || r.klasse === "postfach" ? MELDUNG.berechtigung : `Fehler ${r.fehler}` });
    }
    if (aktion === "vorschau" || aktion === "senden" || aktion === "erneut") {
      // --- kontext (index.ts 68-90)
      const projekte = (await kvLesen("state:projekte")) || [];
      const einst = await sql("select * from public.ln_mail_einstellungen");
      const absender = await sql("select adresse, testmail_status, abwesend, aktiv, konto from public.ln_mail_absender");
      const g = einst.find((e) => e.projekt_key === "*") || {};
      const proEinst = new Map(einst.filter((e) => e.projekt_key !== "*").map((e) => [e.projekt_key, e]));
      const abs = absender.map((a) => ({ ...a, testmail_ok: a.testmail_status === "ok" }));
      const buero = (Array.isArray(projekte) ? projekte : []).filter((p) => p && !p.archiviert && p.ln_modus === "infrago_buero");
      const projektSicht = (p, e) => { const anrs = Array.isArray(p.anrs) ? p.anrs.map((a) => String(a).trim()).filter(Boolean) : [];
        return { key: String(p.id), name: String(p.titel || ""), anrs, anummer: anrs.join(", ") || String(p.pnr || ""), baustelle: Array.isArray(p.baustellen) ? p.baustellen.join(", ") : "",
          einstellungen: e ? { zustaendig: e.zustaendig, vertretung: e.vertretung, empfaenger: { an: e.an, cc: e.cc, bcc: e.bcc }, betreff: e.betreff, text: e.text, aktiv: e.aktiv === true } : { aktiv: false }, plan: { ...(e && e.plan) } }; };
      const global = { empfaenger: { an: g.an, cc: g.cc, bcc: g.bcc }, betreff: g.betreff, text: g.text, plan: { ...(g.plan || {}) }, firma: String((g.plan && g.plan.firma) || "Josan GmbH") };
      const p = buero.find((x) => String(x.id) === String(b.projekt_key || ""));
      if (!p) return antworten({ ok: false, grund: "projekt" }, 404);
      const projekt = projektSicht(p, proEinst.get(String(p.id)));
      const plan = K.planNormal({ ...global.plan, ...projekt.plan });
      const tag = /^\d{4}-\d{2}-\d{2}$/.test(String(b.tag || "")) ? String(b.tag) : ((K.letzterTermin({ ...plan, pausiert: false, rhythmus: plan.rhythmus === "manuell" ? "woechentlich" : plan.rhythmus }, jetzt()) || {}).tag || K.berlin(jetzt()).datum);
      const periode = b.tag ? K.periodeVonTag(tag, plan.periode) : K.periodeFuer(tag, plan.periode);
      // --- lnsDerPeriode (index.ts 91-108)
      const abgewiesen = [];
      const bueroSichten = buero.map((x) => projektSicht(x, proEinst.get(String(x.id))));
      const roh = await sql("select * from public.ln_mail_lns($1::date, $2::date)", [periode.von, periode.bis]);
      const rows = roh.filter((r) => { const z = K.lnGehoertZuProjekt({ projekt: r.projekt, anr: r.anr, variante: r.variante }, projekt, bueroSichten);
        if (!z.ja && (z.grund === "anr_mehrdeutig" || z.grund === "variante")) abgewiesen.push({ id: r.dok_id, nummer: r.nummer, grund: z.grund }); return z.ja; });
      const ids = rows.map((r) => r.dok_id);
      const vl = ids.length ? await sql("select l.dok_id, l.version, l.erneut, l.versand_id, v.status from public.ln_mail_versand_ln l left join public.ln_mail_versand v on v.id = l.versand_id where l.dok_id = any($1::text[])", [ids]) : [];
      const reserviert = new Map(); for (const v of vl) if (!v.erneut) reserviert.set(`${v.dok_id}:${v.version}`, { status: v.status || "laeuft", id: v.versand_id });
      const lns = rows.map((r) => ({ id: r.dok_id, version: r.version, nummer: r.nummer, freigegeben: r.freigegeben === true, datei_id: r.datei_id, tag: r.tag, zustand: r.zustand,
        versand: (reserviert.get(`${r.dok_id}:${r.version}`) || {}).status || null, versand_id: (reserviert.get(`${r.dok_id}:${r.version}`) || {}).id || null }));
      if (aktion === "vorschau") {
        const v = K.versandVorbereiten({ projekt, global, absender: abs, lns: lns.filter((l) => !l.versand), periode, ich, firma: global.firma, nummer: NUMMER, textOverride: b.text ?? null });
        return antworten({ ok: true, periode, lns: lns.map((l) => ({ id: l.id, nummer: l.nummer, freigegeben: l.freigegeben, versand: l.versand })),
          vorschau: v.ok ? { absender: v.auftrag.absender, betreff: v.auftrag.betreff, text: v.auftrag.text, empfaenger: v.auftrag.empfaenger, anzahl: v.auftrag.lns.length } : null,
          grund: v.ok ? null : v.grund, meldung: v.ok ? null : MELDUNG[v.grund] || null, eingerichtet: bereit, abgewiesen });
      }
      if (aktion === "erneut" && String(b.grund || "").trim().length < 3) return antworten({ ok: false, grund: "grund_fehlt" }, 400);
      await rpc("ln_mail_termin_markieren", { p_projekt_key: projekt.key, p_periode: periode.schluessel, p_art: "nachgeholt" });
      const auswahl = aktion === "erneut" ? lns.filter((l) => l.freigegeben) : lns.filter((l) => l.freigegeben && !l.versand);
      // --- versenden (index.ts 111-159)
      const art = aktion === "erneut" ? "erneut" : "manuell"; const grund = aktion === "erneut" ? String(b.grund).trim().slice(0, 500) : null;
      const v = K.versandVorbereiten({ projekt, global, absender: abs, lns: auswahl, periode, ich, firma: global.firma, nummer: NUMMER, textOverride: b.text ?? null });
      if (!v.ok) return antworten({ ok: false, grund: v.grund, meldung: MELDUNG[String(v.grund)] || null });
      const a = v.auftrag;
      const schluessel = art === "erneut" ? `${a.schluessel}|erneut|${Date.now()}` : a.schluessel;
      const alle = [...a.empfaenger.an, ...a.empfaenger.cc, ...a.empfaenger.bcc];
      const hashes = await Promise.all(alle.map((x) => K.adresseHash(x)));
      let bb;
      try { bb = (await sql(`select public.ln_mail_versand_beginnen(p_projekt_key => $1, p_periode_schluessel => $2, p_von => $3::date, p_bis => $4::date, p_inhalt => $5, p_art => $6,
          p_grund => $7, p_absender => $8, p_empfaenger_anzahl => $9, p_lns => $10::jsonb, p_ausgeloest_von => $11::uuid, p_empfaenger_hash => $12::text[]) as r`,
      [projekt.key, periode.schluessel, periode.von, periode.bis, schluessel, art, grund, a.absender, alle.length,
        JSON.stringify(a.lns.map((l) => ({ dok_id: l.id, version: l.version, nummer: l.nummer || null, datei_id: l.datei_id }))), uid, hashes]))[0].r; }
      catch (e) { const gr = e.code === "22023" ? "nicht_freigegeben" : e.code === "23505" ? "schon_gesendet" : e.code === "55000" ? "aus" : "db";
        return antworten({ ok: false, grund: gr, meldung: MELDUNG[gr] || null, sqlstate: e.code || null, sqltext: String(e.message || e).slice(0, 200) }); }
      if (!bb.neu) return antworten({ ok: true, versand_id: bb.id, schon: true, status: bb.status, meldung: null });
      const von = bb.wieder && bb.absender ? bb.absender : a.absender;
      const fertig = (ok, r) => rpc("ln_mail_versand_ergebnis", { p_id: bb.id, p_ok: ok, p_message_id: r.message_id || null, p_internet_message_id: r.internet_message_id || null, p_conversation_id: r.conversation_id || null, p_fehler: r.fehler || null });
      const glocke = (text) => rpc("ln_mail_glocke", { p_art: "fehler", p_schluessel: String(bb.id), p_titel: "LN-Versand fehlgeschlagen", p_text: `${projekt.name} · ${periode.zeitraum}: ${text}`, p_daten: { versand_id: bb.id, projekt: projekt.key, periode: periode.schluessel } });
      const anhaenge = [];
      for (const l of a.lns) {
        const o = await kvLesen("file:" + l.datei_id);
        const pdf = K.pdfAusDatei(o && typeof o.data === "string" ? o : null);
        if (!pdf || pdf.bytes > K.ANHANG_MAX_BYTES) { await fertig(false, { fehler: pdf ? "anhang_zu_gross" : "pdf_fehlt" }); await glocke(`PDF ${pdf ? "zu groß" : "fehlt"}.`);
          return antworten({ ok: false, grund: "pdf", versand_id: bb.id, meldung: null }); }
        anhaenge.push({ name: K.anhangName(l), base64: pdf.base64 });
      }
      const t = await K.graphToken(ENV, post.fetchFn);
      if (!t.ok) { await fertig(false, { fehler: t.fehler }); return antworten({ ok: false, grund: "token", versand_id: bb.id }); }
      const r = await K.versandAusfuehren({ token: t.token, fetchFn: post.fetchFn, absender: von, betreff: a.betreff, text: a.text, empfaenger: a.empfaenger, anhaenge, marke: bb.marke,
        kopf: a.lns.map((l) => `${l.id}:${l.version}`).join(","), wieder: !!bb.wieder, internetMessageId: bb.internet_message_id || null, warten: async () => {},
        pruefen: async () => (await rpc("ln_mail_freigabe_pruefen", { p_id: bb.id })).data === true });
      if (r.abgebrochen) { await glocke("Ein LN ist nicht mehr freigegeben — nichts wurde gesendet."); return antworten({ ok: false, grund: "nicht_freigegeben", versand_id: bb.id, meldung: MELDUNG.nicht_freigegeben }); }
      await fertig(r.ok, r);
      if (r.ok) await rpc("ln_mail_glocke_zurueck", { p_art: "fehler", p_schluessel: String(bb.id) }); else await glocke(`Versand fehlgeschlagen (${r.fehler}). Im LN-Versand « Erneut senden ».`);
      return antworten(r.ok ? { ok: true, versand_id: bb.id, lns: a.lns.length, wiedergefunden: !!r.wiedergefunden, meldung: null } : { ok: false, grund: r.klasse, fehler: r.fehler, versand_id: bb.id, meldung: MELDUNG[String(r.klasse)] || null });
    }
    return antworten({ ok: false, grund: "aktion" }, 400);
  };
}
export { K };
