// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — la FILE côté serveur (migrations 20261201005100 / 005110, clé
//  kraftstoff:lexoffice_1201, AUS). Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//  Le miroir public.kraftstoff_kv_eintraege est écrit ici COMME LE FAIT trg_95 (upsert par (quelle, teil, eintrag_id) ;
//  reconstruction = delete + insert), plus UN passage de bout en bout par l'écriture du KV app_state 'state:fuelreq'.
//   (1) clé AUS : une Prüfung n'enfile rien ; holen rend [] ; ticken « aus » ;
//   (2) clé AN : eingereicht → geprueft = UNE ligne (montant accepté, date, numéro, pièces) ; refus / fehlt / eingereicht
//       = 0 ; ce qui était geprueft AVANT l'allumage n'entre jamais (rejeu geprueft → geprueft, même avec daten changées) ;
//       reconstruction du miroir = 0 ; re-Prüfung = la même ligne, betrag_aktuell seul change, jamais un second envoi ;
//   (3) date : OCR du 1er ticket si 0..60 jours avant la Prüfung (Berlin), sinon le jour de la Prüfung ; minuit de Berlin ;
//   (4) numéro TB-<10 hex sha256>, unique, collision → 16 hex ;
//   (5) holen / ergebnis : échues seulement, bail, versuche + 1, backoff 1/5/15/60/240, 8 essais puis aufgegeben,
//       401 → 24 h, 4xx → aufgegeben, voucher gardé (seul l'upload repart), erreur assainie ; un passage complet du
//       noyau (fetch simulé) n'envoie qu'UNE fois ;
//   (5b) Teile (miroir inventé) ; (5d) Teile par le VRAI KV sous la garde du hotfix 20261201005000 (clé AN) ;
//   (5e) acceptation RETIRÉE (005130, re-décisions du hotfix) : Teil abgelehnt avant la Freigabe → verworfen (55000,
//        jamais réclamé) ; redécidé geprüft → la même ligne repart ; après l'envoi : marque, jamais un 2e voucher ;
//        montant corrigé suivi ; bail en cours respecté ; ersetzen (id neuf = ligne neuve) ; Beleg ablehnen ; AUS inerte ;
//   (5f) revue M3 (005140) : D1 réponse perdue → retrait → re-geprüft → Freigabe = UN voucher (faux Lexware qui compte
//        les POST) ; D4 re-Freigabe d'un trocken (attend le mode réel) et d'un aufgegeben corrigeable ; D5 bail ; D6 remise ;
//   (6) RLS : Kraftstoff-Manager, GF, Admin, Lohnbuchhaltung lisent ; MA, Büro, Einsatzleitung, anon non ; aucune
//       écriture client ; anon n'exécute rien ; definer + search_path '' ;
//   (7) inverse : 55000 sous la clé, 55000 si la table n'est pas vide, puis passe avec l'accord explicite.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { lauf, neuerTakt } from "../../../supabase/functions/lexoffice-tankbeleg/kern.js";

const lies = (d, f) => {
  const p = path.join(process.cwd(), "supabase", d, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";   // (le rouge se prouve en sortant 005100 de l'arbre)
};
const I43 = lies("rollback", "20261201005100_kraftstoff_lexoffice_tankbeleg_inverse.sql");
const I431 = lies("rollback", "20261201005110_kraftstoff_lexoffice_cron_inverse.sql");
const I4320 = lies("rollback", "20261201005120_kraftstoff_lexoffice_bearbeiten_inverse.sql");
const I4330 = lies("rollback", "20261201005130_kraftstoff_lexoffice_rueckzug_inverse.sql");
const I4340 = lies("rollback", "20261201005140_kraftstoff_lexoffice_revue_inverse.sql");
const I4350 = lies("rollback", "20261201005150_kraftstoff_lexoffice_uebernahme_inverse.sql");
// rot-f 10.12 : les lots du 08.12 posés APRÈS celui-ci tiennent à la table (abgleichbar prend une ligne de
// kraftstoff_lexoffice_belege) : le retrait complet passe d'abord par leurs inverses, dans l'ordre inverse de pose.
const I4833 = lies("rollback", "20261208033000_kraftstoff_lexoffice_streng_inverse.sql");
const I4832 = lies("rollback", "20261208032000_kraftstoff_lexoffice_schon_da_inverse.sql");
const CLE = "kraftstoff:lexoffice_1201";
const Q = "state:fuelreq";
const nr = (id, n = 10) => "TB-" + crypto.createHash("sha256").update(id, "utf8").digest("hex").slice(0, n);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    if (k === "anon") await db.exec("set local role anon");
    else if (k === "service") await db.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0];
    await db.exec("commit");
    return r ? r.r : null;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
// le miroir, comme trg_95 (20261103176500) : upsert de la fiche entière
const spiegel = (teil, id, daten) => q(`insert into public.kraftstoff_kv_eintraege (quelle, teil, eintrag_id, daten, kv_version)
  values ($1, $2, $3, $4::jsonb, 1) on conflict (quelle, teil, eintrag_id) do update set daten = excluded.daten, updated_at = now()
  where public.kraftstoff_kv_eintraege.daten is distinct from excluded.daten`, [Q, teil, id, JSON.stringify(daten)]);
const BASIS = (id, x = {}) => ({ id, transaktionId: "tx-" + id, dateiId: "f-" + id + "-1", dateien: ["f-" + id + "-1", "f-" + id + "-2"],
  belegBetrag: 50, betragGesendet: 50, status: "eingereicht", ocrTickets: [{ datum: "2026-11-28", betrag: 50 }],
  createdAt: "2026-11-28T09:00:00Z", ...x });
async function belegAnlegen(id, x = {}, anfrage = {}) {
  await spiegel("anfragen", "an-" + id, { id: "an-" + id, maId: "ma-x-" + id, name: "Testperson " + id.toUpperCase(), status: "beleg_erhalten", ...anfrage });
  await spiegel("transaktionen", "tx-" + id, { id: "tx-" + id, anfrageId: "an-" + id, betrag: 50 });
  await spiegel("belege", id, BASIS(id, x));
}
const pruefen = (id, x = {}) => spiegel("belege", id, BASIS(id, { status: "geprueft", geprueftAm: "2026-12-01T10:00:00Z", ...x }));
const zeile = (id, teil = null) => eins("select * from public.kraftstoff_lexoffice_belege where beleg_id = $1 and teil_id is not distinct from $2", [id, teil]);
const zeileId = async (beleg, teil = null) => { const z = await zeile(beleg, teil); return z ? Number(z.id) : -1; };
const freigeben = (k, id, teil = null) => als(k, "select public.kraftstoff_lexoffice_freigeben($1, $2) r", [id, teil]);
const anzahl = async () => Number((await eins("select count(*)::int n from public.kraftstoff_lexoffice_belege")).n);

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261224009000_lexoffice_nie_automatisch_1224.sql"] });   // 24.12 : wie lexoffice-streng-1208, hier werden Zustände direkt gesetzt
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("lexoffice · (1) clé AUS", () => {
  it("une Prüfung n'enfile rien ; holen [] ; ticken aus", async () => {
    await belegAnlegen("vor1");
    await pruefen("vor1");
    expect(await anzahl()).toBe(0);
    expect(await als("service", "select public.kraftstoff_lexoffice_holen(10) r")).toEqual([]);
    expect((await eins("select public.kraftstoff_lexoffice_ticken() r")).r).toBe("aus");
    await schalter({ [CLE]: "aus" });
    await belegAnlegen("vor2");
    await pruefen("vor2");
    expect(await anzahl()).toBe(0);
  });
});

describe("lexoffice · (2) clé AN : une ligne par VRAIE acceptation, jamais d'historique", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });

  it("rien n'est rattrapé : un Beleg geprüft avant l'allumage, rejoué (geprueft → geprueft, daten changées) → 0", async () => {
    await pruefen("vor1", { belegBetrag: 49.5, notiz: "rejeu" });
    await pruefen("vor2", { geprueftAm: "2026-12-01T11:00:00Z" });
    expect(await anzahl()).toBe(0);
    expect(await als("service", "select public.kraftstoff_lexoffice_holen(10) r")).toEqual([]);
  });

  it("eingereicht → geprueft : exactement UNE ligne, montant ACCEPTÉ, pièces, numéro, date", async () => {
    await belegAnlegen("b1", { belegBetrag: 61.2 });
    expect(await anzahl()).toBe(0);
    await pruefen("b1", { belegBetrag: 58.4 });   // le gestionnaire corrige : 58,40 € accepté
    expect(await anzahl()).toBe(1);
    const z = await zeile("b1");
    expect(z).toMatchObject({ status: "wartet_freigabe", freigegeben_von: null, freigegeben_am: null, voucher_nummer: nr("b1"), betrag_gesendet: "58.40", betrag_aktuell: "58.40",
      datei_ids: ["f-b1-1", "f-b1-2"], versuche: 0, lexoffice_voucher_id: null, datei_hochgeladen: false });
    expect(z.beleg_datum.toISOString().slice(0, 10)).toBe("2026-11-28");   // OCR du 1er ticket, 3 jours avant la Prüfung
  });

  it("refus (eingereicht → fehlt), fehlt → eingereicht → fehlt : 0", async () => {
    await belegAnlegen("r1");
    await spiegel("belege", "r1", BASIS("r1", { status: "fehlt", ablehnungen: [{ grund: "unleserlich" }] }));
    await belegAnlegen("f1", { status: "fehlt" });
    await spiegel("belege", "f1", BASIS("f1", { status: "eingereicht" }));
    await spiegel("belege", "f1", BASIS("f1", { status: "fehlt", notiz: "zurück" }));
    expect(await anzahl()).toBe(1);
  });

  it("re-Prüfung (geöffnet → geprüft, autre montant) : la MÊME ligne, betrag_aktuell seul ; rejeu sans transition : rien", async () => {
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet', lexoffice_voucher_id = '0a739052-ce80-4ae6-a276-34524eec43b1' where beleg_id = 'b1'");
    await spiegel("belege", "b1", BASIS("b1", { status: "eingereicht", belegBetrag: 58.4 }));
    await pruefen("b1", { belegBetrag: 60.1, geprueftAm: "2026-12-02T08:00:00Z" });
    expect(await anzahl()).toBe(1);
    expect(await zeile("b1")).toMatchObject({ status: "gesendet", betrag_gesendet: "58.40", betrag_aktuell: "60.10", voucher_nummer: nr("b1") });
    await pruefen("b1", { belegBetrag: 60.1, notiz: "rejeu", geprueftAm: "2026-12-02T08:00:00Z" });   // rejeu du miroir, daten changées, même montant
    expect(await zeile("b1")).toMatchObject({ status: "gesendet", betrag_aktuell: "60.10" });
    // 005130 : un montant corrigé SANS transition (geprueft → geprueft) est suivi — jamais un envoi, seulement la pastille
    await pruefen("b1", { belegBetrag: 99.99, geprueftAm: "2026-12-02T08:00:00Z" });
    expect(await zeile("b1")).toMatchObject({ status: "gesendet", betrag_gesendet: "58.40", betrag_aktuell: "99.99" });
    expect(await anzahl()).toBe(1);
    await pruefen("b1", { belegBetrag: 60.1, geprueftAm: "2026-12-02T08:00:00Z" });
    await q("update public.kraftstoff_lexoffice_belege set status = 'wartet_freigabe', lexoffice_voucher_id = null where beleg_id = 'b1'");
  });

  it("reconstruction du miroir (delete + insert, Beleg neuf déjà geprüft compris) : 0", async () => {
    const vor = await anzahl();
    const alle = await q("select teil, eintrag_id, daten from public.kraftstoff_kv_eintraege where quelle = $1", [Q]);
    await q("delete from public.kraftstoff_kv_eintraege where quelle = $1", [Q]);
    for (const r of alle) await spiegel(r.teil, r.eintrag_id, r.daten);
    await spiegel("belege", "neu-geprueft", BASIS("neu-geprueft", { status: "geprueft", geprueftAm: "2026-12-01T10:00:00Z" }));
    expect(await anzahl()).toBe(vor);
  });

  it("le chemin RÉEL : écriture du KV state:fuelreq → miroir (kv_spiegel.fuelreq an) → une ligne", async () => {
    const S = (st) => JSON.stringify({ anfragen: [{ id: "an-kv1", maId: "ma-kv1", name: "Kim Probe", status: "beleg_erhalten" }],
      transaktionen: [{ id: "tx-kv1", anfrageId: "an-kv1", betrag: 40 }],
      belege: [{ id: "kv1", transaktionId: "tx-kv1", dateien: ["f-kv1"], belegBetrag: 40, status: st, geprueftAm: st === "geprueft" ? "2026-12-01T10:00:00Z" : undefined }] });
    // l'écriture RÉELLE du KV : app_state 'state:fuelreq' (superutilisateur), le miroir trg_95 sous kv_spiegel.fuelreq = an
    await q("insert into public.app_config (key, value) values ('kv_spiegel', '{\"fuelreq\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{\"fuelreq\":\"an\"}'::jsonb");
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [Q, S("eingereicht")]);
    const ohne = await q("select 1 from public.kraftstoff_kv_eintraege where quelle = $1 and teil = 'belege' and eintrag_id = 'kv1'", [Q]);
    expect(ohne).toHaveLength(1);
    await q("update public.app_state set value = $2 where key = $1", [Q, S("geprueft")]);
    expect(await zeile("kv1")).toMatchObject({ status: "wartet_freigabe", betrag_gesendet: "40.00", datei_ids: ["f-kv1"] });
    expect(await freigeben("chefin", "kv1")).toMatchObject({ status: "wartet", schon: false });
    expect((await als("service", "select public.kraftstoff_lexoffice_holen(50) r")).find((x) => x.beleg_id === "kv1")).toMatchObject({ kontakt_name: "Kim Probe" });
    await q("update public.kraftstoff_lexoffice_belege set lease_bis = null, versuche = 0 where true");
  });
});

