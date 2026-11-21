// ============================================================
//  NUIT 21.11.2026 (M8.personal, pour le lot n°7) — UNE NACHRICHT RETIRÉE RETIRE SES CLOCHES,
//  SUR LE CHEMIN TABLES (celui de la prod : read_from.notifications = "tables", "notifications:kv" = "aus").
//
//  Le banc voisin (nuit-1121-personal/chat-ruecknahme-glocke.test.js) joue le magasin en mémoire (DEMO). Ici :
//  PGlite, TOUTES les migrations, RLS par compte, client réel. Le Mitarbeiter écrit sur le fil du chantier, la
//  cloche « Neue Nachricht » sonne chez la Disposition (une ligne par compte). Il retire son message depuis SA
//  session, par le vrai repository : `glocke_zurueckziehen` pose `zurueckgezogen_am` sur les lignes de CE message
//  (le Mitarbeiter ne LIT pas ces lignes : il les retire comme leur émetteur). Rien d'autre ne bouge.
//  (a) retrait depuis la vraie session · (b) contre-cas · (c) témoins éteints · (d) morsure :
//  `N7_MORSURE=1` pose la carte « aus » dans le cas « an » et DOIT rendre ce banc rouge.
//  BANC SEUL, aucune ligne d'app. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  const { glockeKlient } = await import("../k4/_glocke-rest.js");
  const modul = m.supabaseModul();
  return { ...modul, createClient: (...a) => glockeKlient(modul.createClient(...a), m.G) };
});

const ALS = new AsyncLocalStorage();
const KONTEN = {
  D: { id: "00000000-0000-4000-8000-0000c7a00001", email: "dispo@m8n7.test", role: "disposition", drole: "einsatzleiter" },
  E: { id: "00000000-0000-4000-8000-0000c7a00004", email: "dispo2@m8n7.test", role: "disposition", drole: "disponent" },
  A: { id: "00000000-0000-4000-8000-0000c7a00002", email: "ma1@m8n7.test", role: "mitarbeiter", drole: null, maKv: "m8n7-ma1", maUuid: "00000000-0000-4000-8000-0000c7a0f002", name: "Probe Eins" },
  B: { id: "00000000-0000-4000-8000-0000c7a00003", email: "ma2@m8n7.test", role: "mitarbeiter", drole: null, maKv: "m8n7-ma2", maUuid: "00000000-0000-4000-8000-0000c7a0f003", name: "Probe Zwei" },
};
let G;
const adapter = {};
const lsMaps = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

/** Une SESSION neuve (graphe de modules rechargé) du compte `rolle`. */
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
    const C = await import("../../modules/chat/repository.js");
    const RG = await import("../../modules/chat/ruecknahmeGlocken.js");
    const V = await import("../../lib/verlauf.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    const k = KONTEN[rolle];
    V.setVerlaufAkteur({ name: k.name || "Bank Dispo", rolle: k.role === "mitarbeiter" ? "Mitarbeiter" : "Disposition" });
    return { name, S, BF, R: N.notificationsRepository, C: C.chatRepository, RG, k };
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
    if (k.maUuid) await G.db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, $2, $3)`, [k.maUuid, k.maKv, k.name]);
    await G.db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, mitarbeiter_uuid) values ($1, $2, $3, $4, $5, $6)`,
      [k.id, k.email, k.role, k.drole, k.maKv || null, k.maUuid || null]);
  }
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", "schreib_zeile.chat": "ein", "lies_zeile.chat": "ein", "kvs:chat": "tables", chat: "kv" })]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.D.id; }, set: () => {} });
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

const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });

