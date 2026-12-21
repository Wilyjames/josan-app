// ============================================================
//  NUIT 21.11.2026 (M8.css-mobile, pour le lot n°35, clé ln:glocken_nach_entscheidung_1121) — LES CLOCHES D'UN
//  LEISTUNGSNACHWEIS S'ÉTEIGNENT QUAND IL EST JUGÉ, SUR LE CHEMIN TABLES (celui de la prod).
//  Forme du banc modèle fffd933392 (n°29).
//
//  Le banc voisin (nuit-1121/lnw-glocken-nach-entscheidung.test.js) joue le backend KV des cloches. La production
//  tient les cloches dans la table (read_from.notifications = "tables", "notifications:kv" = "aus") : une ligne par
//  compte destinataire. Ce banc prouve :
//   (a) le dépôt (lnRepository.einreichen, papier Sakra posé par le bureau) puis la DÉCISION et le retrait
//       (lnManagementRepository.akzeptieren / ablehnen / alsErhalten → zurueckziehenAlle) partent de la VRAIE
//       session du compte LN-Management (drole lnb) ; le retrait passe la RLS (glocke_zurueckziehen) et pose
//       `zurueckgezogen_am` sur les lignes des AUTRES comptes : Mitarbeiter, Teamleiter, Einsatzleitung, Projektmanager ;
//   (b) contre-cas : la décision d'un Nachweis ne touche pas les cloches d'un autre ; un refus ne retire QUE le
//       dépôt jugé (le refus sonne, lui) ; le geste n'attend pas la porte des cloches ;
//   (c) témoins éteints (absente, "", "aus", "ein", true, "AN") : la porte n'est pas appelée, les lignes restent ;
//   (d) la morsure : la carte « aus » dans le cas « an » rend ce banc ROUGE (BANC_MORSURE=1, jouée à part, RENDU).
//  PGlite, TOUTES les migrations, RLS par compte, client réel. BANC SEUL, aucune ligne d'app. DONNÉES INVENTÉES.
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
  L: { id: "00000000-0000-4000-8000-0000d0a00021", email: "lnb-35@m8n.test", role: "disposition", drole: "lnb" },
  M: { id: "00000000-0000-4000-8000-0000d0a00022", email: "ma1-35@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-ln-ma1", maUuid: "00000000-0000-4000-8000-0000d0a0f022", name: "Probe Eins" },
  T: { id: "00000000-0000-4000-8000-0000d0a00023", email: "tl-35@m8n.test", role: "disposition", drole: "teamleiter" },
  E: { id: "00000000-0000-4000-8000-0000d0a00024", email: "el-35@m8n.test", role: "disposition", drole: "einsatzleiter" },
  P: { id: "00000000-0000-4000-8000-0000d0a00025", email: "pm-35@m8n.test", role: "disposition", drole: "projektmanager" },
};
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
    const LN = await import("../../modules/ln/repository.js");
    const MG = await import("../../modules/ln/managementRepository.js");
    const GN = await import("../../modules/ln/glockenNachEntscheidung.js");
    const SK = await import("../../lib/schalterKarte.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, LN: LN.lnRepository, MG: MG.lnManagementRepository, GN, an: () => SK.schalterAn(GN.LN_GLOCKEN_NACH_ENTSCHEIDUNG_SCHALTER) === true };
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
  // la carte de la prod pour la cloche (cartes 1121T0003Z) : la table fait foi, sans copie au magasin
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus" })]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.L.id; }, set: () => {} });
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

// le décor s'écrit en SERVICE (sans session)
const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });

const SCHALTER = "ln:glocken_nach_entscheidung_1121";
// (d) la morsure se joue avec BANC_MORSURE=1 : le cas « an » reçoit la carte « aus » et doit rougir.
const AN = process.env.BANC_MORSURE === "1" ? "aus" : "an";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const MA1 = KONTEN.M.maKv;
let n = 0;
const neueKey = () => `09.11-15.11.26|${3 + (n % 3)}|${n++}`;
/** Toutes les lignes LN de la table pour `key`, vivantes ou retirées : « quelle_id@compte ». */
const zeilen = async (key) => (await alsDienst(`select empfaenger_id, quelle_id, zurueckgezogen_am from public.notifications where quelle_id like '%' || $1 order by quelle_id, empfaenger_id`, [key])).rows;
const lebend = async (key) => (await zeilen(key)).filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort();
const z = (id, k) => `${id}@${KONTEN[k].id}`;
const bis = async (fn, ms = 8000) => { const ende = Date.now() + ms; for (;;) { if (await fn()) return true; if (Date.now() > ende) return false; await schlaf(50); } };
/** Dépôt du papier Sakra par le bureau (session du compte LN-Management), comme le banc KV voisin (quelle « sakra »).
 *  Le dépôt depuis la session du Mitarbeiter exige qu'il soit planifié sur la cellule de la semaine (projection
 *  app_state_ma_ln_sicht, r35) : ce n'est pas l'objet de la clé, qui ne touche que la DÉCISION. */
async function einreichen(key, fid) {
  const D = await sitzung("L");
  return im(D, () => D.LN.einreichen({ key, fileId: fid, fname: "ln.pdf", wer: "Probe Eins", quelle: "sakra", baustelle: "M8N-BAU", datumLabel: "Di 10.11." }));
}
const rec = async (D, key) => (await D.LN.list())[key];
const ablehnen = async (D, key) => D.MG.ablehnen({ key, rec: await rec(D, key), grundId: "unleserlich", note: "", akteur: "LNB", baustelle: "M8N-BAU", wer: "Probe Eins", maId: MA1, sprache: "de" });
const akzeptieren = async (D, key) => D.MG.akzeptieren({ key, rec: await rec(D, key), akteur: "LNB", baustelle: "M8N-BAU", wer: "Probe Eins" });

