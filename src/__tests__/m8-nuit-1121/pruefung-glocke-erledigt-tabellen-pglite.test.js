// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, pour le lot n°43, clé 2/3) — LE VERDICT REPRIS (« geprüft ») SOLDE LA CLOCHE
//  DU REFUS (« Dokument ungültig / unklar »), SUR LE CHEMIN TABLES (celui de la prod).
//
//  Le banc voisin (nuit-1121-personal/dok-pruefung-glocke-erledigt.test.js) joue le backend KV. La production tient
//  la cloche dans la table (read_from.notifications = "tables", "notifications:kv" = "aus") : une ligne chez le
//  compte du Mitarbeiter. Ce banc prouve que le retrait (`zurueckziehenAlle`, parti de la SESSION Verwaltung, par le
//  vrai repository) pose `zurueckgezogen_am` sur la ligne de CE Mitarbeiter pour CE document — et rien d'autre ;
//  et qu'avec la clé éteinte (absente, "", "aus", "ein", true, "AN") la porte n'est pas appelée.
//  PGlite, TOUTES les migrations, RLS par compte, client réel. BANC SEUL, aucune ligne d'app. DONNÉES INVENTÉES.
//  Modèle : m8-nuit-1121/dok-angefordert-erledigt-tabellen-pglite.test.js (lot n°29).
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
  V: { id: "00000000-0000-4000-8000-0000d0b00001", email: "verw2@m8n.test", role: "disposition", drole: "verwaltung" },
  A: { id: "00000000-0000-4000-8000-0000d0b00002", email: "pr1@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-pr-ma1", maUuid: "00000000-0000-4000-8000-0000d0b0f002", name: "Probe Eins" },
  B: { id: "00000000-0000-4000-8000-0000d0b00003", email: "pr2@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-pr-ma2", maUuid: "00000000-0000-4000-8000-0000d0b0f003", name: "Probe Zwei" },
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
    const AG = await import("../../modules/verwaltung/pruefungGlocke.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, V: W.verwaltungRepository, KEY: W.VERWALTUNG_KEY, AG };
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

const SCHALTER = "verwaltung:pruefung_glocke_erledigt_1121";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const MA1 = KONTEN.A.maKv, MA2 = KONTEN.B.maKv;
const gid = (dokId) => `dok-pruefung:${dokId}`;
/** Toutes les lignes de refus de la table, vivantes ou retirées. */
const zeilen = async () => (await alsDienst(`select empfaenger_id, quelle_id, titel, zurueckgezogen_am from public.notifications where quelle_id like 'dok-pruefung:%' order by quelle_id, empfaenger_id`)).rows;
const lebend = async () => (await zeilen()).filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort();
const zeile = (dokId, konto) => `${gid(dokId)}@${konto.id}`;
let tLfd = 0;
/** Une pièce neuve d'un type neuf pour `ma`, posée par la session Verwaltung `D`. */
async function stueck(D, ma) {
  const name = `Bank-Stück n43 ${++tLfd}`;
  let t = await D.V.dokumentTypSpeichern({ name, kategorie: "qualifikation", pflicht: false });
  if (!t || !t.id) t = ((await D.S.sGet(D.KEY, {})).dokumentTypen || []).find((x) => x.name === name);
  return D.V.dokumentSpeichern({ mitarbeiterId: ma, typId: t.id, ausgestelltAm: "2026-11-01", ablaufAm: "2027-11-01" });
}
const bis = async (fn, ms = 8000) => { const ende = Date.now() + ms; for (;;) { if (await fn()) return true; if (Date.now() > ende) return false; await schlaf(50); } };

describe("NUIT 21.11 · lot n°43 (clé 2/3), chemin TABLES — le verdict repris solde la cloche du refus", () => {
  it("clé « an » : (a) « ungültig » puis « geprüft » sur la pièce de MA-1 → zurueckgezogen_am sur SA ligne ; (b) autre MA, autre pièce, verdict non repris → vivantes", async () => {
    await alsDienst("delete from public.notifications where quelle_id like 'dok-pruefung:%'");
    await karte({ [SCHALTER]: "an" });
    const D = await sitzung("V");
    const r = await im(D, async () => {
      const aus = { an: D.AG.pruefungGlockeErledigtAn() };
      const a = await stueck(D, MA1), b = await stueck(D, MA1), c = await stueck(D, MA2);
      aus.ids = { a: a.id, b: b.id, c: c.id };
      await D.V.dokumentPruefen({ id: a.id, status: "ungueltig", akteur: "Bank", notiz: "Seite fehlt" });
      await D.V.dokumentPruefen({ id: b.id, status: "unklar", akteur: "Bank", notiz: "unleserlich" });
      await D.V.dokumentPruefen({ id: c.id, status: "ungueltig", akteur: "Bank", notiz: "Seite fehlt" });
      aus.gestellt = await zeilen();
      // (b) le refus de b change de motif sans être repris : rien ne tombe
      await D.V.dokumentPruefen({ id: b.id, status: "ungueltig", akteur: "Bank", notiz: "abgelaufen" }); await schlaf(400);
      aus.nachUmstufung = await lebend();
      // (a) le verdict repris sur a
      aus.verdikt = await D.V.dokumentPruefen({ id: a.id, status: "geprueft", akteur: "Bank" });
      aus.weg = await bis(async () => !(await lebend()).includes(zeile(a.id, KONTEN.A)));
      aus.nach = await zeilen();
      return aus;
    });
    const { a, b, c } = r.ids;
    const ALLE = [zeile(a, KONTEN.A), zeile(b, KONTEN.A), zeile(c, KONTEN.B)].sort();
    expect(r.an, "la clé est lue allumée").toBe(true);
    expect(r.gestellt.filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort()).toEqual(ALLE);
    expect(r.nachUmstufung, "un refus qui change de motif n'est pas repris").toEqual(ALLE);
    expect(r.verdikt && r.verdikt.status).toBe("geprueft");
    expect(r.weg, "la ligne de MA-1 pour CE document est retirée (RLS depuis la session Verwaltung)").toBe(true);
    const nach = Object.fromEntries(r.nach.map((z) => [`${z.quelle_id}@${z.empfaenger_id}`, z.zurueckgezogen_am]));
    expect(nach[zeile(a, KONTEN.A)], "zurueckgezogen_am posé").toBeTruthy();
    expect(nach[zeile(b, KONTEN.A)], "autre pièce de MA-1 : vivante").toBeNull();
    expect(nach[zeile(c, KONTEN.B)], "MA-2 : rien ne bouge").toBeNull();
    expect(r.nach).toHaveLength(3);
  }, 240000);

  it("clé « an » : le verdict N'ATTEND PAS la porte des cloches (porte muette → la main est rendue, le verdict est écrit)", async () => {
    await karte({ [SCHALTER]: "an" });
    const D = await sitzung("V");
    const r = await im(D, async () => {
      const a = await stueck(D, MA1);
      await D.V.dokumentPruefen({ id: a.id, status: "ungueltig", akteur: "Bank", notiz: "Seite fehlt" });
      const tuer = vi.spyOn(D.R, "zurueckziehenAlle").mockReturnValue(new Promise(() => {}));
      const aus = await Promise.race([
        D.V.dokumentPruefen({ id: a.id, status: "geprueft", akteur: "Bank" }),
        new Promise((ok) => setTimeout(() => ok("HAENGT"), 5000)),
      ]);
      const gerufen = tuer.mock.calls.map((x) => x[0]); tuer.mockRestore();
      return { aus, gerufen, id: a.id };
    });
    expect(r.aus).not.toBe("HAENGT");
    expect(r.aus && r.aus.status).toBe("geprueft");
    expect(r.gerufen).toEqual([[gid(r.id)]]);
  }, 240000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : « geprüft » après le refus laisse la ligne VIVANTE, la porte n'est pas appelée — l'app d'hier`, async () => {
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const D = await sitzung("V");
      const r = await im(D, async () => {
        const an = D.AG.pruefungGlockeErledigtAn();
        const a = await stueck(D, MA1);
        await D.V.dokumentPruefen({ id: a.id, status: "ungueltig", akteur: "Bank", notiz: "Seite fehlt" });
        const tuer = vi.spyOn(D.R, "zurueckziehenAlle");
        const v = await D.V.dokumentPruefen({ id: a.id, status: "geprueft", akteur: "Bank" });
        await schlaf(500);
        const rufe = tuer.mock.calls.length; tuer.mockRestore();
        return { an, id: a.id, status: v && v.status, rufe, lebend: await lebend() };
      });
      expect(r.an).toBe(false);
      expect(r.status).toBe("geprueft");
      expect(r.rufe).toBe(0);
      expect(r.lebend).toContain(zeile(r.id, KONTEN.A));
    }, 240000);
});
