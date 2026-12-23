// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, ordre de M6 ekrj — LOT SEUL, migration livrée) —
//  LA REPRISE D'UN VÉHICULE PAR QR PRÉVIENT LE CONDUCTEUR PRÉCÉDENT.
//
//  Un Mitarbeiter signe au QR l'Übernahme d'une voiture attribuée à un collègue (« la remise des clés ne
//  bloque jamais », R33). Les cloches partent de SON compte : `fz-protokoll-ma-vorher:<pv>` (« Fahrzeug
//  weitergegeben », fahrzeugAkte.js#protokollMaMeldungen) et `fz-entzug:<fz>:<collègue>` (« Fahrzeug nicht
//  mehr zugeordnet », fuhrpark/repository.js#meldeZuordnung). Depuis E1 (20261031123600) et glocke-droits
//  (20261107170000), glocke_senden refuse 42501 la cloche d'un Mitarbeiter vers ma:<un autre> sans un FAIT que
//  le serveur lit (glocke_kollegen_sachverhalt). Aucun fait du Fuhrpark n'y était : les deux cloches tombaient,
//  avalées par fpMelden / meldeZuordnung — le collègue restait comptable d'une voiture qu'il n'a plus
//  (prod, 21.11 : fz-protokoll-ma-vorher = 0 ligne).
//  REMÈDE : 20261121030000_m8_fz_qr_uebernahme_glocke.sql — le fait « fuhrpark » : le serveur lit state:fuhrpark
//  (un PV d'Übernahme de CE compte, sur CE véhicule, de moins de 15 minutes, non révoqué, dont le conducteur
//  d'avant est le destinataire et a bien tenu ce véhicule) et rédige lui-même titre et texte.
//  Tout le reste reste refusé 42501 (témoins). Chemin TABLES, toutes les migrations, client réel. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import path from "node:path";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  const { glockeKlient } = await import("../k4/_glocke-rest.js");
  const modul = m.supabaseModul();
  return { ...modul, createClient: (...a) => glockeKlient(modul.createClient(...a), m.G) };
});

const ALS = new AsyncLocalStorage();
const KONTEN = {
  A: { id: "00000000-0000-4000-8000-0000f4a00001", email: "neu@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-ma-neu", maUuid: "00000000-0000-4000-8000-0000f4a0f001" },
  C: { id: "00000000-0000-4000-8000-0000f4a00003", email: "vorher@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-ma-vorher", maUuid: "00000000-0000-4000-8000-0000f4a0f003" },
  D: { id: "00000000-0000-4000-8000-0000f4a00004", email: "dritt@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-ma-dritt", maUuid: "00000000-0000-4000-8000-0000f4a0f004" },
};
const WER_C = { art: "ma", id: KONTEN.C.maKv, kontoId: KONTEN.C.id };
let G;
const adapter = {};
const lsMaps = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

/** Une SESSION neuve (graphe de modules rechargé : aucun mémo d'envoi) du compte `rolle`. */
async function sitzung(rolle) {
  const name = `s${++lfd}${rolle}`;
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const BF = await import("../../data/backendFlag.js");
    const N = await import("../../modules/notifications/repository.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    const AK = await import("../../modules/fuhrpark/fahrzeugAkte.js");
    return { name, S, BF, R: N.notificationsRepository, AK };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

async function weltAufbauen() {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const k of Object.values(KONTEN)) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [k.id, k.email]);
    if (k.maUuid) await G.db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, $2, 'Probe ' || $2)`, [k.maUuid, k.maKv]);
    await G.db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, mitarbeiter_uuid) values ($1, $2, $3, $4, $5, $6)`,
      [k.id, k.email, k.role, k.drole, k.maKv || null, k.maUuid || null]);
  }
  // la carte de la prod pour la cloche (cartes 1121T0003Z) : la table fait foi, sans copie au magasin
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus" })]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.A.id; }, set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost", origin: "http://bank" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await Promise.race([G.schliessen().catch(() => {}), schlaf(3000)]); }, 20000);

const FZ = "F-POOL", KZ = "B-PL 1", PV = "pv-qr-1";
const vorMin = (m) => new Date(Date.now() - m * 60000).toISOString();
const pv = (id, fz, kz, { maId = KONTEN.A.maKv, vorher = KONTEN.C.maKv, min = 1, mehr = {} } = {}) => ({
  id, fahrzeugId: fz, kennzeichen: kz, maId, maName: "Probe Neu", art: "uebernahme", km: 48210, tank: "1/2", zustand: "ok",
  ort: "Betrieb", selbstAbholung: true, mitarbeiterIdVorher: vorher, unterschriftId: "u-" + id, wer: "Probe Neu", ts: vorMin(min), ...mehr });