describe("NUIT 21.11 · lot n°35, chemin TABLES — la cloche LN suit la décision", () => {
  it("(a) clé « an » : refusé deux fois, corrigé, ACCEPTÉ par le LN-Management → zurueckgezogen_am chez LNB, Mitarbeiter, Teamleiter, Einsatzleitung, Projektmanager", async () => {
    await karte({ [SCHALTER]: AN });
    const key = neueKey();
    const EING = z(`ln-eingereicht:${key}`, "L"), ABG = z(`ln-abgelehnt:${key}`, "M"), ESK = z(`ln-eskalation:${key}`, "T"),
      EL = z(`ln-abgelehnt-esk:einsatzleiter:${key}`, "E"), PM = z(`ln-abgelehnt-esk:projektmanager:${key}`, "P");
    const aus = {};
    await einreichen(key, "m8n-a1");
    aus.nachDepot = await lebend(key);
    let D = await sitzung("L");
    aus.an = await im(D, async () => { await ablehnen(D, key); return D.an(); });
    aus.nachAbl1 = await lebend(key);
    await einreichen(key, "m8n-a2");
    D = await sitzung("L"); await im(D, () => ablehnen(D, key));
    aus.nachAbl2 = await lebend(key);
    await einreichen(key, "m8n-a3");
    aus.nachKorrektur = await lebend(key);
    D = await sitzung("L");
    aus.st = await im(D, async () => { await akzeptieren(D, key); return (await rec(D, key)).st; });
    aus.weg = await bis(async () => (await lebend(key)).length === 0);
    aus.ende = await zeilen(key);
    // ① le dépôt sonne chez le LN-Management
    expect(aus.nachDepot).toEqual([EING]);
    // le refus : « eingereicht » tombe, « abgelehnt » sonne chez le Mitarbeiter, l'avis chez Einsatzleitung et Projektmanager
    expect(aus.nachAbl1, "1er refus").toEqual([ABG, EL, PM].sort());
    // le 2e refus escalade chez le Teamleiter
    expect(aus.nachAbl2, "2e refus").toEqual(expect.arrayContaining([ESK, ABG, EL, PM]));
    expect(aus.nachAbl2).not.toContain(EING);
    // la correction rallume la cloche du LN-Management
    expect(aus.nachKorrektur).toContain(EING);
    // ② acceptation : tout tombe, chez CHAQUE compte (RLS depuis le compte LN-Management)
    expect(aus.st).toBe("geprueft");
    expect(aus.weg, "plus aucune ligne vivante pour ce Nachweis").toBe(true);
    const ende = Object.fromEntries(aus.ende.map((x) => [`${x.quelle_id}@${x.empfaenger_id}`, x.zurueckgezogen_am]));
    for (const id of [EING, ABG, ESK, EL, PM]) expect(ende[id], `zurueckgezogen_am posé : ${id.split("@")[0]}`).toBeTruthy();
    expect(aus.an, "la clé est lue allumée").toBe(true);
  }, 300000);

  it("(a)+(b) clé « an » : « als erhalten » vaut jugé ; la décision d'un Nachweis ne touche pas un autre ; un refus ne retire que le dépôt jugé", async () => {
    await karte({ [SCHALTER]: AN });
    const a = neueKey(), b = neueKey(), c = neueKey();
    await einreichen(a, "m8n-b1"); await einreichen(b, "m8n-b2"); await einreichen(c, "m8n-b3");
    const D = await sitzung("L");
    const st = await im(D, async () => {
      await D.MG.alsErhalten({ key: a, rec: await rec(D, a), akteur: "LNB", baustelle: "M8N-BAU", wer: "Probe Eins" });
      await ablehnen(D, c);
      return (await rec(D, a)).st;
    });
    const wegA = await bis(async () => (await lebend(a)).length === 0);
    await schlaf(400);
    expect(st).toBe("whatsapp");
    expect(wegA, "« als erhalten » : « eingereicht » tombe").toBe(true);
    expect(await lebend(b), "l'autre Nachweis : sa cloche reste").toEqual([z(`ln-eingereicht:${b}`, "L")]);
    const lc = await lebend(c);
    expect(lc, "refus : le dépôt jugé tombe").not.toContain(z(`ln-eingereicht:${c}`, "L"));
    expect(lc, "refus : il sonne chez le Mitarbeiter").toContain(z(`ln-abgelehnt:${c}`, "M"));
  }, 300000);

  it("(b) clé « an » : la décision N'ATTEND PAS la porte des cloches (porte muette → le Nachweis est jugé, la main est rendue)", async () => {
    await karte({ [SCHALTER]: AN });
    const key = neueKey();
    await einreichen(key, "m8n-c1");
    const D = await sitzung("L");
    const r = await im(D, async () => {
      const tuer = vi.spyOn(D.R, "zurueckziehenAlle").mockReturnValue(new Promise(() => {}));
      const aus = await Promise.race([akzeptieren(D, key).then(() => "ok"), new Promise((ok) => setTimeout(() => ok("HAENGT"), 5000))]);
      await schlaf(200);
      const gerufen = tuer.mock.calls.map((x) => x[0]); tuer.mockRestore();
      return { aus, gerufen, st: (await rec(D, key)).st };
    });
    expect(r.aus).not.toBe("HAENGT");
    expect(r.st).toBe("geprueft");
    expect(r.gerufen).toContainEqual(expect.arrayContaining([`ln-eingereicht:${key}`, `ln-eskalation:${key}`]));
  }, 300000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`(c) TÉMOIN — clé ÉTEINTE (${name}) : acceptation, refus, « als erhalten » laissent « eingereicht » VIVANTE, la porte n'est pas appelée — l'app d'hier`, async () => {
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const a = neueKey(), b = neueKey(), c = neueKey();
      await einreichen(a, "m8n-d1"); await einreichen(b, "m8n-d2"); await einreichen(c, "m8n-d3");
      const D = await sitzung("L");
      const r = await im(D, async () => {
        const tuer = vi.spyOn(D.R, "zurueckziehenAlle");
        await akzeptieren(D, a); await ablehnen(D, b);
        await D.MG.alsErhalten({ key: c, rec: await rec(D, c), akteur: "LNB", baustelle: "M8N-BAU", wer: "Probe Eins" });
        await schlaf(500);
        const rufe = tuer.mock.calls.length; tuer.mockRestore();
        return { an: D.an(), rufe };
      });
      expect(r.an).toBe(false);
      expect(r.rufe).toBe(0);
      for (const k of [a, b, c]) expect(await lebend(k), `« eingereicht » reste (${k})`).toContain(z(`ln-eingereicht:${k}`, "L"));
    }, 300000);
});