const SCHALTER = "chat:ruecknahme_glocke_1121";
const MORSURE = process.env.N7_MORSURE === "1";
// la carte de la prod pour ce circuit (cartes 1121T0003Z) : cloches en table, fil écrit et lu ligne par ligne
const PROD = { notifications: "tables", "notifications:kv": "aus", "schreib_zeile.chat": "ein", "lies_zeile.chat": "ein", "kvs:chat": "tables", chat: "kv" };
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ ...PROD, ...mehr })]);
let fLfd = 0;
const faden = () => `s_bank-n7-${++fLfd}_b1_t2`;
/** Les lignes de cloche d'un fil, vivantes ou retirées (lues en service). */
const zeilen = async (konv) => (await alsDienst(`select quelle_id, empfaenger_id, absender_id, zurueckgezogen_am from public.notifications where quelle_id like $1 order by quelle_id, empfaenger_id`, [`chat:${konv}:%`])).rows;
const vonMsg = (rows, mid) => rows.filter((z) => z.quelle_id.includes(`:${mid}:`));
const lebend = (rows) => rows.filter((z) => z.zurueckgezogen_am == null);
const bis = async (fn, ms = 8000) => { const ende = Date.now() + ms; for (;;) { if (await fn()) return true; if (Date.now() > ende) return false; await schlaf(50); } };

async function schreiben(D, konv, text) {
  return im(D, () => D.C.senden(konv, { text, vonId: D.k.maKv, vonName: D.k.name, vonRolle: "Mitarbeiter", baustelle: "Bankstelle n7" }));
}

