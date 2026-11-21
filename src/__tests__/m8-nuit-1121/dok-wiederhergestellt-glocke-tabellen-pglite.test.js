// ============================================================
//  NUIT 21.11.2026 (M8.material, pour le lot n°49, clé 3/3) — LA PIÈCE RESTAURÉE RETIRE « DOKUMENT AUS DEINER
//  PERSONALAKTE ENTFERNT », SUR LE CHEMIN TABLES (celui de la prod).
//
//  Le banc du lot (nuit-1121-personal/dok-wiederhergestellt-glocke.test.js) joue le backend KV. La production tient
//  la cloche dans la table (read_from.notifications = "tables", "notifications:kv" = "aus") : une ligne chez le
//  compte du Mitarbeiter, posée par `dokumentLoeschen` (`dokument-geloescht:<dokId>`). Ce banc prouve que le retrait
//  (`zurueckziehenAlle`, parti du compte de CELUI QUI RESTAURE, la Verwaltung) passe la RLS et pose
//  `zurueckgezogen_am` sur la ligne de CE Mitarbeiter pour CETTE pièce — et rien d'autre : ni la pièce retirée d'un
//  autre homme, ni une autre pièce retirée du même ; et qu'avec la clé éteinte (absente, "", "aus", "ein", true,
//  "AN") la porte n'est pas appelée et la ligne reste vivante.
//  Modèle exact : m8/nuit-dok-angefordert-tabellen-pglite-1121 @fffd933392 (harnais repris tel quel).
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
  V: { id: "00000000-0000-4000-8000-0000d0a00001", email: "verw@m8n.test", role: "disposition", drole: "verwaltung" },
  A: { id: "00000000-0000-4000-8000-0000d0a00002", email: "ma1@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-dok-ma1", maUuid: "00000000-0000-4000-8000-0000d0a0f002", name: "Probe Eins" },
  B: { id: "00000000-0000-4000-8000-0000d0a00003", email: "ma2@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-dok-ma2", maUuid: "00000000-0000-4000-8000-0000d0a0f003", name: "Probe Zwei" },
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
    const W = await import("../../modules/verwaltung/repository.js");
    const WG = await import("../../modules/verwaltung/wiederhergestelltGlocke.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, V: W.verwaltungRepository, KEY: W.VERWALTUNG_KEY, WG };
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
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.V.id; }, set: () => {} });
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