describe("lexoffice · (3) date du Beleg", () => {
  const d = async (ocr, am) => {
    const r = await eins("select public.kraftstoff_lexoffice_datum($1, $2::timestamptz)::text r", [ocr, am]);
    return r.r;
  };
  it("OCR 0..60 jours avant la Prüfung gardée ; 61, futur, invalide → jour de la Prüfung", async () => {
    const am = "2026-12-01T10:00:00Z";
    expect(await d("2026-12-01", am)).toBe("2026-12-01");
    expect(await d("2026-10-02", am)).toBe("2026-10-02");   // exactement 60 jours
    expect(await d("2026-10-01", am)).toBe("2026-12-01");   // 61 jours
    expect(await d("2026-12-02", am)).toBe("2026-12-01");   // après la Prüfung
    expect(await d("2026-02-30", am)).toBe("2026-12-01");
    expect(await d("2026-13-01", am)).toBe("2026-12-01");
    expect(await d("30.11.2026", am)).toBe("2026-12-01");
    expect(await d("abc", am)).toBe("2026-12-01");
    expect(await d(null, am)).toBe("2026-12-01");
  });
  it("autour de minuit à Berlin (hiver +1, été +2), indépendant du fuseau du banc", async () => {
    expect(await d(null, "2026-11-30T22:59:59Z")).toBe("2026-11-30");
    expect(await d(null, "2026-11-30T23:00:00Z")).toBe("2026-12-01");
    expect(await d("2026-12-01", "2026-11-30T23:30:00Z")).toBe("2026-12-01");   // OCR = jour de Berlin de la Prüfung : gardée
    expect(await d("2026-12-01", "2026-11-30T22:30:00Z")).toBe("2026-11-30");   // OCR le lendemain (Berlin) : futur
    expect(await d(null, "2026-07-14T21:59:59Z")).toBe("2026-07-14");
    expect(await d(null, "2026-07-14T22:00:00Z")).toBe("2026-07-15");
    expect(await d("2026-09-01", "2026-10-30T22:30:00Z")).toBe("2026-09-01");   // 60 jours avant le 31.10 (Berlin)
    expect(await d("2026-08-31", "2026-10-30T23:30:00Z")).toBe("2026-10-31");   // 61 jours
  });
  it("le déclencheur prend ocrTickets[0] ; sans ticket : le jour de Berlin de geprueftAm", async () => {
    await belegAnlegen("dt1", { ocrTickets: [] });
    await pruefen("dt1", { ocrTickets: [], geprueftAm: "2026-11-30T23:15:00Z" });
    expect((await zeile("dt1")).beleg_datum.toISOString().slice(0, 10)).toBe("2026-12-01");
    await belegAnlegen("dt2", { ocrTickets: [{ datum: "2026-09-01" }, { datum: "2026-11-30" }] });
    await pruefen("dt2", { ocrTickets: [{ datum: "2026-09-01" }, { datum: "2026-11-30" }] });
    expect((await zeile("dt2")).beleg_datum.toISOString().slice(0, 10)).toBe("2026-12-01");   // 1er ticket hors 60 jours
  });
});

describe("lexoffice · (4) numéro", () => {
  it("TB- + 10 hex de sha256(id) ; collision → 16 hex", async () => {
    expect((await eins("select public.kraftstoff_lexoffice_nummer('b1', 10) r")).r).toBe(nr("b1"));
    await q("insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, beleg_datum, status) values ('fremd', $1, '2026-12-01', 'aufgegeben')", [nr("kol1")]);
    await belegAnlegen("kol1");
    await pruefen("kol1");
    expect((await zeile("kol1")).voucher_nummer).toBe(nr("kol1", 16));
    const dup = await q("insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, beleg_datum) values ('x2', $1, '2026-12-01')", [nr("b1")]).catch((e) => e.code);
    expect(dup).toBe("23505");
  });
});