describe("NUIT 21.11 · lot n°7, chemin TABLES — une Nachricht retirée retire ses cloches", () => {
  it("(a)+(b) clé « an » : MA-1 retire SON message depuis SA session → les lignes de CE message sont retirées chez la Disposition ; son autre message, et celui de MA-2 sur un autre fil, restent", async () => {
    await karte({ [SCHALTER]: MORSURE ? "aus" : "an" });
    const K = faden();
    const A = await sitzung("A"); const B = await sitzung("B");
    const m1 = await schreiben(A, K, "Falsche Angabe, bitte nicht beachten");
    const m2 = await schreiben(A, K, "Das hier gilt");
    const K2 = faden();   // un 2e Mitarbeiter sur le MÊME fil est refusé dans ce monde (voir le RENDU) : son message part sur un autre fil
    const m3 = await schreiben(B, K2, "Von Probe Zwei");
    const vorher = await zeilen(K); const vorher2 = await zeilen(K2);
    const A2 = await sitzung("A");
    const r = await im(A2, async () => ({ an: A2.RG.ruecknahmeGlockeAn(), z: await A2.C.nachrichtZuruecknehmen(K, m1.msg.id, { michId: KONTEN.A.maKv, grund: "Tippfehler" }) }));
    const weg = await bis(async () => lebend(vonMsg(await zeilen(K), m1.msg.id)).length === 0);
    await schlaf(300);
    const nach = await zeilen(K); const nach2 = await zeilen(K2);
    expect(r.z.msg && r.z.msg.zurueckgezogen, "la bulle est retirée").toBe(true);
    // ① la cloche existe, chez des comptes de la Disposition, émise par MA-1
    const v1 = vonMsg(vorher, m1.msg.id);
    expect(v1.length, "la Disposition a été prévenue (au moins une ligne)").toBeGreaterThan(0);
    expect(v1.every((z) => z.absender_id === KONTEN.A.id && z.zurueckgezogen_am == null)).toBe(true);
    expect(v1.every((z) => [KONTEN.D.id, KONTEN.E.id].includes(z.empfaenger_id)), "chez la Disposition seulement").toBe(true);
    // ② retirées, par la porte du serveur, depuis la session du Mitarbeiter
    expect(weg, "toutes les lignes du message retiré portent zurueckgezogen_am").toBe(true);
    expect(vonMsg(nach, m1.msg.id).length, "aucune ligne effacée, seulement retirée").toBe(v1.length);
    // (b) contre-cas : rien d'autre ne bouge
    expect(lebend(vonMsg(nach, m2.msg.id)), "l'autre message de MA-1 reste").toEqual(vonMsg(vorher, m2.msg.id));
    expect(lebend(vonMsg(nach2, m3.msg.id)), "le message de MA-2 reste").toEqual(vonMsg(vorher2, m3.msg.id));
    expect(vonMsg(vorher, m2.msg.id).length).toBeGreaterThan(0);
    expect(vonMsg(vorher2, m3.msg.id).length).toBeGreaterThan(0);
    expect(r.an, "la clé est lue allumée (en dernier : la morsure doit mordre sur la TABLE)").toBe(true);
  }, 240000);

  it("(b) clé « an » : un retrait REFUSÉ (MA-2 sur le message de MA-1 ; motif absent) ne touche aucune cloche", async () => {
    await karte({ [SCHALTER]: "an" });
    const K = faden();
    const A = await sitzung("A");
    const m1 = await schreiben(A, K, "Bleibt stehen");
    const vorher = await zeilen(K);
    const B = await sitzung("B");
    const fremd = await im(B, () => B.C.nachrichtZuruecknehmen(K, m1.msg.id, { michId: KONTEN.B.maKv, grund: "Tippfehler" }).catch((e) => ({ fehler: String(e && e.message) })));
    const A2 = await sitzung("A");
    const ohneGrund = await im(A2, () => A2.C.nachrichtZuruecknehmen(K, m1.msg.id, { michId: KONTEN.A.maKv, grund: "" }).catch((e) => ({ fehler: String(e && e.message) })));
    await schlaf(800);
    const nach = await zeilen(K);
    expect(!(fremd && fremd.msg && fremd.msg.zurueckgezogen), "MA-2 ne retire pas le message de MA-1").toBe(true);
    expect(!(ohneGrund && ohneGrund.msg && ohneGrund.msg.zurueckgezogen), "sans motif, pas de retrait").toBe(true);
    expect(vorher.length).toBeGreaterThan(0);
    expect(nach, "toutes les lignes restent vivantes").toEqual(vorher);
  }, 240000);

  it("(a) clé « an » : le retrait N'ATTEND PAS la porte des cloches (porte muette → la bulle est retirée, la main est rendue)", async () => {
    await karte({ [SCHALTER]: "an" });
    const K = faden();
    const A = await sitzung("A");
    const m1 = await schreiben(A, K, "Im Tunnel");
    const A2 = await sitzung("A");
    const r = await im(A2, async () => {
      const nie = new Promise(() => {});
      const tuer = vi.spyOn(A2.R, "zurueckziehenAlle").mockReturnValue(nie);
      const lesen = vi.spyOn(A2.R, "meldungenVomTyp").mockReturnValue(nie);
      const aus = await Promise.race([
        A2.C.nachrichtZuruecknehmen(K, m1.msg.id, { michId: KONTEN.A.maKv, grund: "Tippfehler" }),
        new Promise((ok) => setTimeout(() => ok("HAENGT"), 5000)),
      ]);
      await schlaf(200);
      const gelesen = lesen.mock.calls.length; tuer.mockRestore(); lesen.mockRestore();
      return { aus, gelesen };
    });
    expect(r.aus).not.toBe("HAENGT");
    expect(r.aus.msg && r.aus.msg.zurueckgezogen).toBe(true);
    expect(r.gelesen, "la purge est partie, derrière").toBeGreaterThan(0);
  }, 240000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`(c) TÉMOIN — clé ÉTEINTE (${name}) : le retrait laisse les cloches VIVANTES, la porte n'est pas appelée — l'app d'hier`, async () => {
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const K = faden();
      const A = await sitzung("A");
      const m1 = await schreiben(A, K, "Gilt nicht");
      const vorher = await zeilen(K);
      const A2 = await sitzung("A");
      const r = await im(A2, async () => {
        const an = A2.RG.ruecknahmeGlockeAn();
        const tuer = vi.spyOn(A2.R, "zurueckziehenAlle");
        const z = await A2.C.nachrichtZuruecknehmen(K, m1.msg.id, { michId: KONTEN.A.maKv, grund: "Tippfehler" });
        await schlaf(500);
        const rufe = tuer.mock.calls.length; tuer.mockRestore();
        return { an, z, rufe };
      });
      expect(r.an).toBe(false);
      expect(r.z.msg && r.z.msg.zurueckgezogen, "la bulle est retirée comme hier").toBe(true);
      expect(r.rufe).toBe(0);
      expect(vonMsg(vorher, m1.msg.id).length).toBeGreaterThan(0);
      expect(await zeilen(K), "rien ne bouge dans la table").toEqual(vorher);
    }, 240000);
});