const SCHALTER = "verwaltung:wiederhergestellt_glocke_1121";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const MA1 = KONTEN.A.maKv, MA2 = KONTEN.B.maKv;
const gid = (dokId) => `dokument-geloescht:${dokId}`;
/** Toutes les lignes « entfernt » de la table, vivantes ou retirées. */
const zeilen = async () => (await alsDienst(`select empfaenger_id, quelle_id, titel, zurueckgezogen_am from public.notifications where quelle_id like 'dokument-geloescht:%' order by quelle_id, empfaenger_id`)).rows;
const lebend = async () => (await zeilen()).filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort();
const zeile = (dokId, konto) => `${gid(dokId)}@${konto.id}`;
const DATEN = { ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" };
const RUECK = { grund: "Irrtümlich entfernt", akteur: "Bank", drole: "verwaltung" };
let tLfd = 0;
/** Un type de pièce neuf, posé par le compte Verwaltung de la session `D`. */
async function typLegen(D) {
  const name = `Bank-Nachweis n49 ${++tLfd}`;
  const t = await D.V.dokumentTypSpeichern({ name, kategorie: "qualifikation", pflicht: true });
  if (t && t.id) return t.id;
  const S = await D.S.sGet(D.KEY, {});
  return (S.dokumentTypen || []).find((x) => x.name === name).id;
}
/** Une pièce de `ma`, posée puis RETIRÉE (avec motif) par le compte Verwaltung : la cloche « entfernt » part chez lui. */
async function entfernt(D, ma, t) {
  const d = await D.V.dokumentSpeichern({ mitarbeiterId: ma, typId: t, ...DATEN });
  await D.V.dokumentLoeschen(d.id, { akteur: "Bank", grund: "Falsche Person" });
  return d.id;
}
const bis = async (fn, ms = 8000) => { const ende = Date.now() + ms; for (;;) { if (await fn()) return true; if (Date.now() > ende) return false; await schlaf(50); } };

describe("NUIT 21.11 · lot n°49, chemin TABLES — la pièce restaurée retire « aus deiner Personalakte entfernt »", () => {
  it("clé « an » : (a) la pièce restaurée → zurueckgezogen_am sur la ligne de MA-1 pour CETTE pièce, depuis la session de celui qui restaure ; (b) autre MA, autre pièce → rien", async () => {
    await alsDienst("delete from public.notifications where quelle_id like 'dokument-geloescht:%'");
    await karte({ [SCHALTER]: "an" });
    const D = await sitzung("V");
    const r = await im(D, async () => {
      const aus = { an: D.WG.wiederhergestelltGlockeAn() };
      const t = await typLegen(D);
      const d1 = await entfernt(D, MA1, t);     // la pièce qu'on restaure
      const d2 = await entfernt(D, MA2, t);     // (b) autre MA
      const d3 = await entfernt(D, MA1, t);     // (b) autre pièce, même MA
      aus.d = { d1, d2, d3 };
      aus.gestellt = await zeilen();
      const neu = await D.V.dokumentWiederherstellen({ id: d1, ...RUECK });
      aus.wieder = !!(neu && neu.id === d1 && !neu.deletedAt);
      aus.weg = await bis(async () => !(await lebend()).includes(zeile(d1, KONTEN.A)));
      await schlaf(400);
      aus.nach = await zeilen();
      return aus;
    });
    const { d1, d2, d3 } = r.d;
    const ALLE = [zeile(d1, KONTEN.A), zeile(d2, KONTEN.B), zeile(d3, KONTEN.A)].sort();
    expect(r.an, "la clé est lue allumée").toBe(true);
    // les trois retraits ont sonné, chacun chez le compte de SON Mitarbeiter
    expect(r.gestellt.filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort()).toEqual(ALLE);
    expect(r.gestellt.every((z) => z.titel === "Dokument aus deiner Personalakte entfernt")).toBe(true);
    // (a)
    expect(r.wieder, "la pièce est restaurée").toBe(true);
    expect(r.weg, "la ligne de MA-1 / pièce 1 est retirée (RLS depuis le compte Verwaltung)").toBe(true);
    const nach = Object.fromEntries(r.nach.map((z) => [`${z.quelle_id}@${z.empfaenger_id}`, z.zurueckgezogen_am]));
    expect(nach[zeile(d1, KONTEN.A)], "zurueckgezogen_am posé").toBeTruthy();
    // (b)
    expect(nach[zeile(d2, KONTEN.B)], "autre MA : rien ne bouge").toBeNull();
    expect(nach[zeile(d3, KONTEN.A)], "autre pièce du même MA : rien ne bouge").toBeNull();
    expect(r.nach).toHaveLength(3);
  }, 240000);

  it("clé « an » : le geste N'ATTEND PAS la porte des cloches (porte muette → la pièce est restaurée, la main est rendue, le seul id attendu)", async () => {
    await karte({ [SCHALTER]: "an" });
    const D = await sitzung("V");
    const r = await im(D, async () => {
      const t = await typLegen(D);
      const d = await entfernt(D, MA1, t);
      const tuer = vi.spyOn(D.R, "zurueckziehenAlle").mockReturnValue(new Promise(() => {}));
      const aus = await Promise.race([
        D.V.dokumentWiederherstellen({ id: d, ...RUECK }),
        new Promise((ok) => setTimeout(() => ok("HAENGT"), 5000)),
      ]);
      const gerufen = tuer.mock.calls.map((c) => c[0]);
      tuer.mockRestore();
      return { aus, gerufen, d };
    });
    expect(r.aus).not.toBe("HAENGT");
    expect(r.aus && r.aus.id).toBe(r.d);
    expect(r.gerufen).toEqual([[gid(r.d)]]);
  }, 240000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : la pièce restaurée laisse la ligne « entfernt » VIVANTE, la porte n'est pas appelée — l'app d'hier`, async () => {
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const D = await sitzung("V");
      const r = await im(D, async () => {
        const an = D.WG.wiederhergestelltGlockeAn();
        const t = await typLegen(D);
        const d = await entfernt(D, MA1, t);
        const tuer = vi.spyOn(D.R, "zurueckziehenAlle");
        const neu = await D.V.dokumentWiederherstellen({ id: d, ...RUECK });
        await schlaf(500);
        const rufe = tuer.mock.calls.length; tuer.mockRestore();
        return { an, d, wieder: !!(neu && !neu.deletedAt), rufe, lebend: await lebend() };
      });
      expect(r.an).toBe(false);
      expect(r.wieder).toBe(true);
      expect(r.rufe).toBe(0);
      expect(r.lebend).toContain(zeile(r.d, KONTEN.A));
    }, 240000);
});
