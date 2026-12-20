// ============================================================
//  M10-C1 (04.12.2026) — LE MONDE ET LES GESTES du banc « circuit serveur Offenbach » (PGlite).
//  Aucun code applicatif n'est modifié : ce fichier ne fait qu'APPELER
//   · les fonctions PURES de l'app (préparation du LN, objet document, signature, correction, noyau du mail,
//     moteur du Nachtrag-Modell), telles qu'elles sont ;
//   · les PORTES du serveur (plan_woche_schreiben_zeile, app_state sous RLS, dokument_setzen, ln_nummer_ziehen,
//     ln_nummer_zuordnen, verlauf_anhaengen, ln_mail_*), sous le rôle du profil qui fait le geste en vrai.
//  Monde = toutes les migrations + seed + droits de PRODUCTION + 16 comptes (droits-fuites/_basis.js),
//  clés Offenbach AN comme en prod depuis le 04.12 (journal des poses) : ln:projekt_buero_1203,
//  projekte:nachtrag_modell_1203, projekte:nachtrag_motiv_server_1203, ln:mail_ms_1203.
//  DONNÉES INVENTÉES : projet « BS ERF Nordkai » (E990000101), Kunde « Infrago », ln_modus infrago_buero,
//  1 Los de 17 positions (prix et quantités inventés), personnes « P-… », adresses @example.com.
//  Aucun envoi réel : Microsoft Graph est un faux `fetch` local.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";
import { PAUSE_DEF, setPausenregel } from "../../lib/lohn.js";
import { planAbleiten } from "../../lib/dokument/planFolger.js";
import { checklisteGrappen } from "../../lib/checkliste.js";
import { neuesDokument, normDokument, entscheidungEintrag, D_FREIGABE, D_FREIGABE_ZURUECK, zelleSetzen } from "../../lib/dokument/objekt.js";
import { zonenVon, unterschreiben } from "../../lib/dokument/unterschrift.js";
import { korrekturPlan, KORREKTUR_SCHICHT, LN_MANAGER_HERKUNFT } from "../../lib/dokument/korrektur.js";
import { BUERO_ZONE_ID, LNW_VARIANTE_INFRAGO_BUERO } from "../../lib/lnwInfragoBuero.js";
import { lnProjektBueroSetzen } from "../../modules/ln/projektBuero.js";
import { lnNummerFormat, lnNummerParse, lnMailBetreff } from "../../modules/ln/lnNummerKern.js";
import * as K from "../../../supabase/functions/ln-mail/kern.js";

export { KONTEN, K, BUERO_ZONE_ID, LNW_VARIANTE_INFRAGO_BUERO, D_FREIGABE, D_FREIGABE_ZURUECK };

// ---------------------------------------------------------------- données inventées
export const PROJEKT_ID = "erf-c1-nordkai";
export const PNR = "E990000101";
export const LOS_ID = `los_${PNR}`;
export const TITEL = "BS ERF Nordkai";
export const ZEITRAUM = Object.freeze({ von: "2026-12-01", bis: "2027-12-31" });
const OZ = ["01.01.0010", "01.01.0020", "01.01.0030", "01.01.0040", "01.01.0050", "01.02.0010", "01.02.0020", "01.02.0030", "01.02.0040",
  "01.02.0050", "03.01.0010", "03.01.0020", "03.01.0030", "03.01.0040", "03.02.0010", "03.02.0020", "03.02.0030"];
const EINHEIT = ["h", "ZSS", "h", "h", "h", "h", "ZSS", "h", "h", "h", "St", "d", "St", "St", "ZSS", "d", "d"];
/** 17 positions : numéros au format du LV (sans point final, comme lvImport), textes, prix et quantités INVENTÉS. */
export const LV = Object.freeze(OZ.map((nr, i) => Object.freeze({ nr, kurztext: `[${EINHEIT[i]}] Erfundene Position ${String(i + 1).padStart(2, "0")}`,
  einheit: EINHEIT[i], preis: 10 + i, mengeLV: 100 * (i + 1), mengeNT: 0 })));
export const LV_NETTO_CT = LV.reduce((s, p) => s + Math.round(p.preis * 100) * p.mengeLV, 0);