describe("lexoffice · (5a) la Freigabe humaine", () => {
  const holen = (n = 50) => als("service", `select public.kraftstoff_lexoffice_holen(${n}) r`);
  const erg = async (beleg, e) => als("service", "select public.kraftstoff_lexoffice_ergebnis($1, $2) r", [await zeileId(beleg), e]);
  let rufe, t;
  const f = async (url, init) => { rufe.push([init.method, url]); return new Response(JSON.stringify(url.endsWith("/v1/vouchers") ? { id: "0a739052-ce80-4ae6-a276-34524eec43ff" } : {}), { status: url.endsWith("/v1/vouchers") ? 201 : 202 }); };
  const lauf1 = () => lauf({ menge: 50, env: { LEXOFFICE_API_KEY: "test-k" }, fetch: f, takt: neuerTakt({ jetzt: () => t, warte: async (ms) => { t += ms; } }),
    holen: async (n) => holen(n), ergebnis: async (id, r) => als("service", "select public.kraftstoff_lexoffice_ergebnis($1, $2, $3, $4, $5, $6::jsonb) r",
      [id, r.ergebnis, r.klasse || null, r.fehler || null, r.voucher_id || null, JSON.stringify(r.hochgeladen || {})]),
    laden: async () => ({ name: "x", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0x" }) });
  beforeAll(async () => {
    rufe = []; t = 0;
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet' where status in ('wartet_freigabe', 'wartet', 'fehler')");
    await belegAnlegen("fg1", { belegBetrag: 20 });
    await pruefen("fg1", { belegBetrag: 20 });
  });

  it("wartet_freigabe ne sort JAMAIS : 5 passages, horloge avancée d'heures en jours → 0 appel, versuche inchangé", async () => {
    const vor = await zeile("fg1");
    expect(vor).toMatchObject({ status: "wartet_freigabe", versuche: 0 });
    for (const tage of [0, 1, 3, 10, 400]) {
      await q("update public.kraftstoff_lexoffice_belege set naechster_versuch = now() - make_interval(days => $1, hours => 5), lease_bis = null where beleg_id = 'fg1'", [tage]);
      t += (tage + 1) * 86_400_000;
      expect(await lauf1()).toMatchObject({ geholt: 0, gesendet: 0 });
      expect((await eins("select public.kraftstoff_lexoffice_ticken() r")).r).toBe("nichts");
    }
    expect(rufe).toEqual([]);
    expect(await zeile("fg1")).toMatchObject({ status: "wartet_freigabe", versuche: 0, lexoffice_voucher_id: null });
    expect(await erg("fg1", "gesendet")).toBe("wartet_freigabe");   // un compte rendu ne la touche pas non plus
    expect((await zeile("fg1")).status).toBe("wartet_freigabe");
  });

  it("droits : MA, Büro, Lohnbuchhaltung, Einsatzleitung, Teamleiter → 42501 ; anon sans exécution ; AUS → 55000", async () => {
    for (const k of ["ma", "verwaltung", "lohn", "einsatzleiter", "teamleiter", "statistiker", "inaktiv", "ohne"])
      expect(await freigeben(k, "fg1"), k).toMatch(/^42501/);
    expect(await freigeben("anon", "fg1")).toMatch(/^42501 permission denied/);
    await schalter({ [CLE]: "aus" });
    expect(await freigeben("chefin", "fg1")).toMatch(/^55000 Lexoffice-Versand ist nicht eingeschaltet/);
    await schalter({ [CLE]: "an" });
    expect(await freigeben("chefin", "unbekannt")).toMatch(/^22023/);
    expect((await zeile("fg1")).status).toBe("wartet_freigabe");
  });

  it("re-Prüfung AVANT la Freigabe : la Freigabe envoie l'état ACTUEL (montant, date, pièces)", async () => {
    await spiegel("belege", "fg1", BASIS("fg1", { status: "eingereicht", belegBetrag: 20 }));
    await pruefen("fg1", { belegBetrag: 24.9, dateien: ["f-fg1-1", "f-fg1-3"], ocrTickets: [{ datum: "2026-11-30" }] });
    const z = await zeile("fg1");
    expect(z).toMatchObject({ status: "wartet_freigabe", betrag_gesendet: "24.90", betrag_aktuell: "24.90", datei_ids: ["f-fg1-1", "f-fg1-3"] });
    expect(z.beleg_datum.toISOString().slice(0, 10)).toBe("2026-11-30");
  });

  it("Freigabe (Kraftstoff-Manager) → exactement UN envoi ; double Freigabe → rien de plus", async () => {
    const r = await freigeben("kraftstoff", "fg1");
    expect(r).toEqual({ beleg_id: "fg1", teil_id: null, status: "wartet", schon: false });
    expect(JSON.stringify(r)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
    const z = await zeile("fg1");
    expect(z).toMatchObject({ status: "wartet", freigegeben_von: KONTEN.kraftstoff.sub, betrag_gesendet: "24.90" });
    expect(z.freigegeben_am).toBeTruthy();
    expect(await freigeben("chefin", "fg1")).toEqual({ beleg_id: "fg1", teil_id: null, status: "wartet", schon: true });
    expect(await lauf1()).toMatchObject({ geholt: 1, gesendet: 1 });
    expect(rufe.map((x) => x[0] + " " + x[1].replace("https://api.lexware.io", ""))).toEqual(["POST /v1/vouchers",
      "POST /v1/vouchers/0a739052-ce80-4ae6-a276-34524eec43ff/files", "POST /v1/vouchers/0a739052-ce80-4ae6-a276-34524eec43ff/files"]);
    expect(await freigeben("master", "fg1")).toEqual({ beleg_id: "fg1", teil_id: null, status: "gesendet", schon: true });
    for (let i = 0; i < 3; i++) expect(await lauf1()).toMatchObject({ geholt: 0 });
    expect(rufe).toHaveLength(3);
    expect((await zeile("fg1")).freigegeben_von).toBe(KONTEN.kraftstoff.sub);
  });
});

describe("lexoffice · (5) holen / ergebnis / un seul envoi", () => {
  const holen = (n = 50) => als("service", `select public.kraftstoff_lexoffice_holen(${n}) r`);
  const erg = async (beleg, e, k = null, f = null, v = null, h = {}) =>
    als("service", "select public.kraftstoff_lexoffice_ergebnis($1, $2, $3, $4, $5, $6::jsonb) r", [await zeileId(beleg), e, k, f, v, JSON.stringify(h)]);

  it("échues seulement ; bail ; versuche + 1 ; nom de l'Anfrage (jamais stocké)", async () => {
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet' where beleg_id not in ('b1')");
    await q("update public.kraftstoff_lexoffice_belege set status = 'wartet_freigabe', versuche = 0, lease_bis = null where beleg_id = 'b1'");
    expect(await holen()).toEqual([]);   // b1 attend la Freigabe
    expect(await freigeben("kraftstoff", "b1")).toMatchObject({ status: "wartet", schon: false });
    await q("update public.kraftstoff_lexoffice_belege set naechster_versuch = now() + interval '1 hour' where beleg_id = 'b1'");
    expect(await holen()).toEqual([]);
    await q("update public.kraftstoff_lexoffice_belege set naechster_versuch = now() - interval '1 second' where beleg_id = 'b1'");
    const a = await holen();
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ beleg_id: "b1", voucher_nummer: nr("b1"), betrag: 60.1,   // la Freigabe prend le montant ACTUEL (re-Prüfung)
      kontakt_name: "Testperson B1",
      beleg_datum: "2026-11-28", datei_ids: ["f-b1-1", "f-b1-2"], hochgeladen: {}, versuche: 1, lexoffice_voucher_id: null });
    expect(await holen()).toEqual([]);   // bail de 10 minutes
    expect(Object.keys(await zeile("b1"))).not.toContain("kontakt_name");
  });

  it("backoff 1/5/15/60/240 ; 8 essais puis aufgegeben ; 401 → 24 h ; 4xx → aufgegeben ; erreur assainie", async () => {
    const min = async () => Number((await eins("select round(extract(epoch from naechster_versuch - now()) / 60) m from public.kraftstoff_lexoffice_belege where beleg_id = 'b1'")).m);
    for (const [v, m] of [[1, 1], [2, 5], [3, 15], [4, 60], [5, 240], [7, 240]]) {
      await q("update public.kraftstoff_lexoffice_belege set versuche = $1 where beleg_id = 'b1'", [v]);
      expect(await erg("b1", "fehler", "voruebergehend", "voucher:503:")).toBe("fehler");
      expect(await min(), "versuche " + v).toBe(m);
    }
    expect((await zeile("b1")).letzter_fehler).toBe("voucher:503:");
    await q("update public.kraftstoff_lexoffice_belege set versuche = 2 where beleg_id = 'b1'");
    expect(await erg("b1", "fehler", "schluessel", "voucher:401:")).toBe("fehler");
    expect(await min()).toBe(1440);
    expect(await erg("b1", "fehler", "voruebergehend", "Bearer geheim mit Leerzeichen")).toBe("fehler");
    expect((await zeile("b1")).letzter_fehler).toBe("fehler");
    await q("update public.kraftstoff_lexoffice_belege set versuche = 8 where beleg_id = 'b1'");
    expect(await erg("b1", "fehler", "voruebergehend", "voucher:503:")).toBe("aufgegeben");
    await q("update public.kraftstoff_lexoffice_belege set versuche = 1, status = 'wartet' where beleg_id = 'b1'");
    expect(await erg("b1", "fehler", "dauerhaft", "voucher:406:missing_entity")).toBe("aufgegeben");
    // un bail expiré après le 8e essai ne tourne pas sans fin
    await q("update public.kraftstoff_lexoffice_belege set versuche = 8, status = 'fehler', naechster_versuch = now() - interval '1 minute', lease_bis = now() - interval '1 minute' where beleg_id = 'b1'");
    expect(await holen()).toEqual([]);
    expect((await zeile("b1")).status).toBe("aufgegeben");
    expect(await erg("inconnu", "gesendet")).toBe("unbekannt");
  });

  it("voucher créé, upload partiel : voucher gardé (jamais remplacé), seules les pièces manquantes repartent", async () => {
    await q("update public.kraftstoff_lexoffice_belege set versuche = 1, status = 'wartet', letzter_fehler = null, naechster_versuch = now() - interval '1 second', lease_bis = null where beleg_id = 'b1'");
    const V = "0a739052-ce80-4ae6-a276-34524eec43b1";
    expect(await erg("b1", "fehler", "voruebergehend", "datei:503:", V, { "f-b1-1": true })).toBe("fehler");
    expect(await erg("b1", "fehler", "voruebergehend", "datei:503:", "11111111-2222-4333-8444-555555555555", {})).toBe("fehler");
    expect(await zeile("b1")).toMatchObject({ lexoffice_voucher_id: V, hochgeladen: { "f-b1-1": true }, datei_hochgeladen: false });
    expect(await erg("b1", "gesendet", null, null, V, {})).toBe("fehler");   // « gesendet » sans toutes les pièces : non
    expect((await zeile("b1")).letzter_fehler).toBe("ergebnis:unvollstaendig");
    expect(await erg("b1", "gesendet", null, null, V, { "f-b1-2": true })).toBe("gesendet");
    expect(await zeile("b1")).toMatchObject({ status: "gesendet", datei_hochgeladen: true, letzter_fehler: null });
    expect((await zeile("b1")).gesendet_am).toBeTruthy();
  });

  it("passage complet du noyau (fetch simulé) : UN POST de voucher, toutes les pièces ; double acceptation → aucun second envoi", async () => {
    for (const [id, data] of [["f-e1-1", "data:application/pdf;base64,JVBERi0x"], ["f-e1-2", "data:image/png;base64,iVBORw=="]])
      await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", ["file:" + id, JSON.stringify({ name: "x", type: data.slice(5, data.indexOf(";")), data })]);
    await belegAnlegen("e1");
    await pruefen("e1", { belegBetrag: 33.33 });
    expect(await freigeben("master", "e1")).toMatchObject({ status: "wartet" });
    const rufe = [];
    const f = async (url, init) => { rufe.push([init.method, url, init.body instanceof FormData ? "form" : JSON.parse(init.body)]); return new Response(JSON.stringify(url.endsWith("/v1/vouchers") ? { id: "0a739052-ce80-4ae6-a276-34524eec43b2" } : {}), { status: url.endsWith("/v1/vouchers") ? 201 : 202 }); };
    let t = 0;
    const lauf1 = () => lauf({ menge: 10, env: { LEXOFFICE_API_KEY: "test-k" }, fetch: f, takt: neuerTakt({ jetzt: () => t, warte: async (ms) => { t += ms; } }),
      holen: async (n) => holen(n),
      ergebnis: async (id, r) => als("service", "select public.kraftstoff_lexoffice_ergebnis($1, $2, $3, $4, $5, $6::jsonb) r", [id, r.ergebnis, r.klasse || null, r.fehler || null, r.voucher_id || null, JSON.stringify(r.hochgeladen || {})]),
      laden: async (id) => { const z = await eins("select value from public.app_state where key = $1", ["file:" + id]); return z ? JSON.parse(z.value) : null; } });
    expect(await lauf1()).toMatchObject({ geholt: 1, gesendet: 1 });
    expect(rufe.map((x) => x[0] + " " + x[1].replace("https://api.lexware.io", ""))).toEqual([
      "POST /v1/vouchers", "POST /v1/vouchers/0a739052-ce80-4ae6-a276-34524eec43b2/files", "POST /v1/vouchers/0a739052-ce80-4ae6-a276-34524eec43b2/files"]);
    expect(rufe[0][2]).toMatchObject({ voucherNumber: nr("e1"), voucherDate: "2026-11-28", totalGrossAmount: 33.33, totalTaxAmount: 5.32,
      contactName: "Testperson E1", useCollectiveContact: true });
    expect(await zeile("e1")).toMatchObject({ status: "gesendet", datei_hochgeladen: true, lexoffice_voucher_id: "0a739052-ce80-4ae6-a276-34524eec43b2" });
    // re-Prüfung + rejeu + nouvelle acceptation : rien ne repart
    await spiegel("belege", "e1", BASIS("e1", { status: "eingereicht", belegBetrag: 33.33 }));
    await pruefen("e1", { belegBetrag: 35 });
    await pruefen("e1", { belegBetrag: 35, x: 1 });
    expect(await lauf1()).toMatchObject({ geholt: 0 });
    expect(rufe).toHaveLength(3);
    expect(await zeile("e1")).toMatchObject({ status: "gesendet", betrag_gesendet: "33.33", betrag_aktuell: "35.00" });
  });

  it("deux réclamations concurrentes ne prennent jamais la même ligne (SKIP LOCKED + bail)", async () => {
    await belegAnlegen("c1"); await pruefen("c1"); await freigeben("chefin", "c1");
    await belegAnlegen("c2"); await pruefen("c2"); await freigeben("chefin", "c2");
    const a = await holen(1), b = await holen(1), c = await holen(1);
    expect([...a, ...b].map((x) => x.beleg_id).sort()).toEqual(["c1", "c2"]);
    expect(c).toEqual([]);
  });

  it("ticken : AN sans échue → nichts ; échue sans adresse → url_fehlt ; AUS → aus (et holen [])", async () => {
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet' where status in ('wartet', 'fehler')");
    expect((await eins("select public.kraftstoff_lexoffice_ticken() r")).r).toBe("nichts");
    await belegAnlegen("t1"); await pruefen("t1");
    expect((await eins("select public.kraftstoff_lexoffice_ticken() r")).r).toBe("nichts");   // wartet_freigabe : aucun appel
    await freigeben("chefin", "t1");
    expect((await eins("select public.kraftstoff_lexoffice_ticken() r")).r).toBe("url_fehlt");
    await schalter({ [CLE]: "aus" });
    expect((await eins("select public.kraftstoff_lexoffice_ticken() r")).r).toBe("aus");
    expect(await holen()).toEqual([]);
    await belegAnlegen("t2"); await pruefen("t2");
    expect(await zeile("t2")).toBeUndefined();
    await schalter({ [CLE]: "an" });
  });
});

describe("lexoffice · (5b) Beleg à plusieurs Teile (beleg.teile[], hotfix kraftstoff:mehrere_belege_1201) : un voucher PAR Teil", () => {
  const holen = (n = 50) => als("service", `select public.kraftstoff_lexoffice_holen(${n}) r`);
  const T = (id, x = {}) => ({ id, dateien: ["f-" + id], betrag: 30, status: "eingereicht", ocrTickets: [{ datum: "2026-11-29" }], ...x });
  let teile;
  const setze = (beleg = {}) => spiegel("belege", "tl1", BASIS("tl1", { status: "eingereicht", teile, ...beleg }));
  beforeAll(async () => {
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet' where status in ('wartet_freigabe', 'wartet', 'fehler')");
    teile = [T("teil-a"), T("teil-b"), T("teil-c")];
    await belegAnlegen("tl1", { teile });
  });
  const teilZeilen = () => q("select teil_id, status, voucher_nummer, betrag_gesendet, datei_ids, beleg_datum::text d from public.kraftstoff_lexoffice_belege where beleg_id = 'tl1' order by id");

  it("deux Teile geprüft l'un après l'autre → 2 lignes wartet_freigabe (montant betragGeprueft, pièces et date du Teil) ; le Beleg reste ouvert", async () => {
    teile = [T("teil-a", { status: "geprueft", betragGeprueft: 28.4, geprueftAm: "2026-12-01T09:00:00Z" }), T("teil-b"), T("teil-c")];
    await setze();
    expect(await teilZeilen()).toEqual([{ teil_id: "teil-a", status: "wartet_freigabe", voucher_nummer: nr("teil-a"), betrag_gesendet: "28.40", datei_ids: ["f-teil-a"], d: "2026-11-29" }]);
    teile = [teile[0], T("teil-b", { status: "geprueft", betragGeprueft: 12, geprueftAm: "2026-11-30T23:30:00Z", ocrTickets: [] }), T("teil-c")];
    await setze();
    const z = await teilZeilen();
    expect(z).toHaveLength(2);
    expect(z[1]).toEqual({ teil_id: "teil-b", status: "wartet_freigabe", voucher_nummer: nr("teil-b"), betrag_gesendet: "12.00", datei_ids: ["f-teil-b"], d: "2026-12-01" });   // sans OCR : jour de Berlin de geprueftAm
  });
  it("Teil abgelehnt → rien pour lui ; rejeu (daten changées, mêmes Teile) → rien ; clôture du Beleg → AUCUNE ligne de plus (ni pour le Beleg)", async () => {
    teile = [teile[0], teile[1], T("teil-c", { status: "abgelehnt" })];
    await setze();
    await setze({ notiz: "rejeu" });
    expect(await teilZeilen()).toHaveLength(2);
    await setze({ status: "geprueft", geprueftAm: "2026-12-01T12:00:00Z", belegBetrag: 40.4 });
    expect(await teilZeilen()).toHaveLength(2);
    expect(await zeile("tl1")).toBeUndefined();   // pas d'unité « Beleg entier »
  });
  it("re-Prüfung d'un Teil (geprüft → eingereicht → geprüft) : la MÊME ligne, montant actuel avant la Freigabe", async () => {
    teile = [T("teil-a", { status: "eingereicht" }), teile[1], teile[2]];
    await setze({ status: "geprueft" });
    teile = [T("teil-a", { status: "geprueft", betragGeprueft: 29, geprueftAm: "2026-12-01T13:00:00Z" }), teile[1], teile[2]];
    await setze({ status: "geprueft" });
    const z = await teilZeilen();
    expect(z).toHaveLength(2);
    expect(z[0]).toMatchObject({ teil_id: "teil-a", betrag_gesendet: "29.00", status: "wartet_freigabe" });
  });
  it("Freigabe PAR Teil : seul le Teil libéré est réclamé, avec son numéro et le nom de la personne", async () => {
    expect(await holen()).toEqual([]);
    expect(await freigeben("chefin", "tl1")).toMatch(/^22023/);   // pas d'unité « Beleg entier »
    expect(await freigeben("kraftstoff", "tl1", "teil-b")).toEqual({ beleg_id: "tl1", teil_id: "teil-b", status: "wartet", schon: false });
    const a = await holen();
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ beleg_id: "tl1", teil_id: "teil-b", voucher_nummer: nr("teil-b"), betrag: 12, kontakt_name: "Testperson TL1", datei_ids: ["f-teil-b"] });
    expect((await zeile("tl1", "teil-a")).status).toBe("wartet_freigabe");
    const dup = await q("insert into public.kraftstoff_lexoffice_belege (beleg_id, teil_id, voucher_nummer, beleg_datum) values ('tl1', 'teil-a', 'TB-0000000001', '2026-12-01')").catch((e) => e.code);
    expect(dup).toBe("23505");   // index unique (beleg_id, coalesce(teil_id, ''))
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet', lease_bis = null where beleg_id = 'tl1'");
  });
});

describe("lexoffice · (5d) chemin RÉEL à Teile : KV state:fuelreq sous la garde du hotfix (20261201005000, clé AN) → miroir → une ligne PAR Teil", () => {
  // la forme livrée par le hotfix (mehrereBelege.js teilNeu) ; belegBetrag = Σ betragGeprueft (invariant de trg_13)
  const TK = (id, x = {}) => ({ id, dateien: ["f-" + id], dateienSha256: [], betrag: 30, ocrBetrag: 30, ocrTickets: [{ datei: "f-" + id, betrag: 30, datum: "2026-11-29" }],
    ocrNichtGelesen: [], status: "eingereicht", betragGeprueft: null, geprueftAm: null, geprueftVon: null, createdAt: "2026-11-30T09:00:00Z",
    clientRequestId: "k-" + id, ueberzogen: false, kmStand: null, ...x });
  const G = (t, betrag, am) => ({ ...t, status: "geprueft", betragGeprueft: betrag, geprueftAm: am, geprueftVon: "Probe KM" });
  const S = (teile, beleg = {}) => JSON.stringify({
    anfragen: [{ id: "an-kvt", maId: "ma-kvt", name: "Probe Teilbeleg", status: "beleg_erhalten", betragFreigegeben: 60 }],
    transaktionen: [{ id: "tx-kvt", anfrageId: "an-kvt", maId: "ma-kvt", betrag: 60 }],
    belege: [{ id: "kvt", transaktionId: "tx-kvt", dateiId: "f-kt1", dateien: teile.flatMap((t) => t.dateien), dateienSha256: [], betragGesendet: 60, betragAusgezahlt: 60,
      status: "eingereicht", verbuchtDifferenz: 0, createdAt: "2026-11-30T09:00:00Z",
      // l'invariant de 20261201005010 : Σ de ce qui compte (geprueft : betragGeprueft ; abgelehnt : 0 ; sinon la saisie)
      belegBetrag: Math.round(teile.reduce((s, t) => s + (t.status === "geprueft" ? t.betragGeprueft : t.status === "abgelehnt" ? 0 : t.betrag), 0) * 100) / 100,
      teile, ...beleg }],
    bewegungen: [], konten: {}, lohnabzuege: [], rueckzahlungen: [] });
  const schreiben = async (v) => {   // l'écriture réelle du KV (un upsert : la ligne existe ou non selon l'ordre des blocs)
    const n = await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value returning key", [Q, v]);
    expect(n).toHaveLength(1);
  };
  const reihen = () => q("select teil_id, status, voucher_nummer, betrag_gesendet, datei_ids, beleg_datum::text d from public.kraftstoff_lexoffice_belege where beleg_id = 'kvt' order by id");
  beforeAll(async () => {
    await schalter({ "kraftstoff:mehrere_belege_1201": "an" });
    await q("insert into public.app_config (key, value) values ('kv_spiegel', '{\"fuelreq\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{\"fuelreq\":\"an\"}'::jsonb");
  });
  afterAll(async () => { await schalter({ "kraftstoff:mehrere_belege_1201": "aus" }); });

  it("garde du hotfix présente ; Teile déposés → 0 ; Teil 1 geprüft → 1 ligne ; rejeu → 0 ; Teil 2 abgelehnt → 0 ; clôture → 0", async () => {
    expect(Number((await eins("select count(*)::int n from pg_trigger where tgname = 'trg_13_fuelreq_beleg_teile'")).n)).toBe(1);
    const t1 = TK("kt1"); const t2 = TK("kt2", { ocrTickets: [] });
    await schreiben(S([t1, t2]));
    expect(await reihen()).toEqual([]);
    const g1 = G(t1, 27.35, "2026-12-01T09:00:00Z");
    await schreiben(S([g1, t2]));
    expect(await reihen()).toEqual([{ teil_id: "kt1", status: "wartet_freigabe", voucher_nummer: nr("kt1"), betrag_gesendet: "27.35", datei_ids: ["f-kt1"], d: "2026-11-29" }]);
    await schreiben(S([g1, t2], { notiz: "rejeu" }));
    const t2ab = { ...t2, status: "abgelehnt" };
    await schreiben(S([g1, t2ab]));
    await schreiben(S([g1, t2ab], { status: "geprueft", geprueftAm: "2026-12-01T12:00:00Z", geprueftVon: "Probe KM" }));
    expect(await reihen()).toHaveLength(1);
    expect(await zeile("kvt")).toBeUndefined();   // jamais d'unité « Beleg entier » pour un Beleg à Teile
  });
  it("re-décision par le VRAI KV (entscheidungen[]) : abgelehnt avant la Freigabe → verworfen ; geprüft de nouveau → la même ligne ; ersetzen (ersetzteTeile) → id neuf = ligne neuve", async () => {
    const t2ab = { ...TK("kt2", { ocrTickets: [] }), status: "abgelehnt" };
    const g1 = G(TK("kt1"), 27.35, "2026-12-01T09:00:00Z");
    await schreiben(S([g1, t2ab]));   // « Prüfung wieder öffnen » : le Beleg redevient eingereicht
    const ab1 = { ...TK("kt1"), status: "abgelehnt", ablehnung: { grund: "unleserlich" },
      entscheidungen: [{ status: "geprueft", betragGeprueft: 27.35, geprueftAm: "2026-12-01T09:00:00Z", geprueftVon: "Probe KM", geaendertAm: "2026-12-01T10:00:00Z" }] };
    await schreiben(S([ab1, t2ab]));
    expect((await zeile("kvt", "kt1")).status).toBe("verworfen");
    expect(await freigeben("kraftstoff", "kvt", "kt1")).toMatch(/^55000/);
    const g1b = { ...G(TK("kt1"), 26, "2026-12-01T11:00:00Z"), entscheidungen: [...ab1.entscheidungen, { status: "abgelehnt", geaendertAm: "2026-12-01T11:00:00Z" }] };
    await schreiben(S([g1b, t2ab]));
    expect(await zeile("kvt", "kt1")).toMatchObject({ status: "wartet_freigabe", betrag_gesendet: "26.00", voucher_nummer: nr("kt1"), zurueckgezogen_am: null });
    // ersetzen stellvertretend : les deux Teile archivés, UN Teil neuf geprüft (id neuf)
    const neu = G(TK("kt9", { betrag: 40 }), 40, "2026-12-01T12:00:00Z");
    await schreiben(S([neu], { ersetzteTeile: [g1b, t2ab], dateiId: "f-kt9" }));
    expect((await zeile("kvt", "kt1")).status).toBe("verworfen");
    expect(await zeile("kvt", "kt9")).toMatchObject({ status: "wartet_freigabe", betrag_gesendet: "40.00", voucher_nummer: nr("kt9") });
    expect((await reihen()).map((r) => r.teil_id)).toEqual(["kt1", "kt9"]);
  });
  it("la garde du hotfix refuse (23514) une écriture incohérente : la file ne bouge pas", async () => {
    const vor = await reihen();
    const g2 = G(TK("kt2"), 10, "2026-12-01T13:00:00Z");
    const r = await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [Q, S([G(TK("kt1"), 27.35, "2026-12-01T09:00:00Z"), g2], { belegBetrag: 99 })]).catch((e) => e.code);
    expect(r).toBe("23514");
    expect(await reihen()).toEqual(vor);
  });
});