/** state:fuhrpark tel que le serveur le porte juste après la signature au QR (la pièce est écrite, l'attribution suit). */
const WELT = () => ({
  fahrzeuge: [
    { id: FZ, kennzeichen: KZ, name: "Pool-Bus", mitarbeiterId: KONTEN.C.maKv },
    { id: "F-ALT", kennzeichen: "B-AL 2", name: "Alt", mitarbeiterId: KONTEN.A.maKv },
    { id: "F-FREMD", kennzeichen: "B-FR 3", name: "Fremd", mitarbeiterId: KONTEN.C.maKv },
    { id: "F-WID", kennzeichen: "B-WI 4", name: "Widerruf", mitarbeiterId: KONTEN.C.maKv },
    { id: "F-NIE", kennzeichen: "B-NI 5", name: "Nie", mitarbeiterId: null },
    { id: "F-OHNE", kennzeichen: "B-OH 6", name: "Ohne", mitarbeiterId: KONTEN.C.maKv },
    { id: "F-EHEM", kennzeichen: "B-EH 7", name: "Ehemals", mitarbeiterId: KONTEN.D.maKv },   // tenu AUTREFOIS par C, aujourd'hui par D
    { id: "F-FREI", kennzeichen: "B-FR 8", name: "Frei", mitarbeiterId: KONTEN.A.maKv },      // rendu par C hier, repris aujourd'hui par A
  ],
  zuordnungen: [
    { id: "z1", fahrzeugId: FZ, mitarbeiterId: KONTEN.C.maKv, mitarbeiterName: "Probe Vorher", von: "2026-11-01", bis: null },
    { id: "z2", fahrzeugId: "F-ALT", mitarbeiterId: KONTEN.C.maKv, mitarbeiterName: "Probe Vorher", von: "2026-10-01", bis: "2026-11-20" },
    { id: "z3", fahrzeugId: "F-EHEM", mitarbeiterId: KONTEN.C.maKv, mitarbeiterName: "Probe Vorher", von: "2026-09-01T07:00:00.000Z", bis: "2026-10-01T08:00:00.000Z", beendetAm: "2026-10-01T08:00:00.000Z" },
    { id: "z4", fahrzeugId: "F-EHEM", mitarbeiterId: KONTEN.D.maKv, mitarbeiterName: "Probe Dritt", von: "2026-10-01T08:00:00.000Z", bis: null },
    { id: "z5", fahrzeugId: "F-FREI", mitarbeiterId: KONTEN.C.maKv, mitarbeiterName: "Probe Vorher", von: "2026-11-01T07:00:00.000Z", bis: vorMin(1440), beendetAm: vorMin(1440) },
    { id: "z6", fahrzeugId: "F-FREI", mitarbeiterId: KONTEN.A.maKv, mitarbeiterName: "Probe Neu", von: vorMin(0), bis: null },
  ],
  protokolle: [
    pv(PV, FZ, KZ),
    pv("pv-alt", "F-ALT", "B-AL 2", { min: 180 }),                                     // PV ancien (3 h)
    pv("pv-fremd", "F-FREMD", "B-FR 3", { maId: "m8n-ma-dritt" }),                     // PV d'un AUTRE compte
    pv("pv-wid", "F-WID", "B-WI 4", { mehr: { widerrufen: { am: vorMin(0), grund: "Irrtum" } } }),   // PV révoqué
    pv("pv-nie", "F-NIE", "B-NI 5"),                                                   // le « précédent » n'a jamais tenu ce véhicule
    { ...pv("pv-rueck", FZ, KZ), art: "rueckgabe" },                                   // une Rückgabe n'est pas une reprise
    pv("pv-ehem", "F-EHEM", "B-EH 7"),                                                 // « précédent » = un conducteur d'AUTREFOIS, pas le dernier
    pv("pv-frei", "F-FREI", "B-FR 8"),                                                 // la période de C a été close HIER, pas par ce PV
  ],
  ereignisse: [], fuehrerscheine: {}, einstellungen: {},
});
// le décor s'écrit en SERVICE (sans session) : la garde de state:fuhrpark ne laisse un Mitarbeiter qu'ajouter SES pièces
const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });
const fuhrparkSetzen = (W) => alsDienst(`insert into public.app_state (key, value) values ('state:fuhrpark', $1)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(W)]);
async function weltSetzen() {
  await fuhrparkSetzen(WELT());
  await alsDienst("delete from public.notifications where quelle_id like 'fz-%'");
}
const vomNeuen = async (n) => { const A = await sitzung("A"); return im(A, () => A.R.sende(typeof n === "function" ? n(A) : n).then(() => "ok", (e) => String((e && e.message) || e))); };
const beimVorherigen = async (id) => { const C = await sitzung("C"); return (await im(C, () => C.R.list(WER_C))).filter((n) => n.id === id); };
// les cloches telles que l'app les envoie : la 1re par son constructeur réel, la 2e mot pour mot de meldeZuordnung
const WEITER = (pvId = PV, fz = FZ, kz = KZ) => (D) => D.AK.protokollMaMeldungen(pv(pvId, fz, kz), { vorherMaId: KONTEN.C.maKv, protokolliertVon: "QR (ohne Manager)" }).find((m) => m.id === "fz-protokoll-ma-vorher:" + pvId);
const ENTZUG = (fz = FZ, kz = KZ, an = KONTEN.C.maKv) => ({ an: "ma:" + an, typ: "fahrzeug_entzogen", prioritaet: "info", id: `fz-entzug:${fz}:${an}`,
  titel: "Fahrzeug nicht mehr zugeordnet", text: `${kz} · Pool-Bus ist dir nicht mehr zugeordnet.`, ziel: { tab: "profil" } });
const REFUS = /Keine Berechtigung/;

describe("NUIT 21.11 · Fuhrpark — reprise par QR : le conducteur précédent l'apprend (fait « fuhrpark » lu par le serveur)", () => {
  it("témoin : le Mitarbeiter qui reprend reçoit SA cloche (à lui-même, permis)", async () => {
    await weltSetzen();
    expect(await vomNeuen((D) => D.AK.protokollMaMeldungen(pv(PV, FZ, KZ), { vorherMaId: KONTEN.C.maKv })[0])).toBe("ok");
  }, 120000);

  it("« Fahrzeug weitergegeben » (fz-protokoll-ma-vorher) arrive chez le conducteur précédent, texte du serveur", async () => {
    await weltSetzen();
    expect(await vomNeuen(WEITER())).toBe("ok");
    const g = await beimVorherigen("fz-protokoll-ma-vorher:" + PV);
    expect(g).toHaveLength(1);
    expect(g[0].titel).toBe("Fahrzeug weitergegeben");
    expect(g[0].text).toMatch(/^Übernahme B-PL 1 · \d\d\.\d\d\.\d{4}, \d\d:\d\d · km 48210 · protokolliert von QR \(ohne Manager\) · übernommen von Probe m8n-ma-neu$/);
    expect(g[0].gelesen_am).toBeFalsy();
  }, 120000);

  it("« Fahrzeug nicht mehr zugeordnet » (fz-entzug) arrive chez le conducteur précédent — avant comme après l'attribution", async () => {
    await weltSetzen();
    expect(await vomNeuen(ENTZUG())).toBe("ok");
    const g = await beimVorherigen(`fz-entzug:${FZ}:${KONTEN.C.maKv}`);
    expect(g).toHaveLength(1);
    expect(g[0].titel).toBe("Fahrzeug nicht mehr zugeordnet");
    expect(g[0].text).toBe("B-PL 1 · Pool-Bus ist dir nicht mehr zugeordnet.");
    // après l'attribution qui suit le PV : le véhicule est au repreneur, la période du précédent est close
    // (fuhrpark/logic.js#zuordnungenAktualisiert : `bis` = l'instant de l'attribution, puis la période ouverte du repreneur)
    const W = WELT(), T = vorMin(0); W.fahrzeuge[0].mitarbeiterId = KONTEN.A.maKv;
    Object.assign(W.zuordnungen[0], { bis: T, beendetAm: T, beendetVon: "Probe Neu" });
    W.zuordnungen.push({ id: "z-neu", fahrzeugId: FZ, mitarbeiterId: KONTEN.A.maKv, mitarbeiterName: "Probe Neu", von: T, bis: null });
    await fuhrparkSetzen(W);
    await alsDienst("delete from public.notifications where quelle_id like 'fz-%'");
    expect(await vomNeuen(ENTZUG())).toBe("ok");
    expect(await beimVorherigen(`fz-entzug:${FZ}:${KONTEN.C.maKv}`)).toHaveLength(1);
  }, 120000);

  it("le texte et le titre envoyés par le client ne comptent pas : le serveur rédige", async () => {
    await weltSetzen();
    expect(await vomNeuen((D) => ({ ...WEITER()(D), titel: "Du bist gefeuert", text: "frei erfunden", prioritaet: "kritisch", ziel: { view: "lohn" } }))).toBe("ok");
    const g = await beimVorherigen("fz-protokoll-ma-vorher:" + PV);
    expect(g[0].titel).toBe("Fahrzeug weitergegeben");
    expect(g[0].text).not.toMatch(/erfunden/);
    expect(g[0].prioritaet).toBe("info");
    expect(g[0].ziel).toEqual({ tab: "profil", fzProtokoll: PV });
  }, 120000);

  describe("témoins : tout le reste reste refusé (42501)", () => {
    const refuse = async (n, id) => { await weltSetzen(); expect(await vomNeuen(n)).toMatch(REFUS); if (id) expect(await beimVorherigen(id)).toHaveLength(0); };
    it("pas de PV : un id de protocole inconnu", () => refuse(WEITER("gibt-es-nicht"), "fz-protokoll-ma-vorher:gibt-es-nicht"), 120000);
    it("PV ancien (3 h)", () => refuse(WEITER("pv-alt", "F-ALT", "B-AL 2"), "fz-protokoll-ma-vorher:pv-alt"), 120000);
    it("PV ancien : la cloche « nicht mehr zugeordnet » de ce véhicule aussi", () => refuse(ENTZUG("F-ALT", "B-AL 2")), 120000);
    it("PV d'un AUTRE compte", () => refuse(WEITER("pv-fremd", "F-FREMD", "B-FR 3"), "fz-protokoll-ma-vorher:pv-fremd"), 120000);
    it("PV révoqué", () => refuse(WEITER("pv-wid", "F-WID", "B-WI 4"), "fz-protokoll-ma-vorher:pv-wid"), 120000);
    it("le « précédent » nommé par le PV n'a jamais tenu ce véhicule", () => refuse(WEITER("pv-nie", "F-NIE", "B-NI 5"), "fz-protokoll-ma-vorher:pv-nie"), 120000);
    // verdict CTRL (n°54) : le DERNIER conducteur seulement — une zuordnung ancienne ne suffit pas
    it("zuordnung ANCIENNE : le destinataire a tenu le véhicule autrefois, un autre le tient aujourd'hui", () => refuse(WEITER("pv-ehem", "F-EHEM", "B-EH 7"), "fz-protokoll-ma-vorher:pv-ehem"), 120000);
    it("zuordnung ANCIENNE : « nicht mehr zugeordnet » de ce véhicule aussi", () => refuse(ENTZUG("F-EHEM", "B-EH 7"), `fz-entzug:F-EHEM:${KONTEN.C.maKv}`), 120000);
    it("période close HIER (pas par ce PV), véhicule déjà au repreneur", () => refuse(WEITER("pv-frei", "F-FREI", "B-FR 8"), "fz-protokoll-ma-vorher:pv-frei"), 120000);
    it("période close HIER : « nicht mehr zugeordnet » aussi", () => refuse(ENTZUG("F-FREI", "B-FR 8"), `fz-entzug:F-FREI:${KONTEN.C.maKv}`), 120000);
    it("une Rückgabe n'ouvre rien", () => refuse(WEITER("pv-rueck"), "fz-protokoll-ma-vorher:pv-rueck"), 120000);
    it("autre véhicule : aucun PV de ce compte dessus", () => refuse(ENTZUG("F-OHNE", "B-OH 6")), 120000);
    it("autre destinataire que le conducteur d'avant", () => refuse((D) => ({ ...WEITER()(D), an: "ma:m8n-ma-dritt" })), 120000);
    it("autre destinataire : « nicht mehr zugeordnet » à un tiers", () => refuse(ENTZUG(FZ, KZ, "m8n-ma-dritt")), 120000);
    it("l'id du bon PV sous un autre type de cloche", () => refuse((D) => ({ ...WEITER()(D), typ: "mitteilung" })), 120000);
    it("le bon type sans id de fait (cloche libre à un collègue)", () => refuse((D) => ({ ...WEITER()(D), id: "frei-1" })), 120000);
  });
  // ---- la migration elle-même (ces cas changent la fonction : ils passent en dernier et la remettent) ----
  describe("la migration 20261121030000 : rejouable, garde d'arrêt, retour", () => {
    const DATEI = "20261121030000_m8_fz_qr_uebernahme_glocke.sql", VON_0711 = "20261107170000_glocke_droits_ma_an_kollegen_sachverhalt.sql";
    const sql = (f) => fs.readFileSync(path.join(MIG, f), "utf8");
    const md5 = async () => (await alsDienst(`select md5(p.prosrc) as m from pg_proc p where p.oid = to_regprocedure('public.glocke_kollegen_sachverhalt(text, text, text, text[], text)')`)).rows[0].m;
    const spiele = (text) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); try { await G.db.exec(text); return "ok"; } catch (e) { return String((e && e.message) || e); } });
    const rechte = async () => (await alsDienst(`select has_function_privilege('authenticated', 'public.glocke_kollegen_sachverhalt(text, text, text, text[], text)', 'execute') as a,
      has_function_privilege('anon', 'public.glocke_kollegen_sachverhalt(text, text, text, text[], text)', 'execute') as b`)).rows[0];
    // le seul bloc de la fonction dans la migration du 07.11 — c'est le RETOUR écrit en tête du fichier
    const block0711 = () => { const t = sql(VON_0711); const a = t.indexOf("create or replace function public.glocke_kollegen_sachverhalt("); return t.slice(a, t.indexOf("end $$;", a) + "end $$;".length); };

    // 23.12.2026 (A5) : 20261223540000 complète la même fonction (cloche du fil privé d'une Baustelle). Ces cas
    // éprouvent CETTE migration-ci : on revient d'abord à son corps par le retour livré avec la suivante.
    beforeAll(async () => {
      expect(await spiele(fs.readFileSync(path.join(MIG, "..", "rollback", "20261223673100_z5_glocke_datum_deutsch_1223_inverse.sql"), "utf8"))).toBe("ok");   // Z5 23.12 : zuletzt gesetzt, zuerst zurück
      expect(await spiele(fs.readFileSync(path.join(MIG, "..", "rollback", "20261223540000_a5_glocke_privat_baustelle_1223_inverse.sql"), "utf8"))).toBe("ok");
    }, 120000);

    it("le fichier ne porte ni DELETE, ni DROP, ni TRUNCATE, ni table, ni glocke_senden redéfinie", () => {
      const code = sql(DATEI).split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
      expect(code).not.toMatch(/\b(delete\s+from|drop\s|truncate|alter\s+table|create\s+table|insert\s+into|update\s+public)/i);
      expect(code).not.toMatch(/function\s+public\.glocke_senden/i);
      expect(code.match(/create or replace function/gi)).toHaveLength(1);
    });
    it("la fonction reste interne : ni authenticated ni anon ne l'exécutent", async () => {
      expect(await rechte()).toEqual({ a: false, b: false });
    }, 120000);
    it("rejouable : jouée une 2e puis une 3e fois, même corps, même comportement", async () => {
      const vorher = await md5();
      expect(await spiele(sql(DATEI))).toBe("ok");
      expect(await spiele(sql(DATEI))).toBe("ok");
      expect(await md5()).toBe(vorher);
      expect(await rechte()).toEqual({ a: false, b: false });
      await weltSetzen();
      expect(await vomNeuen(WEITER())).toBe("ok");
    }, 120000);
    it("garde d'arrêt : un corps inconnu arrête la migration, rien n'est écrasé", async () => {
      const unbekannt = block0711().replace("v_ich := coalesce(nullif(btrim(v_ich), ''), 'Ein Kollege');", "v_ich := coalesce(nullif(btrim(v_ich), ''), 'Jemand');");
      expect(unbekannt).not.toBe(block0711());
      expect(await spiele(unbekannt)).toBe("ok");
      const fremd = await md5();
      expect(await spiele(sql(DATEI))).toMatch(/unbekannten Stand/);
      expect(await md5()).toBe(fremd);
    }, 120000);
    it("retour : le bloc du 07.11 rejoué, les deux cloches sont de nouveau refusées ; la migration rejouée les rouvre", async () => {
      expect(await spiele(block0711())).toBe("ok");
      await weltSetzen();
      expect(await vomNeuen(WEITER())).toMatch(REFUS);
      expect(await vomNeuen(ENTZUG())).toMatch(REFUS);
      expect(await spiele(sql(DATEI))).toBe("ok");
      expect(await vomNeuen(WEITER())).toBe("ok");
      expect(await vomNeuen(ENTZUG())).toBe("ok");
    }, 120000);
  });
});