/** Le projet, à la forme exacte de l'outil de pose de M3 (scripts/daten/offenbach-projekte-anlegen.mjs#projektEintrag). */
export function projektEintrag() {
  return {
    id: PROJEKT_ID, titel: TITEL, kunde: "Infrago", pnr: PNR, shareId: "", sap: "", anrs: [],
    zeitraum: { ...ZEITRAUM }, budget: { gesamt: 0 }, preise: {}, sollStunden: {}, sollMaterial: [], sollPersonal: "", anforderungen: "",
    angelegt: "2026-12-04T09:00:00.000Z", von_wem: null,
    ln_modus: "infrago_buero",
    vertrag: { auftraggeber: "Auftraggeber AG (erfunden)", vergabeNr: "99TST00101", massnahme: "Maßnahme Nordkai (erfunden)" },
    lose: [{ id: LOS_ID, projektNr: PNR, titel: TITEL, kurz: "Los 101", zeitraum: { ...ZEITRAUM }, bestellNr: "",
      positionen: LV.map((x) => ({ ...x })), abrufe: [], rechnungsSchluessel: [] }],
  };
}

export const WOCHE_TAG = "14.12-20.12.26";
const tg = (pnr) => ["06:00-14:30", "Infrago", "", "", "", "", "", "", "", "", pnr, "", ""];
const zeile = (funktion, name) => [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 3 ? [funktion, name, "", ""] : ["", "", "", ""]));
/** La semaine KW 51 (14.12.–20.12.2026) : un Kasten « BS ERF Nordkai », Kunde Infrago, Projekt-Nr. du projet sur Lu–Me,
 *  1 Sakra + 2 Sipo (personnes INVENTÉES), 06:00–14:30. */
export const wocheBauen = () => packWeek(unpackWeek({ tag: WOCHE_TAG, monday: "2026-12-14T00:00:00.000Z",
  blocks: [{ a: "Erfundener Kai 1", rn: "", t: Array(7).fill(TITEL), d: [tg(PNR), tg(PNR), tg(PNR), null, null, null, null],
    p: [zeile("150 SA", "P-Sakra Muster"), zeile("100 SI", "P-01 Muster"), zeile("100 SI", "P-02 Muster")], m: [] }] }));
export const TAGE = ["2026-12-14", "2026-12-15", "2026-12-16"];
export const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
export const PDF_DATEN = "data:application/pdf;base64,JVBERi0xLjQKJUVPRgo=";

// ---------------------------------------------------------------- le monde
const SCHALTER_AN = ["ln:projekt_buero_1203", "projekte:nachtrag_modell_1203", "projekte:nachtrag_motiv_server_1203", "ln:mail_ms_1203"];