describe("lexoffice · (5e) acceptation RETIRÉE (20261201005130) : re-décisions, ersetzen, Beleg ablehnen", () => {
  const holen = (n = 50) => als("service", `select public.kraftstoff_lexoffice_holen(${n}) r`);
  const T = (id, x = {}) => ({ id, dateien: ["f-" + id], betrag: 30, status: "eingereicht", ocrTickets: [{ datum: "2026-11-29" }], ...x });
  const G = (id, b, x = {}) => T(id, { status: "geprueft", betragGeprueft: b, geprueftAm: "2026-12-01T09:00:00Z", ...x });
  const A = (id, x = {}) => T(id, { status: "abgelehnt", ablehnung: { grund: "unleserlich" }, ...x });
  const setze = (beleg, teile, x = {}) => spiegel("belege", beleg, BASIS(beleg, { status: "eingereicht", teile, ...x }));
  const z = (beleg, teil) => eins(`select status, betrag_gesendet, betrag_aktuell, voucher_nummer, zurueckgezogen_am is not null zurueck,
    freigegeben_am is not null frei from public.kraftstoff_lexoffice_belege where beleg_id = $1 and teil_id is not distinct from $2`, [beleg, teil]);
  const nZeilen = async (beleg) => Number((await eins("select count(*)::int n from public.kraftstoff_lexoffice_belege where beleg_id = $1", [beleg])).n);
  const meine = async (beleg) => ((await holen()) || []).filter((a) => a.beleg_id === beleg);
  const senden = async (beleg, teil) => {
    const id = Number((await eins("select id from public.kraftstoff_lexoffice_belege where beleg_id = $1 and teil_id is not distinct from $2", [beleg, teil])).id);
    return als("service", "select public.kraftstoff_lexoffice_ergebnis($1, 'gesendet', null, null, $2, $3::jsonb) r",
      [id, "0a739052-ce80-4ae6-a276-34524eec43b1", JSON.stringify({ ["f-" + teil]: true })]);
  };
  beforeAll(async () => {
    await schalter({ [CLE]: "an" });
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet' where status in ('wartet_freigabe', 'wartet', 'fehler')");
    for (const id of ["rz1", "rz2", "rz3", "rz4", "rz5", "rz7"]) await belegAnlegen(id, { teile: [] });
  });

  it("Teil geprüft puis abgelehnt AVANT la Freigabe → « verworfen » : Freigabe et correction 55000, 5 passages du worker sans rien", async () => {
    await setze("rz1", [G("ra", 20)]);
    expect(await z("rz1", "ra")).toMatchObject({ status: "wartet_freigabe", betrag_gesendet: "20.00", zurueck: false });
    await setze("rz1", [A("ra", { entscheidungen: [{ status: "geprueft", betragGeprueft: 20 }] })]);
    expect(await z("rz1", "ra")).toMatchObject({ status: "verworfen", zurueck: true });
    expect(await freigeben("kraftstoff", "rz1", "ra")).toMatch(/^55000/);
    expect(await als("chefin", "select public.kraftstoff_lexoffice_bearbeiten('rz1', 'ra', 'X', 1) r")).toMatch(/^55000/);
    for (let i = 0; i < 5; i += 1) expect(await meine("rz1")).toEqual([]);
    expect(await z("rz1", "ra")).toMatchObject({ status: "verworfen" });
  });
  it("redécidé geprüft → la MÊME ligne repart en « wartet_freigabe » (valeurs actuelles, nouvelle Freigabe) ; puis UN envoi", async () => {
    await setze("rz1", [G("ra", 22.5, { entscheidungen: [{ status: "geprueft", betragGeprueft: 20 }, { status: "abgelehnt" }] })]);
    expect(await z("rz1", "ra")).toMatchObject({ status: "wartet_freigabe", betrag_gesendet: "22.50", betrag_aktuell: "22.50", zurueck: false, frei: false, voucher_nummer: nr("ra") });
    expect(await nZeilen("rz1")).toBe(1);
    expect(await freigeben("kraftstoff", "rz1", "ra")).toMatchObject({ status: "wartet", schon: false });
    const a = await meine("rz1");
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ teil_id: "ra", betrag: 22.5, voucher_nummer: nr("ra") });
    expect(await senden("rz1", "ra")).toBe("gesendet");
  });
  it("APRÈS l'envoi : abgelehnt → le statut reste « gesendet », marqué ; re-geprüft à un autre montant → la même ligne, « Betrag geändert », jamais un 2e voucher", async () => {
    await setze("rz1", [A("ra")]);
    expect(await z("rz1", "ra")).toMatchObject({ status: "gesendet", zurueck: true });
    await setze("rz1", [G("ra", 25)]);
    expect(await z("rz1", "ra")).toMatchObject({ status: "gesendet", betrag_gesendet: "22.50", betrag_aktuell: "25.00", zurueck: false });
    expect(await nZeilen("rz1")).toBe(1);
    expect(await meine("rz1")).toEqual([]);
  });
  it("montant geprüft corrigé (geprueft → geprueft) : avant la Freigabe le montant à envoyer suit ; après l'envoi, betrag_aktuell seul", async () => {
    await setze("rz2", [G("rb", 10)]);
    await setze("rz2", [G("rb", 12)]);
    expect(await z("rz2", "rb")).toMatchObject({ status: "wartet_freigabe", betrag_gesendet: "12.00", betrag_aktuell: "12.00" });
    await freigeben("kraftstoff", "rz2", "rb");
    expect((await meine("rz2"))[0]).toMatchObject({ betrag: 12 });
    expect(await senden("rz2", "rb")).toBe("gesendet");
    await setze("rz2", [G("rb", 14)]);
    expect(await z("rz2", "rb")).toMatchObject({ status: "gesendet", betrag_gesendet: "12.00", betrag_aktuell: "14.00" });
    expect(await nZeilen("rz2")).toBe(1);
  });
  it("libérée puis retirée : sans bail → « verworfen » ; pendant le bail du worker → il finit, un échec SANS voucher la ferme, jamais reprise", async () => {
    await setze("rz3", [G("rc", 5), G("rd", 6)]);
    await freigeben("kraftstoff", "rz3", "rc");
    const a = await meine("rz3");   // rc réclamée : bail de 10 min
    expect(a.map((x) => x.teil_id)).toEqual(["rc"]);
    await freigeben("kraftstoff", "rz3", "rd");   // rd libérée, pas réclamée
    await setze("rz3", [A("rc"), A("rd")]);
    expect(await z("rz3", "rd")).toMatchObject({ status: "verworfen", zurueck: true });
    expect(await z("rz3", "rc")).toMatchObject({ status: "wartet", zurueck: true });   // jamais basculée sous le worker
    expect(await als("service", "select public.kraftstoff_lexoffice_ergebnis($1, 'fehler', 'voruebergehend', 'http:503') r", [a[0].id])).toBe("verworfen");
    await q("update public.kraftstoff_lexoffice_belege set naechster_versuch = now() - interval '1 hour' where beleg_id = 'rz3'");
    expect(await meine("rz3")).toEqual([]);
  });
  it("ersetzen stellvertretend : les Teile d'avant passent dans ersetzteTeile → non envoyés « verworfen » ; la pièce neuve (id neuf) geprüft = SA ligne", async () => {
    await setze("rz4", [G("re", 15), T("rf")]);
    expect(await nZeilen("rz4")).toBe(1);
    await setze("rz4", [G("rg", 40)], { ersetzteTeile: [G("re", 15), T("rf")] });
    expect(await z("rz4", "re")).toMatchObject({ status: "verworfen" });
    expect(await z("rz4", "rg")).toMatchObject({ status: "wartet_freigabe", betrag_gesendet: "40.00", voucher_nummer: nr("rg") });
    expect(await nZeilen("rz4")).toBe(2);
  });
  it("Beleg ablehnen en entier : ses Teile partent dans ablehnungen[*].teile → la ligne non envoyée « verworfen »", async () => {
    await setze("rz5", [G("rh", 9)]);
    await spiegel("belege", "rz5", BASIS("rz5", { status: "fehlt", ablehnungen: [{ grund: "unleserlich", teile: [G("rh", 9)] }] }));
    expect(await z("rz5", "rh")).toMatchObject({ status: "verworfen", zurueck: true });
  });
  it("Beleg SANS Teile : Prüfung rouverte avant la Freigabe → « verworfen » ; geprüft de nouveau → « wartet_freigabe », montant actuel", async () => {
    await belegAnlegen("rz6");
    await pruefen("rz6", { belegBetrag: 33 });
    expect(await z("rz6", null)).toMatchObject({ status: "wartet_freigabe", betrag_gesendet: "33.00" });
    await spiegel("belege", "rz6", BASIS("rz6", { status: "eingereicht", belegBetrag: 33 }));
    expect(await z("rz6", null)).toMatchObject({ status: "verworfen", zurueck: true });
    expect(await freigeben("chefin", "rz6")).toMatch(/^55000/);
    await pruefen("rz6", { belegBetrag: 34 });
    expect(await z("rz6", null)).toMatchObject({ status: "wartet_freigabe", betrag_gesendet: "34.00", zurueck: false });
    expect(await nZeilen("rz6")).toBe(1);
  });
  it("clé AUS : un retrait ne touche à rien (et la Freigabe reste fermée, 55000)", async () => {
    await setze("rz7", [G("ri", 5)]);
    await schalter({ [CLE]: "aus" });
    try {
      await setze("rz7", [A("ri")]);
      expect(await z("rz7", "ri")).toMatchObject({ status: "wartet_freigabe", zurueck: false });
      expect(await freigeben("kraftstoff", "rz7", "ri")).toMatch(/^55000/);
    } finally { await schalter({ [CLE]: "an" }); }
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet' where status in ('wartet_freigabe', 'wartet', 'fehler')");
  });
});