export async function weltAufbauen() {
  const db = await basisAufbauen();
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  // la pose de 20261203001200 sème le droit neuf ; basisAufbauen remet les droits de PRODUCTION d'avant ce lot : on rejoue le semis
  await q(`insert into public.role_permissions (rolle, permission) values ('ln_manager', 'sonder.ln_mail_senden'),
    ('geschaeftsfuehrung', 'sonder.ln_mail_senden'), ('administrator', 'sonder.ln_mail_senden') on conflict do nothing`);
  // le décor donne TOUT à authenticated après les migrations ; la prod garde les droits de la migration : ses lignes revoke/grant, rejouées
  const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261203001200_ln_mail.sql"), "utf8");
  await db.exec(mig.slice(mig.indexOf("revoke all on public.ln_mail_absender"), mig.indexOf("do $pol$")));
  for (const s of SCHALTER_AN) await schalter(db, s, true);
  // en prod la clé existe depuis toujours ; ici elle naît vide
  await q("insert into public.app_state (key, value, version) values ('state:dokumente', '[]', 1) on conflict (key) do nothing");
  lnProjektBueroSetzen(true);   // la clé CLIENT (la carte read_from n'est pas chargée dans un banc)
  setPausenregel(PAUSE_DEF());
  return db;
}
export const schalter = (db, cle, an) => db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text))
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text)`, [cle, an ? "an" : "aus"]);

/** Un geste sous le compte `wer` (rôle authenticated, RLS active), dans SA transaction : validé, ou annulé avec le code. */
export async function alsProfil(db, wer, fn) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await fn((sql, p) => db.query(sql, p).then((x) => x.rows));
    await db.exec("commit");
    return { ok: true, r };
  } catch (e) {
    await db.exec("rollback");
    return { ok: false, code: e.code || null, message: String(e.message || e).slice(0, 300) };
  }
}
/** Le service (edge function, cron) : sans RLS. */
export const dienst = (db) => async (sql, p) => (await db.query(sql, p)).rows;

export async function kvLesen(db, key) {
  const r = (await db.query("select value, version from public.app_state where key = $1", [key])).rows[0];
  if (!r) return null;
  let value = r.value;
  try { value = typeof r.value === "string" ? JSON.parse(r.value) : r.value; } catch { /* texte brut */ }
  return { value, version: Number(r.version) };
}
/** L'écriture ENTIÈRE d'une clé par un profil (le chemin du stockage : CAS sur la version lue). */
export async function kvSchreiben(db, wer, key, value) {
  const text = JSON.stringify(value);
  return alsProfil(db, wer, async (q) => {
    const alt = (await q("select version from public.app_state where key = $1", [key]))[0];
    if (!alt) { await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [key, text]); return 1; }
    const r = await q("update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning version", [text, key, alt.version]);
    if (!r.length) { const e = new Error("aucune ligne écrite (RLS ou CAS)"); e.code = "KEIN_TREFFER"; /* code du BANC, pas un SQLSTATE : la RLS filtre sans erreur */ throw e; }
    return Number(r[0].version);
  });
}
/** Modifie UNE entrée d'une clé-liste (lue au serveur, réécrite par le profil). */
export async function listeAendern(db, wer, key, id, aendern) {
  const kv = await kvLesen(db, key);
  const liste = kv && Array.isArray(kv.value) ? kv.value : [];
  const da = liste.some((x) => x && x.id === id);
  const neu = da ? liste.map((x) => (x && x.id === id ? aendern(x) : x)) : [...liste, aendern(null)];
  return kvSchreiben(db, wer, key, neu);
}
export const projektLesen = async (db) => ((await kvLesen(db, "state:projekte")) || { value: [] }).value.find((p) => p && p.id === PROJEKT_ID) || null;
export const projektAendern = (db, wer, aendern, id = PROJEKT_ID) => listeAendern(db, wer, "state:projekte", id, aendern);

/** Une fiche de state:dokumente par la porte de la fiche (dokument_setzen, CAS sur la version lue). */
export async function dokSetzen(db, wer, dok) {
  return alsProfil(db, wer, async (q) => {
    const v = (await q("select version from public.app_state where key = 'state:dokumente'"))[0].version;
    const r = (await q("select public.dokument_setzen('state:dokumente', $1, $2) r", [JSON.stringify(dok), v]))[0].r;
    if (!r || r.ok !== true) { const e = new Error(`dokument_setzen : ${JSON.stringify(r)}`); e.code = "DOK_NEIN"; throw e; }
    return r;
  });
}
export const dokLesen = async (db, id) => ((await kvLesen(db, "state:dokumente")) || { value: [] }).value.find((d) => d && d.id === id) || null;

// ---------------------------------------------------------------- les gestes du circuit
/** ② Le plan : la semaine par la porte de l'app, sous l'Einsatzleitung. */
export const planSchreiben = (db, wer = "einsatzleiter") => alsProfil(db, wer, async (q) =>
  (await q("select public.plan_woche_schreiben_zeile($1, $2::jsonb, null) r", [WOCHE_TAG, JSON.stringify(wocheBauen())]))[0].r);

/** ③ La dérivation PURE du planFolger (planFolger.js#planAbleiten) : semaine lue AU SERVEUR, projets Büro lus au serveur
 *  (comme bueroProjekteLesen sous la clé). Rend { ab, gruppe }. */
export function planAbleitenAusWoche(woche, projekte) {
  const weeks = [unpackWeek(woche)];
  const gruppe = [...checklisteGrappen({ weeks })][0] || null;
  return { gruppe, ab: planAbleiten({ weeks, stammdaten: null, bueroProjekte: projekte }, gruppe) };
}
/** ③ La naissance d'un LN Büro comme la porte de l'app la fait (planFolger → ablage.nachfuehren, ablage.js:660-682) :
 *  tirage du numéro au serveur (lnNummerHolen = ln_nummer_ziehen), fiche neuve (neuesDokument) qui porte lnProjekt / lnSchicht /
 *  lnNummer (ablage.js:682), rangée par dokument_setzen, puis inscription au journal (ln_nummer_zuordnen). */
export async function lnGebaeren(db, { id, entwurf, wer = "einsatzleiter", jetzt = "2026-12-10T08:00:00.000Z", projektId = PROJEKT_ID } = {}) {
  const projekt = ((await kvLesen(db, "state:projekte")) || { value: [] }).value.find((p) => p && p.id === projektId);
  const jahr = Number(String(entwurf.zeitraum.von).slice(0, 4));
  let nummer = null, n = null;
  const zieh = await alsProfil(db, wer, async (q) => (await q("select public.ln_nummer_ziehen($1, $2) n", [projekt.id, jahr]))[0].n);
  if (zieh.ok) { n = Number(zieh.r); nummer = lnNummerFormat(projekt.ln_buchstabe, jahr, n); }
  const dok = neuesDokument({ id, jetzt, erstelltVon: "Disposition", ...entwurf });
  if (String(entwurf.lnProjekt || "").trim()) { dok.lnProjekt = String(entwurf.lnProjekt).trim(); if (typeof entwurf.lnSchicht === "string") dok.lnSchicht = entwurf.lnSchicht.trim(); }
  if (nummer) dok.lnNummer = nummer;
  const fiche = normDokument(dok);
  const ablage = await dokSetzen(db, wer, fiche);
  let zuordnen = null;
  if (ablage.ok && nummer) zuordnen = await alsProfil(db, wer, async (q) => (await q("select public.ln_nummer_zuordnen($1, $2, $3, $4) r", [projekt.id, jahr, n, id]))[0].r);
  return { ok: ablage.ok, dok: fiche, nummer, n, jahr, zieh, ablage, zuordnen };
}
/** ④ La correction du LN-Manager : la première case libre du plan de correction reçoit `wert` (couche befund, origine ln-manager). */
export function korrigieren(gabarit, dok, wert = "9,5") {
  const plan = korrekturPlan(gabarit, dok);
  if (plan.refus) return { refus: plan.refus };
  for (const t of plan.tabellen || []) for (const z of t.zeilen || []) for (const c of z.zellen || []) {
    if (!c.frei || z.leer) continue;
    const r = zelleSetzen(dok, t.tabelle, z.zeile, c.feld, wert, KORREKTUR_SCHICHT, LN_MANAGER_HERKUNFT);
    const neu = r && r.dokument ? r.dokument : r;
    if (neu && !neu.refus && neu.id) return { dokument: normDokument({ ...neu, geaendertAm: "2026-12-17T08:30:00.000Z" }), zelle: { tabelle: t.tabelle, zeile: z.zeile, feld: c.feld, vorher: c.wert } };
    return { refus: (r && r.refus) || r };
  }
  return { refus: { code: "keine_freie_zelle" } };
}
/** ⑤ La signature du bureau sur le pad (geste pur de l'app), puis la variante figée sur la fiche. */
export function bueroUnterschreiben(gabarit, dok, { person = { name: "P-LN-Manager", drole: "lnb" }, zeit = "2026-12-17T09:00:00.000Z", konto = null } = {}) {
  const r = unterschreiben(dok, zonenVon(gabarit, dok), { zone: BUERO_ZONE_ID, person: konto ? { ...person, konto } : person, bild: STRICH, zeit, ereignisId: `ev-${dok.id}-buero` });
  if (r.refus) return r;
  return { ...r, dokument: normDokument({ ...r.dokument, variante: LNW_VARIANTE_INFRAGO_BUERO }) };
}
/** ⑥ La Freigabe : la décision de l'app (objekt.js#entscheidungEintrag), avec le PDF contrôlé (`nachher.dateiId`). */
export function freigabeEintragen(dok, { dateiId, von = "P-LN-Manager", am = "2026-12-17T09:30:00.000Z", art = D_FREIGABE } = {}) {
  const e = entscheidungEintrag({ art, am, von, version: dok.version, grund: "", ...(art === D_FREIGABE ? { beweise: ["erfunden"], nachher: { dateiId, empreinte: null } } : {}) });
  return normDokument({ ...dok, geaendertAm: am, entscheidungen: [...(dok.entscheidungen || []), e] });
}
/** Le PDF de la Freigabe, rangé comme un fichier de l'app (file:<id>). */
export const pdfAblegen = (db, wer, dateiId, name) => kvSchreiben(db, wer, `file:${dateiId}`, { name, type: "application/pdf", data: PDF_DATEN });

// ---------------------------------------------------------------- le mail (la colle de supabase/functions/ln-mail/index.ts, avec SES fonctions pures)
const NUMMER = { betreff: lnMailBetreff, parse: lnNummerParse };
export async function mailKontext(db) {
  const q = dienst(db);
  const projekte = ((await kvLesen(db, "state:projekte")) || { value: [] }).value;
  const einst = await q("select * from public.ln_mail_einstellungen");
  const absender = await q("select adresse, testmail_status, abwesend, aktiv, konto from public.ln_mail_absender");
  const g = einst.find((e) => e.projekt_key === "*") || {};
  const proEinst = new Map(einst.filter((e) => e.projekt_key !== "*").map((e) => [e.projekt_key, e]));
  const sicht = (p) => { const e = proEinst.get(String(p.id)); const anrs = Array.isArray(p.anrs) ? p.anrs.map((a) => String(a).trim()).filter(Boolean) : [];
    return { key: String(p.id), name: String(p.titel || ""), anrs, anummer: anrs.join(", ") || String(p.pnr || ""), baustelle: Array.isArray(p.baustellen) ? p.baustellen.join(", ") : "",
      einstellungen: e ? { zustaendig: e.zustaendig, vertretung: e.vertretung, empfaenger: { an: e.an, cc: e.cc, bcc: e.bcc }, betreff: e.betreff, text: e.text, aktiv: e.aktiv === true } : { aktiv: false }, plan: { ...(e && e.plan) } }; };
  const buero = projekte.filter((p) => p && !p.archiviert && p.ln_modus === "infrago_buero").map(sicht);
  return { buero, projekt: buero.find((p) => p.key === PROJEKT_ID) || null,
    global: { empfaenger: { an: g.an, cc: g.cc, bcc: g.bcc }, betreff: g.betreff, text: g.text, plan: { ...(g.plan || {}) }, firma: String((g.plan && g.plan.firma) || "Josan GmbH") },
    abs: absender.map((a) => ({ ...a, testmail_ok: a.testmail_status === "ok" })) };
}
/** Les LN du projet pour la période (ln_mail_lns = la règle d'or au serveur), avec leur état d'envoi. */
export async function mailLns(db, ctx, periode) {
  const q = dienst(db);
  const rows = (await q("select * from public.ln_mail_lns($1, $2)", [periode.von, periode.bis]))
    .filter((r) => K.lnGehoertZuProjekt({ projekt: r.projekt, anr: r.anr, variante: r.variante }, ctx.projekt, ctx.buero).ja);
  const out = [];
  for (const r of rows) {
    const v = (await q("select v.status, v.id from public.ln_mail_versand_ln l join public.ln_mail_versand v on v.id = l.versand_id where l.dok_id = $1 and l.version = $2 and not l.erneut", [r.dok_id, r.version]))[0];
    out.push({ id: r.dok_id, version: r.version, nummer: r.nummer, freigegeben: r.freigegeben === true, datei_id: r.datei_id, zustand: r.zustand, versand: v ? v.status : null, versand_id: v ? v.id : null });
  }
  return out;
}
/** Un envoi, comme `versenden()` de l'edge function : préparer → ouvrir (file d'attente) → PDF → règle d'or rejugée → Graph (FAUX) → résultat. */
export async function mailVersenden(db, { periode, lns, art = "termin", graph }) {
  const q = dienst(db);
  const ctx = await mailKontext(db);
  const v = K.versandVorbereiten({ projekt: ctx.projekt, global: ctx.global, absender: ctx.abs, lns, periode, firma: ctx.global.firma, nummer: NUMMER });
  if (!v.ok) return { ok: false, grund: v.grund };
  const a = v.auftrag;
  const alle = [...a.empfaenger.an, ...a.empfaenger.cc, ...a.empfaenger.bcc];
  const hashes = await Promise.all(alle.map((x) => K.adresseHash(x)));
  let b;
  try {
    b = (await q("select public.ln_mail_versand_beginnen($1, $2, $3, $4, $5, $6, null, $7, $8, $9::jsonb, null, $10) r", [ctx.projekt.key, periode.schluessel, periode.von, periode.bis,
      a.schluessel, art, a.absender, alle.length, JSON.stringify(a.lns.map((l) => ({ dok_id: l.id, version: l.version, nummer: l.nummer || null, datei_id: l.datei_id }))), hashes]))[0].r;
  } catch (e) { return { ok: false, grund: e.code, auftrag: a }; }
  const inDerSchlange = (await q("select status, absender, empfaenger_anzahl, marke from public.ln_mail_versand where id = $1", [b.id]))[0];
  if (!b.neu) return { ok: true, schon: true, versand_id: b.id, status: b.status, auftrag: a, inDerSchlange };
  const anhaenge = [];
  for (const l of a.lns) {
    const datei = await kvLesen(db, `file:${l.datei_id}`);
    const pdf = K.pdfAusDatei(datei && datei.value);
    if (!pdf) { await q("select public.ln_mail_versand_ergebnis($1, false, null, null, null, 'pdf_fehlt')", [b.id]); return { ok: false, grund: "pdf", versand_id: b.id, auftrag: a, inDerSchlange }; }
    anhaenge.push({ name: K.anhangName(l), base64: pdf.base64 });
  }
  const r = await K.versandAusfuehren({ token: "faux-jeton", fetchFn: graph.fetch, absender: a.absender, betreff: a.betreff, text: a.text, empfaenger: a.empfaenger, anhaenge,
    marke: b.marke, kopf: a.lns.map((l) => `${l.id}:${l.version}`).join(","), wieder: !!b.wieder, warten: async () => {},
    pruefen: async () => (await q("select public.ln_mail_freigabe_pruefen($1) ok", [b.id]))[0].ok === true });
  if (!r.abgebrochen) await q("select public.ln_mail_versand_ergebnis($1, $2, $3, $4, $5, $6)", [b.id, r.ok, r.message_id || null, r.internet_message_id || null, r.conversation_id || null, r.fehler || null]);
  return { ok: r.ok, versand_id: b.id, auftrag: a, inDerSchlange, anhaenge: anhaenge.map((x) => x.name), graph: r };
}
/** Microsoft Graph SIMULÉ : aucun réseau. Retient chaque /sendMail ; « Gesendete Elemente » rend le message marqué. */
export function fauxGraph() {
  const gesendet = [];
  const fetch = async (url, init = {}) => {
    const u = String(url);
    if (!u.startsWith("https://graph.microsoft.com/")) throw new Error(`appel hors Graph simulé : ${u.slice(0, 60)}`);
    if (/\/sendMail$/.test(u)) { gesendet.push({ url: u, body: JSON.parse(init.body) }); return new Response(null, { status: 202 }); }
    if (/sentitems\/messages/.test(u)) {
      const da = gesendet.length ? [{ id: `m-${gesendet.length}`, internetMessageId: `<c1-${gesendet.length}@example.com>`, conversationId: `conv-c1-${gesendet.length}` }] : [];
      return new Response(JSON.stringify({ value: da }), { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response(JSON.stringify({ error: { code: "erfunden" } }), { status: 404, headers: { "content-type": "application/json" } });
  };
  return { fetch, gesendet };
}
/** La période « semaine précédente » vue le lundi 21.12.2026 à 08:05 (Berlin) : KW 51. */
export function periodeKw51(ctx) {
  const plan = K.planNormal({ ...ctx.global.plan, ...(ctx.projekt ? ctx.projekt.plan : {}) });
  return K.periodenListe(plan, new Date("2026-12-21T07:05:00.000Z"), 2)[0] || null;
}
/** Les réglages de LN-Versand par la Leitung (RLS), et le Testmail noté par le service. */
export async function mailEinrichten(db, wer = "chefin") {
  const r = await alsProfil(db, wer, async (q) => {
    await q("insert into public.ln_mail_absender (adresse) values ('versand@example.com')");
    await q("update public.ln_mail_einstellungen set an = array['bauueberwachung@example.com'] where projekt_key = '*'");
    await q("insert into public.ln_mail_einstellungen (projekt_key, aktiv, zustaendig) values ($1, true, 'versand@example.com')", [PROJEKT_ID]);
    return true;
  });
  if (r.ok) await dienst(db)("select public.ln_mail_testmail_ergebnis('versand@example.com', true, null)");
  return r;
}

/** Une ligne du Verlauf (forme de l'app : id, ts, domaene, aktion, akteur, rolle, ref, details, grund). */
export const spur = (aktion, ref, details, n) => ({ id: `c1-${aktion}-${n}`, ts: `2026-12-17T09:3${n}:00.000Z`, domaene: "dokumente", aktion,
  akteur: "P-LN-Manager", rolle: "LN-Management", ref, details, grund: null, demo: false });