describe("lexoffice · (5f) revue M3 (20261201005140) : jamais un second voucher, reprises explicites, bail, remise", () => {
  const T = (id, x = {}) => ({ id, dateien: ["f-" + id], betrag: 30, status: "eingereicht", ocrTickets: [{ datum: "2026-11-29" }], ...x });
  const G = (id, b, x = {}) => T(id, { status: "geprueft", betragGeprueft: b, geprueftAm: "2026-12-01T09:00:00Z", ...x });
  const A = (id, x = {}) => T(id, { status: "abgelehnt", ablehnung: { grund: "unleserlich" }, ...x });
  const setze = (beleg, teile) => spiegel("belege", beleg, BASIS(beleg, { status: "eingereicht", teile }));
  const z = (beleg, teil) => eins(`select * from public.kraftstoff_lexoffice_belege where beleg_id = $1 and teil_id is not distinct from $2`, [beleg, teil]);
  const erneut = (k, beleg, teil, bez = null, betrag = null) => als(k, "select public.kraftstoff_lexoffice_erneut_freigeben($1, $2, $3, $4) r", [beleg, teil, bez, betrag]);
  // un faux Lexware : il GARDE les vouchers créés (même quand la réponse se perd) et compte les POST /v1/vouchers
  const lexware = () => {
    const vouchers = []; const rufe = []; let verlieren = 0; let postStatus = 201;
    const f = async (url, init = {}) => {
      rufe.push((init.method || "GET") + " " + url.replace(/^https:\/\/api\.lexware\.io/, "").replace(/\?.*/, ""));
      if (url.includes("/v1/voucherlist")) {
        const nr = new URL(url).searchParams.get("voucherNumber");
        return new Response(JSON.stringify({ content: vouchers.filter((v) => v.voucherNumber === nr) }), { status: 200 });
      }
      if (init.method === "POST" && url.endsWith("/v1/vouchers")) {
        if (postStatus !== 201) return new Response(JSON.stringify({ IssueList: [{ i18nKey: "inhalt" }] }), { status: postStatus });
        const id = "00000000-0000-4000-8000-" + String(vouchers.length + 1).padStart(12, "0");
        const b = JSON.parse(init.body);   // ce que Lexware GARDE : la voucherlist le rend (totalAmount, contactName)
        vouchers.push({ id, voucherNumber: b.voucherNumber, voucherType: "purchaseinvoice", totalAmount: Number(b.totalGrossAmount), contactName: b.contactName });
        if (verlieren > 0) { verlieren -= 1; throw new TypeError("fetch failed"); }   // créé chez Lexware, réponse perdue
        return new Response(JSON.stringify({ id }), { status: 201 });
      }
      return new Response("{}", { status: 202 });
    };
    return { f, vouchers, rufe, posts: () => rufe.filter((x) => x === "POST /v1/vouchers").length,
      verliere: (n) => { verlieren = n; }, postStatus: (s) => { postStatus = s; } };
  };
  let uhrT = 0;
  const lauf1 = (lx, env = { LEXOFFICE_API_KEY: "test-k" }, modusArg = "") => lauf({ menge: 50, env, fetch: lx.f,
    takt: neuerTakt({ jetzt: () => uhrT, warte: async (ms) => { uhrT += ms; } }),
    holen: async (n) => als("service", `select public.kraftstoff_lexoffice_holen(${n}${modusArg}) r`),
    ergebnis: async (id, r) => als("service", "select public.kraftstoff_lexoffice_ergebnis($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb) r",
      [id, r.ergebnis, r.klasse || null, r.fehler || null, r.voucher_id || null, JSON.stringify(r.hochgeladen || {}), r.adoption ? JSON.stringify(r.adoption) : null]),
    laden: async () => ({ name: "x", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0x" }) });
  const faellig = (beleg) => q("update public.kraftstoff_lexoffice_belege set naechster_versuch = now() - interval '1 minute', lease_bis = null where beleg_id = $1", [beleg]);
  beforeAll(async () => {
    await schalter({ [CLE]: "an" });
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet' where status in ('wartet_freigabe', 'wartet', 'fehler')");
    for (const id of ["lv1", "lt1", "lt2", "lt3", "lt4", "na1", "na2", "na3", "na4", "nd1"]) await belegAnlegen(id, { teile: [] });
  });

  it("D1 : réponse perdue → Teil abgelehnt (verworfen) → re-geprüft → Freigabe → TOUJOURS un seul voucher (le 2e passage le retrouve et l'adopte)", async () => {
    const lx = lexware();
    await setze("lv1", [G("la", 11)]);
    await freigeben("kraftstoff", "lv1", "la");
    lx.verliere(1);
    await lauf1(lx);
    expect(lx.posts()).toBe(1);
    expect(await z("lv1", "la")).toMatchObject({ status: "fehler", lexoffice_voucher_id: null, post_versucht: true });
    await setze("lv1", [A("la")]);
    expect(await z("lv1", "la")).toMatchObject({ status: "verworfen", post_versucht: true });
    await setze("lv1", [G("la", 12)]);
    expect(await z("lv1", "la")).toMatchObject({ status: "wartet_freigabe", versuche: 0, post_versucht: true });
    await freigeben("kraftstoff", "lv1", "la");
    await lauf1(lx);
    expect(lx.posts(), "un seul POST /v1/vouchers en tout").toBe(1);
    expect(lx.vouchers).toHaveLength(1);
    expect(lx.rufe.slice(1, 2)).toEqual(["GET /v1/voucherlist"]);   // recherche AVANT tout POST
    expect(await z("lv1", "la")).toMatchObject({ status: "gesendet", lexoffice_voucher_id: lx.vouchers[0].id });
    // N1 (005150) : adopté, donc signalé — Lexware porte 11 €, on aurait envoyé 12 €
    expect(await z("lv1", "la")).toMatchObject({ betrag_lexoffice: "11.00", name_abweichend: false, pruefen_grund: "uebernommen_betrag", betrag_gesendet: "12.00" });
    expect((await z("lv1", "la")).adoptiert_am).not.toBe(null);
  });
  it("N1 · 50 € / nom A partis, réponse perdue, Teil retiré, re-geprüft à 45 €, Freigabe → adopté, montant de Lexware noté, jamais « gesendet » sans marque", async () => {
    const lx = lexware();
    await setze("na1", [G("nb", 50)]);
    await freigeben("kraftstoff", "na1", "nb");
    lx.verliere(1);
    await lauf1(lx);
    await setze("na1", [A("nb")]);
    await setze("na1", [G("nb", 45)]);
    await freigeben("kraftstoff", "na1", "nb");
    await lauf1(lx);
    expect(lx.posts()).toBe(1);
    const r = await z("na1", "nb");
    expect(r).toMatchObject({ status: "gesendet", betrag_gesendet: "45.00", betrag_lexoffice: "50.00", name_abweichend: false, pruefen_grund: "uebernommen_betrag" });
    expect(r.adoptiert_am).not.toBe(null);
    expect(JSON.stringify(r)).not.toContain("Testperson");   // le nom n'est jamais stocké
  });
  it("N1 · nom différent (Bezeichnung corrigée après la réponse perdue) → name_abweichend ; adoption identique → signalée quand même", async () => {
    const lx = lexware();
    await setze("na2", [G("nc", 20)]);
    await freigeben("kraftstoff", "na2", "nc");
    lx.verliere(1);
    await lauf1(lx);
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_bearbeiten('na2', 'nc', 'Probe Firma', null) r")).toMatchObject({ status: "fehler" });
    await faellig("na2");
    await lauf1(lx);
    expect(await z("na2", "nc")).toMatchObject({ status: "gesendet", betrag_lexoffice: "20.00", name_abweichend: true, pruefen_grund: "uebernommen_name" });
    await setze("na3", [G("nd", 30)]);
    await freigeben("kraftstoff", "na3", "nd");
    lx.verliere(1);
    await lauf1(lx);
    await faellig("na3");
    await lauf1(lx);
    expect(await z("na3", "nd")).toMatchObject({ status: "gesendet", betrag_lexoffice: "30.00", name_abweichend: false, pruefen_grund: "uebernommen" });
    expect(lx.posts()).toBe(2);   // un par unité, jamais deux
  });
  it("N1 + N3 · voie erneut_freigeben : abandon après échecs PASSAGERS (5xx) → reprise permise, recherche forcée, adoption signalée", async () => {
    const lx = lexware();
    await setze("na4", [G("ne", 9)]);
    await freigeben("kraftstoff", "na4", "ne");
    lx.verliere(1);
    await lauf1(lx);
    await q("update public.kraftstoff_lexoffice_belege set status = 'aufgegeben', letzter_fehler = 'voucher:503:', versuche = 8 where beleg_id = 'na4'");
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_bearbeiten('na4', 'ne', 'X', 1) r")).toMatch(/^55000/);   // cause passagère : pas de valeurs
    expect(await erneut("kraftstoff", "na4", "ne")).toMatchObject({ status: "wartet", vorher: "aufgegeben" });
    await lauf1(lx);
    expect(lx.posts()).toBe(1);
    expect(await z("na4", "ne")).toMatchObject({ status: "gesendet", pruefen_grund: "uebernommen" });
    for (const f of ["voucher:netz:", "suche:500:", "lauf:abgebrochen", "voucher:401:", "voucher:zeit"])
      expect((await eins("select public.kraftstoff_lexoffice_erneut_moeglich($1) r", [f])).r, f).toBe(true);
    expect((await eins("select public.kraftstoff_lexoffice_erneut_moeglich('suche:mehrdeutig') r")).r).toBe(false);
  });
  it("N3 · datei:typ / zu_gross : la re-Freigabe reprend les pièces ACTUELLES du Teil ; datum_ungueltig n'est plus repris (55000)", async () => {
    await setze("nd1", [G("nf", 6)]);
    await q("update public.kraftstoff_lexoffice_belege set status = 'aufgegeben', letzter_fehler = 'datei:typ' where beleg_id = 'nd1'");
    await setze("nd1", [G("nf", 6, { dateien: ["f-nf-neu"] })]);   // le Mitarbeiter a remplacé la pièce
    expect((await z("nd1", "nf")).datei_ids).toEqual(["f-nf"]);
    expect(await erneut("kraftstoff", "nd1", "nf")).toMatchObject({ status: "wartet" });
    expect((await z("nd1", "nf")).datei_ids).toEqual(["f-nf-neu"]);
    await q("update public.kraftstoff_lexoffice_belege set status = 'aufgegeben', letzter_fehler = 'daten:datum_ungueltig' where beleg_id = 'nd1'");
    expect(await erneut("kraftstoff", "nd1", "nf")).toMatch(/^55000/);
    expect((await eins("select public.kraftstoff_lexoffice_korrigierbar('daten:datum_ungueltig') r")).r).toBe(false);
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet' where beleg_id = 'nd1'");
  });
  it("D4 trocken : re-Freigabe explicite (droits, clé) ; un passage encore TROCKEN ne la reprend pas ; le passage réel l'envoie, une fois", async () => {
    const lx = lexware();
    await setze("lt1", [G("lb", 7)]);
    await freigeben("kraftstoff", "lt1", "lb");
    await lauf1(lx, {}, ", 'trocken'");
    expect(await z("lt1", "lb")).toMatchObject({ status: "trocken", post_versucht: false });
    expect((await z("lt1", "lb")).trocken_am).not.toBe(null);
    for (const k of ["lohn", "einsatzleiter", "ma"]) expect(await erneut(k, "lt1", "lb"), k).toMatch(/^42501/);
    await schalter({ [CLE]: "aus" });
    expect(await erneut("kraftstoff", "lt1", "lb")).toMatch(/^55000/);
    await schalter({ [CLE]: "an" });
    expect(await erneut("chefin", "lt1", "lb")).toMatchObject({ status: "wartet", vorher: "trocken" });
    await lauf1(lx, {}, ", 'trocken'");
    expect((await z("lt1", "lb")).status).toBe("wartet");   // attend la clé
    expect(lx.rufe).toEqual([]);
    await lauf1(lx, { LEXOFFICE_API_KEY: "test-k" }, ", 'echt'");
    expect(lx.posts()).toBe(1);
    expect((await z("lt1", "lb")).status).toBe("gesendet");
    expect((await z("lt1", "lb")).trocken_am, "N5 : réclamée en mode réel, plus de « sobald scharf geschaltet »").toBe(null);
    expect(await erneut("kraftstoff", "lt1", "lb")).toMatch(/^55000/);   // envoyé : rien à reprendre
    expect((await z("lt1", "lb")).aenderungen.map((e) => e.feld)).toEqual(["erneut_freigegeben"]);
  });
  it("D4 aufgegeben corrigeable (422 du contenu) : valeurs corrigées + re-Freigabe ; la recherche est FORCÉE (un POST a été tenté) ; non corrigeable → 55000", async () => {
    const lx = lexware();
    await setze("lt2", [G("lc", 8)]);
    await freigeben("kraftstoff", "lt2", "lc");
    lx.postStatus(422);
    await lauf1(lx);
    expect(await z("lt2", "lc")).toMatchObject({ status: "aufgegeben", post_versucht: true });
    expect((await z("lt2", "lc")).letzter_fehler).toMatch(/^voucher:422:/);
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_bearbeiten('lt2', 'lc', 'Probe Korrektur', 8.5) r")).toMatchObject({ status: "aufgegeben" });
    lx.postStatus(201);
    expect(await erneut("kraftstoff", "lt2", "lc")).toMatchObject({ status: "wartet", vorher: "aufgegeben" });
    await lauf1(lx);
    expect(lx.rufe).toEqual(["POST /v1/vouchers", "GET /v1/voucherlist", "POST /v1/vouchers", "POST /v1/vouchers/" + lx.vouchers[0].id + "/files"]);
    expect(lx.vouchers).toHaveLength(1);
    expect(await z("lt2", "lc")).toMatchObject({ status: "gesendet", betrag_manuell: "8.50", bezeichnung: "Probe Korrektur" });
    await setze("lt3", [G("ld", 3)]);
    await q("update public.kraftstoff_lexoffice_belege set status = 'aufgegeben', letzter_fehler = 'suche:mehrdeutig' where beleg_id = 'lt3'");
    expect(await erneut("kraftstoff", "lt3", "ld")).toMatch(/^55000/);
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_bearbeiten('lt3', 'ld', 'X', 1) r")).toMatch(/^55000/);
  });
  it("D5 : pendant le bail du worker, aucune correction (55000) ; bail échu → permise", async () => {
    await setze("lt4", [G("le", 4)]);
    await q("update public.kraftstoff_lexoffice_belege set status = 'fehler', lease_bis = now() + interval '5 minutes' where beleg_id = 'lt4'");
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_bearbeiten('lt4', 'le', 'Probe', 4.2) r")).toMatch(/^55000/);
    expect((await z("lt4", "le")).aenderungen).toEqual([]);
    await faellig("lt4");
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_bearbeiten('lt4', 'le', 'Probe', 4.2) r")).toMatchObject({ status: "fehler" });
  });
  it("D6 : verworfen redevenu geprüft → Bezeichnung et Betrag modifiés effacés (la Freigabe repropose le défaut et le nouveau montant), au journal", async () => {
    await setze("lt4", [A("le")]);
    expect(await z("lt4", "le")).toMatchObject({ status: "verworfen", bezeichnung: "Probe", betrag_manuell: "4.20" });
    await setze("lt4", [G("le", 5.5)]);
    const r = await z("lt4", "le");
    expect(r).toMatchObject({ status: "wartet_freigabe", bezeichnung: null, betrag_manuell: null, betrag_gesendet: "5.50" });
    expect(r.aenderungen.slice(-2).map((e) => [e.feld, e.vorher, e.nachher, e.grund])).toEqual([["bezeichnung", "Probe", null, "neu_geprueft"], ["betrag", 4.2, null, "neu_geprueft"]]);
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet' where status in ('wartet_freigabe', 'wartet', 'fehler')");
  });
});

describe("lexoffice · (5c) Bezeichnung et Betrag modifiables (payload Lexoffice SEULEMENT)", () => {
  const holen = (n = 50) => als("service", `select public.kraftstoff_lexoffice_holen(${n}) r`);
  const bearb = (k, id, bez, betrag, teil = null) => als(k, "select public.kraftstoff_lexoffice_bearbeiten($1, $2, $3, $4) r", [id, teil, bez, betrag]);
  const frei4 = (k, id, bez, betrag) => als(k, "select public.kraftstoff_lexoffice_freigeben($1, null, $2, $3) r", [id, bez, betrag]);
  // l'ÉTAT de tout le reste : chaque table publique hors la ligne de suivi, empreinte de son contenu
  const zustand = async () => {
    const t = await q(`select c.relname n from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
      and c.relname <> 'kraftstoff_lexoffice_belege' order by 1`);
    const out = {};
    for (const { n } of t) out[n] = (await eins(`select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) h from public.${'"' + n + '"'} x`)).h;
    out.fuelreq = (await eins("select md5(coalesce(value, '')) h from public.app_state where key = 'state:fuelreq'"))?.h || null;
    return out;
  };
  let rufe;
  const f = async (url, init) => { rufe.push([init.method, url, typeof init.body === "string" ? JSON.parse(init.body) : "form"]); return new Response(JSON.stringify(url.endsWith("/v1/vouchers") ? { id: "0a739052-ce80-4ae6-a276-34524eec43aa" } : {}), { status: url.endsWith("/v1/vouchers") ? 201 : 202 }); };
  let t = 0;
  const lauf1 = () => lauf({ menge: 50, env: { LEXOFFICE_API_KEY: "test-k" }, fetch: f, takt: neuerTakt({ jetzt: () => t, warte: async (ms) => { t += ms; } }),
    holen: async (n) => holen(n), ergebnis: async (id, r) => als("service", "select public.kraftstoff_lexoffice_ergebnis($1, $2, $3, $4, $5, $6::jsonb) r",
      [id, r.ergebnis, r.klasse || null, r.fehler || null, r.voucher_id || null, JSON.stringify(r.hochgeladen || {})]),
    laden: async () => ({ name: "x", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0x" }) });
  beforeAll(async () => {
    rufe = [];
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet' where status in ('wartet_freigabe', 'wartet', 'fehler')");
    await belegAnlegen("bw1"); await pruefen("bw1", { belegBetrag: 45.67 });
    await belegAnlegen("bw2"); await pruefen("bw2", { belegBetrag: 10 });
  });

  it("droits : MA, Büro, Lohnbuchhaltung, Einsatzleitung → 42501 ; anon sans exécution ; AUS → 55000 ; rien écrit", async () => {
    for (const k of ["ma", "verwaltung", "lohn", "einsatzleiter", "teamleiter", "ohne"]) expect(await bearb(k, "bw1", "X", 1), k).toMatch(/^42501/);
    expect(await bearb("anon", "bw1", "X", 1)).toMatch(/^42501 permission denied/);
    await schalter({ [CLE]: "aus" });
    expect(await bearb("chefin", "bw1", "X", 1)).toMatch(/^55000 Lexoffice-Versand ist nicht eingeschaltet/);
    await schalter({ [CLE]: "an" });
    expect(await zeile("bw1")).toMatchObject({ bezeichnung: null, betrag_manuell: null, aenderungen: [] });
  });

  it("validation (22023) : Bezeichnung 1–80, une ligne ; Betrag > 0, ≤ 5000, 2 décimales ; rien écrit", async () => {
    for (const b of ["", "   ", "x".repeat(81), "a\nb", "a\rb"]) expect(await bearb("chefin", "bw1", b, null), JSON.stringify(b)).toMatch(/^22023 Bezeichnung/);
    for (const b of [0, -1, 5000.01, 1.234]) expect(await bearb("chefin", "bw1", null, b), String(b)).toMatch(/^22023 Betrag/);
    expect(await frei4("chefin", "bw1", "ok", 0)).toMatch(/^22023/);   // ATOMIQUE : une valeur refusée = pas de Freigabe
    expect(await zeile("bw1")).toMatchObject({ status: "wartet_freigabe", bezeichnung: null, betrag_manuell: null, aenderungen: [] });
    expect(await bearb("chefin", "bw1", "x".repeat(80), 5000)).toMatchObject({ betrag_manuell: 5000 });   // les bornes passent
  });

  it("journal en ajout (feld, vorher, nachher, von = profil, am) ; même valeur = aucune ligne ; le reste de la base IDENTIQUE", async () => {
    const vor = await zustand();
    expect(await bearb("kraftstoff", "bw1", "  Musterfirma Beispiel  ", 44)).toMatchObject({ bezeichnung: "Musterfirma Beispiel", betrag_manuell: 44, status: "wartet_freigabe" });
    expect(await bearb("kraftstoff", "bw1", "Musterfirma Beispiel", 44)).toMatchObject({ betrag_manuell: 44 });
    const z = await zeile("bw1");
    expect(z.aenderungen.map((x) => [x.feld, x.vorher, x.nachher, x.von])).toEqual([
      ["bezeichnung", null, "x".repeat(80), KONTEN.chefin.sub], ["betrag", null, 5000, KONTEN.chefin.sub],
      ["bezeichnung", "x".repeat(80), "Musterfirma Beispiel", KONTEN.kraftstoff.sub], ["betrag", 5000, 44, KONTEN.kraftstoff.sub]]);
    expect(z.aenderungen.every((x) => x.am)).toBe(true);
    expect(z.betrag_aktuell).toBe("45.67");   // le montant geprüft ne bouge pas
    expect(await zustand()).toEqual(vor);   // state:fuelreq, miroir, comptes, Lohnabzüge, … : rien
  });

  it("Freigabe ATOMIQUE avec valeurs → le worker envoie les valeurs modifiées ; sans valeurs → les défauts", async () => {
    const vor = await zustand();
    expect(await frei4("kraftstoff", "bw1", "Neue Bezeichnung", 43.5)).toMatchObject({ status: "wartet", schon: false });
    expect(await frei4("chefin", "bw2", null, null)).toMatchObject({ status: "wartet", schon: false });
    expect(await zustand()).toEqual(vor);
    expect((await zeile("bw1")).aenderungen).toHaveLength(6);
    expect(await lauf1()).toMatchObject({ gesendet: 2 });
    const posts = rufe.filter((x) => x[1].endsWith("/v1/vouchers")).map((x) => x[2]);
    expect(posts.find((p) => p.voucherNumber === nr("bw1"))).toMatchObject({ contactName: "Neue Bezeichnung", totalGrossAmount: 43.5, totalTaxAmount: 6.95 });
    expect(posts.find((p) => p.voucherNumber === nr("bw2"))).toMatchObject({ contactName: "Testperson BW2", totalGrossAmount: 10 });
    expect(await zeile("bw1")).toMatchObject({ status: "gesendet", betrag_gesendet: "45.67", betrag_manuell: "43.50" });
  });

  it("une fois parti : plus de modification (55000), la Freigabe rend l'état ; en « fehler » sans voucher : modifiable, avec voucher : non", async () => {
    expect(await bearb("chefin", "bw1", "Später", 1)).toMatch(/^55000 Nicht mehr änderbar/);
    expect(await frei4("chefin", "bw1", "Später", 1)).toMatchObject({ status: "gesendet", schon: true });
    expect((await zeile("bw1")).bezeichnung).toBe("Neue Bezeichnung");
    await q("update public.kraftstoff_lexoffice_belege set status = 'fehler', lexoffice_voucher_id = null where beleg_id = 'bw2'");
    expect(await bearb("chefin", "bw2", "Korrigiert", 9.99)).toMatchObject({ status: "fehler", bezeichnung: "Korrigiert" });
    await q("update public.kraftstoff_lexoffice_belege set lexoffice_voucher_id = '0a739052-ce80-4ae6-a276-34524eec43ab' where beleg_id = 'bw2'");
    expect(await bearb("chefin", "bw2", "Nochmal", null)).toMatch(/^55000/);
    await q("update public.kraftstoff_lexoffice_belege set status = 'gesendet' where beleg_id = 'bw2'");
  });
});

describe("lexoffice · (5g) 20261224013600 : abandonné pendant le contrôle → bereit, jamais un envoi", () => {
  const bereit = (k, id) => als(k, "select public.kraftstoff_lexoffice_wieder_bereit($1) r", [id]);
  const stand = (id, x) => q(`update public.kraftstoff_lexoffice_belege set status = $2, letzter_fehler = $3, lexoffice_voucher_id = $4, post_versucht = true, versuche = 8,
    lease_bis = $5, freigegeben_von = $6, freigegeben_am = now() where beleg_id = $1`, [id, x.s || "aufgegeben", x.f || null, x.v || null, x.l || null, KONTEN.chefin.sub]);
  const holbar = async (id) => { await db.exec("begin"); try { return (await q("select public.kraftstoff_lexoffice_holen(50) r"))[0].r.some((a) => a.beleg_id === id); } finally { await db.exec("rollback"); } };
  beforeAll(async () => { await schalter({ [CLE]: "an" }); await belegAnlegen("wb"); await pruefen("wb"); });
  it("umfang, antwort, 4xx : la ligne attend de nouveau la Freigabe, la mémoire d'un envoi tenté reste, holen ne la prend pas", async () => {
    for (const f of ["suche:umfang", "suche:antwort", "suche:400:x", "suche:404:"]) {
      await stand("wb", { f });
      expect(await bereit("chefin", "wb"), f).toMatchObject({ status: "wartet_freigabe", schon: false });
      const z = await zeile("wb");
      expect(z, f).toMatchObject({ status: "wartet_freigabe", versuche: 0, letzter_fehler: null, post_versucht: true, freigegeben_von: null, freigegeben_am: null, lexoffice_voucher_id: null });
      expect(z.aenderungen.at(-1)).toMatchObject({ feld: "wieder_bereit", vorher: "aufgegeben", nachher: "wartet_freigabe", grund: f, von: KONTEN.chefin.sub });
      expect(await holbar("wb"), f).toBe(false);
    }
    expect(await bereit("chefin", "wb")).toMatchObject({ status: "wartet_freigabe", schon: true });   // second clic : rien
    expect(await freigeben("chefin", "wb")).toMatchObject({ status: "wartet" });
    expect(await holbar("wb")).toBe(true);   // seulement après la Freigabe d'une personne (et la recherche par numéro d'abord)
  });
  it("refusé : cause déjà reprise ailleurs, plusieurs trouvés, voucher connu, envoyé, tenu par le serveur", async () => {
    const V = "00000000-0000-4000-8000-0000000000aa";
    for (const x of [{ f: "suche:500:" }, { f: "suche:401:" }, { f: "suche:mehrdeutig" }, { f: "voucher:409:" }, { f: null }, { f: "suche:umfang", v: V }, { s: "gesendet", v: V }, { s: "wartet" }, { f: "suche:umfang", l: "2099-01-01T00:00:00Z" }]) {
      await stand("wb", x); const vor = await zeile("wb");
      expect(await bereit("chefin", "wb"), JSON.stringify(x)).toMatch(/^55000/);
      expect(await zeile("wb")).toEqual(vor);
    }
  });
  it("sans le droit de libérer : refus ; l'inverse retire la porte, la ligne reste", async () => {
    await stand("wb", { f: "suche:umfang" });
    for (const k of ["ma", "verwaltung", "lohn", "einsatzleiter", "teamleiter", "ohne", "anon", "service"]) expect(await bereit(k, "wb"), k).toMatch(/^42501/);
    await db.exec("begin"); await db.exec(lies("rollback", "20261224013600_lexoffice_wieder_bereit_1224_inverse.sql"));
    expect((await eins("select to_regprocedure('public.kraftstoff_lexoffice_wieder_bereit(text,text)') r")).r).toBe(null);
    await db.exec("rollback");
    await db.exec(lies("migrations", "20261224013600_lexoffice_wieder_bereit_1224.sql"));   // rejouable
    await stand("wb", { s: "gesendet", v: "00000000-0000-4000-8000-0000000000ab" });
  });
});

describe("lexoffice · (6) droits", () => {
  it("lecture : Kraftstoff-Manager, GF, Admin, Lohnbuchhaltung ; pas MA, Büro, Einsatzleitung, Teamleiter, anon", async () => {
    const n = await anzahl();
    for (const k of ["kraftstoff", "chefin", "master", "lohn"])
      expect(await als(k, "select count(*)::int r from public.kraftstoff_lexoffice_belege"), k).toBe(n);
    for (const k of ["ma", "verwaltung", "einsatzleiter", "teamleiter", "statistiker", "inaktiv"])
      expect(await als(k, "select count(*)::int r from public.kraftstoff_lexoffice_belege"), k).toBe(0);
    expect(await als("anon", "select count(*)::int r from public.kraftstoff_lexoffice_belege")).toMatch(/^42501/);
    for (const k of ["chefin", "kraftstoff"])
      expect(await als(k, "select count(*)::int r from public.kraftstoff_lexoffice_uhr"), k).toMatch(/^42501/);
  });
  it("aucune écriture client", async () => {
    for (const sql of ["insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, beleg_datum) values ('z', 'TB-0000000000', '2026-12-01') returning 1 r",
      "update public.kraftstoff_lexoffice_belege set status = 'wartet' returning 1 r", "delete from public.kraftstoff_lexoffice_belege returning 1 r"])
      for (const k of ["chefin", "kraftstoff", "lohn", "master"]) expect(await als(k, sql), k + " " + sql).toMatch(/^42501/);
  });
  it("exécution : anon rien ; authenticated la seule Freigabe (jugée au serveur), ni holen ni ergebnis ni ticken ; definer + search_path ''", async () => {
    const fns = await q(`select p.oid::regprocedure::text sig, p.prosecdef, p.proconfig,
      has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
      has_function_privilege('service_role', p.oid, 'execute') srv
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'kraftstoff\\_lexoffice\\_%' order by 1`);
    // 08.12.2026 — deux lots posés après celui-ci ajoutent leurs fonctions, chacune definer + search_path '' :
    //  20261208032000 (kraftstoff:lexoffice_schon_da_1208) : abgleichbar, schon_da_an (personne), schon_da_melden,
    //    schon_da_flags, abgleich_holen (le moteur, service_role), doch_senden, erledigt, abgleichen (l'écran, jugés au
    //    serveur par kraftstoff_lexoffice_tor ou le droit Kraftstoff/Leitung) ;
    //  20261208033000 (kraftstoff:lexoffice_streng_1208) : streng_an (personne), vorab_holen (service_role),
    //    streng_auftrag (l'écran, jugé par kraftstoff_lexoffice_tor) ; 20261214161000 (hotfix:lexoffice_vorschau_1214) : vorschau_an (personne), vorschau_senden (l'écran, jugé par tor), kategorien_melden, kategorien_alter, vorschau_werte (service_role).
    const NEU_1208 = ["kraftstoff_lexoffice_wieder_bereit(text,text)", /* 20261224013600 */ "kraftstoff_lexoffice_abgleich_holen(integer)", "kraftstoff_lexoffice_abgleichbar(kraftstoff_lexoffice_belege)",
      "kraftstoff_lexoffice_abgleichen()", "kraftstoff_lexoffice_doch_senden(text,text)", "kraftstoff_lexoffice_erledigt(text,text)",
      "kraftstoff_lexoffice_schon_da_an()", "kraftstoff_lexoffice_schon_da_flags(bigint[])", "kraftstoff_lexoffice_schon_da_melden(bigint,jsonb,text)",
      "kraftstoff_lexoffice_streng_an()", "kraftstoff_lexoffice_streng_auftrag(text,text)", "kraftstoff_lexoffice_vorab_holen(integer)", "kraftstoff_lexoffice_vorschau_an()", "kraftstoff_lexoffice_vorschau_senden(text,text,text,numeric,jsonb)", "kraftstoff_lexoffice_vorschau_werte(bigint[])", "kraftstoff_lexoffice_kategorien_melden(jsonb)", "kraftstoff_lexoffice_kategorien_alter()"];
    const AUTH_1208 = ["kraftstoff_lexoffice_wieder_bereit(text,text)", "kraftstoff_lexoffice_doch_senden(text,text)", "kraftstoff_lexoffice_erledigt(text,text)",
      "kraftstoff_lexoffice_abgleichen()", "kraftstoff_lexoffice_streng_auftrag(text,text)", "kraftstoff_lexoffice_vorschau_senden(text,text,text,numeric,jsonb)"];
    const SRV_1208 = ["kraftstoff_lexoffice_abgleich_holen(integer)", "kraftstoff_lexoffice_schon_da_flags(bigint[])",
      "kraftstoff_lexoffice_schon_da_melden(bigint,jsonb,text)", "kraftstoff_lexoffice_vorab_holen(integer)", "kraftstoff_lexoffice_vorschau_werte(bigint[])", "kraftstoff_lexoffice_kategorien_melden(jsonb)", "kraftstoff_lexoffice_kategorien_alter()"];
    expect(fns.map((x) => x.sig).sort()).toEqual([...NEU_1208,
      "kraftstoff_lexoffice_an()", "kraftstoff_lexoffice_bearbeiten(text,text,text,numeric)", "kraftstoff_lexoffice_betrag_folgen(text,text,text)", "kraftstoff_lexoffice_dateien(jsonb)", "kraftstoff_lexoffice_datum(text,timestamp with time zone)", "kraftstoff_lexoffice_einreihen()",
      "kraftstoff_lexoffice_eintragen(text,text,text,text,text,text[])",
      "kraftstoff_lexoffice_ergebnis(bigint,text,text,text,text,jsonb,jsonb)", "kraftstoff_lexoffice_erneut_freigeben(text,text,text,numeric)", "kraftstoff_lexoffice_erneut_moeglich(text)",
      "kraftstoff_lexoffice_freigeben(text,text,text,numeric)", "kraftstoff_lexoffice_holen(integer,text)", "kraftstoff_lexoffice_korrigierbar(text)",
      "kraftstoff_lexoffice_name(text)", "kraftstoff_lexoffice_nummer(text,integer)", "kraftstoff_lexoffice_ticken()",
      "kraftstoff_lexoffice_tor(text,text)", "kraftstoff_lexoffice_werte_setzen(bigint,text,numeric,uuid)", "kraftstoff_lexoffice_zurueckziehen(text,text)"].sort());
    for (const x of fns) {
      expect(x.anon, x.sig).toBe(false);
      expect(x.auth, x.sig).toBe(["kraftstoff_lexoffice_freigeben(text,text,text,numeric)", "kraftstoff_lexoffice_bearbeiten(text,text,text,numeric)",
        "kraftstoff_lexoffice_erneut_freigeben(text,text,text,numeric)", ...AUTH_1208].includes(x.sig));
      expect(x.prosecdef, x.sig).toBe(true);
      expect(x.proconfig, x.sig).toEqual(['search_path=""']);
    }
    expect(fns.filter((x) => x.srv).map((x) => x.sig).sort()).toEqual(["kraftstoff_lexoffice_ergebnis(bigint,text,text,text,text,jsonb,jsonb)", "kraftstoff_lexoffice_holen(integer,text)", ...SRV_1208].sort());
    expect(await als("anon", "select public.kraftstoff_lexoffice_holen(1) r")).toMatch(/^42501/);
    expect(await als("chefin", "select public.kraftstoff_lexoffice_holen(1) r")).toMatch(/^42501/);
  });
});

describe("lexoffice · (7) inverse", () => {
  it("55000 sous la clé ; 55000 si la table n'est pas vide ; puis passe avec l'accord explicite", async () => {
    expect(I43).toContain("55000");
    const ex = async (sql) => { try { await db.exec(sql); return null; } catch (e) { return e.code; } };
    expect(await ex(I431)).toBe("55000");
    expect(await ex(I43)).toBe("55000");
    await schalter({ [CLE]: "aus" });
    expect(await ex(I4320)).toBe("55000");
    expect(await ex(I4330)).toBe("55000");
    expect(await ex(I4340)).toBe("55000");
    expect(await ex(I4350)).toBe("55000");
    await schalter({ [CLE]: "aus" });
    expect(await ex(I4350)).toBe("55000");   // des adoptions restent à vérifier (banc 5f)
    expect(await ex(I4340)).toBe("55000");   // des envois tentés sans voucher / des re-Freigaben existent (banc 5f)
    expect(await ex(I431)).toBe(null);
    expect(await ex(I4330)).toBe("55000");   // des retraits existent (banc 5e)
    // 005130 seule, dans une transaction : rend le déclencheur et les fonctions d'avant, sans « verworfen » ni la marque
    expect(await ex("begin; set local josan.lexoffice_inverse_erlaubt = 'ja'; " + I4350 + " " + I4340 + " " + I4330)).toBe(null);
    expect((await eins(`select to_regprocedure('public.kraftstoff_lexoffice_zurueckziehen(text,text)') is null a,
      to_regprocedure('public.kraftstoff_lexoffice_betrag_folgen(text,text,text)') is null b,
      not exists (select 1 from information_schema.columns where table_name = 'kraftstoff_lexoffice_belege' and column_name = 'zurueckgezogen_am') c,
      not exists (select 1 from public.kraftstoff_lexoffice_belege where status = 'verworfen') d,
      position('belegBetrag' in (select pg_get_triggerdef(oid) from pg_trigger where tgname = 'trg_96_kraftstoff_lexoffice')) = 0 e`))).toEqual({ a: true, b: true, c: true, d: true, e: true });
    await ex("rollback");
    expect(await ex(I4320)).toBe("55000");   // des valeurs modifiées existent
    expect(await ex(I43)).toBe("55000");   // la table porte la mémoire de ce qui est parti
    expect(I4833 && I4832, "les inverses des lots du 08.12 sont dans l'arbre").toBeTruthy();
    expect(await ex("begin; set local josan.lexoffice_inverse_erlaubt = 'ja'; " + lies("rollback", "20261221950000_autonomie_ohne_deckel_1221_inverse.sql") + " " + lies("rollback", "20261214160100_geld_autopilot_lot2_inverse.sql") + " " + lies("rollback", "20261214160000_geld_autopilot_lexoffice_inverse.sql") + " " + I4833 + " " + I4832 + " " + I4350 + " " + I4340 + " " + I4330 + " " + I4320 + " " + I43 + " commit;")).toBe(null);
    expect((await eins("select to_regclass('public.kraftstoff_lexoffice_belege') r")).r).toBe(null);
    expect(await q("select tgname from pg_trigger where tgname = 'trg_96_kraftstoff_lexoffice'")).toEqual([]);
    await pruefen("nach-inverse");   // le miroir vit sans le déclencheur
  });
});
