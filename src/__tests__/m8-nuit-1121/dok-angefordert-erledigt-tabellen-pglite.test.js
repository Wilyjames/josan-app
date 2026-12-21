// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, pour le lot n°29) — « DOKUMENT ANGEFORDERT » SE SOLDE QUAND LA PIÈCE EST LÀ,
//  SUR LE CHEMIN TABLES (celui de la prod).
//
//  Le banc voisin (nuit-1121-personal/dokument-angefordert-erledigt.test.js) joue le backend KV. La production tient
//  la cloche dans la table (read_from.notifications = "tables", "notifications:kv" = "aus") : une ligne chez le
//  compte du Mitarbeiter. Ce banc prouve que le retrait (`zurueckziehenAlle`, parti du compte de la VERWALTUNG)
//  passe la RLS et pose `zurueckgezogen_am` sur la ligne de CE Mitarbeiter pour CE type — et rien d'autre :
//  ni un autre type, ni un autre homme, ni une note seule, ni un Prüfhaken seul ; et qu'avec la clé éteinte
//  (absente, "", "aus", "ein", true, "AN") la ligne reste vivante.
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
    const AG = await import("../../modules/verwaltung/anforderungGlocke.js");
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

const SCHALTER = "verwaltung:anforderung_erledigt_1121";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const MA1 = KONTEN.A.maKv, MA2 = KONTEN.B.maKv;
const gid = (ma, typ) => `dokument-angefordert:${ma}:${typ}`;
/** Toutes les lignes de réclamation de la table, vivantes ou retirées. */
const zeilen = async () => (await alsDienst(`select empfaenger_id, quelle_id, titel, zurueckgezogen_am from public.notifications where quelle_id like 'dokument-angefordert:%' order by quelle_id, empfaenger_id`)).rows;
const lebend = async () => (await zeilen()).filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort();
const zeile = (ma, typ, konto) => `${gid(ma, typ)}@${konto.id}`;
const DATEN = { ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" };
let tLfd = 0;
/** Un type de pièce neuf, posé par le compte Verwaltung de la session `D`. */
async function typLegen(D) {
  const name = `Bank-Nachweis n29 ${++tLfd}`;
  const t = await D.V.dokumentTypSpeichern({ name, kategorie: "qualifikation", pflicht: true });
  if (t && t.id) return t.id;
  const S = await D.S.sGet(D.KEY, {});
  return (S.dokumentTypen || []).find((x) => x.name === name).id;
}
const bis = async (fn, ms = 8000) => { const ende = Date.now() + ms; for (;;) { if (await fn()) return true; if (Date.now() > ende) return false; await schlaf(50); } };

describe("NUIT 21.11 · lot n°29, chemin TABLES — « Dokument angefordert » se solde quand la pièce est là", () => {
  it("clé « an » : ① la cloche existe chez MA-1 ; ③ autre type, note seule, Prüfhaken seul → rien ; ② la pièce NEUVE du type → zurueckgezogen_am sur la ligne de MA-1, celle de MA-2 et l'autre type restent", async () => {
    await alsDienst("delete from public.notifications where quelle_id like 'dokument-angefordert:%'");
    await karte({ [SCHALTER]: "an" });
    const D = await sitzung("V");
    const r = await im(D, async () => {
      const aus = { an: D.AG.anforderungErledigtAn() };
      const tA = await typLegen(D), tB = await typLegen(D), tC = await typLegen(D);
      // une pièce ANCIENNE de MA-1 du type A, posée AVANT la réclamation : elle portera la note et le Prüfhaken
      const alt = await D.V.dokumentSpeichern({ mitarbeiterId: MA1, typId: tA, ausgestelltAm: "2025-01-10", ablaufAm: "2026-01-10" });
      await D.V.dokumentAnfordern({ mitarbeiterId: MA1, typId: tA, dokumentId: alt.id, akteur: "Bank" });
      await D.V.dokumentAnfordern({ mitarbeiterId: MA1, typId: tB, akteur: "Bank" });
      await D.V.dokumentAnfordern({ mitarbeiterId: MA2, typId: tA, akteur: "Bank" });
      aus.t = { tA, tB, tC };
      aus.gestellt = await zeilen();
      // ③ contre-épreuves, la clé ALLUMÉE
      await D.V.dokumentSpeichern({ mitarbeiterId: MA1, typId: tC, ...DATEN }); await schlaf(400);
      aus.nachAnderemTyp = await lebend();
      await D.V.dokumentSpeichern({ ...alt, notiz: "angerufen" }); await schlaf(400);
      aus.nachNotiz = await lebend();
      await D.V.dokumentPruefen({ id: alt.id, status: "geprueft", akteur: "Bank" }); await schlaf(400);
      aus.nachHaken = await lebend();
      // ② la pièce neuve du type réclamé, pour MA-1
      const neu = await D.V.dokumentSpeichern({ mitarbeiterId: MA1, typId: tA, ...DATEN });
      aus.neuId = neu && neu.id;
      aus.weg = await bis(async () => !(await lebend()).includes(zeile(MA1, tA, KONTEN.A)));
      aus.nachStueck = await zeilen();
      return aus;
    });
    const { tA, tB } = r.t;
    const ALLE = [zeile(MA1, tA, KONTEN.A), zeile(MA1, tB, KONTEN.A), zeile(MA2, tA, KONTEN.B)].sort();
    expect(r.an, "la clé est lue allumée").toBe(true);
    // ① trois réclamations, chacune chez le compte de SON Mitarbeiter
    expect(r.gestellt.filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort()).toEqual(ALLE);
    expect(r.gestellt.every((z) => z.titel === "Dokument angefordert")).toBe(true);
    // ③
    expect(r.nachAnderemTyp, "pièce d'un AUTRE type").toEqual(ALLE);
    expect(r.nachNotiz, "une NOTE seule").toEqual(ALLE);
    expect(r.nachHaken, "un PRÜFHAKEN seul").toEqual(ALLE);
    // ②
    expect(r.neuId).toBeTruthy();
    expect(r.weg, "la ligne de MA-1 / type A est retirée (RLS depuis le compte Verwaltung)").toBe(true);
    const nach = Object.fromEntries(r.nachStueck.map((z) => [`${z.quelle_id}@${z.empfaenger_id}`, z.zurueckgezogen_am]));
    expect(nach[zeile(MA1, tA, KONTEN.A)], "zurueckgezogen_am posé").toBeTruthy();
    expect(nach[zeile(MA1, tB, KONTEN.A)], "l'autre type de MA-1 reste").toBeNull();
    expect(nach[zeile(MA2, tA, KONTEN.B)], "MA-2 : rien ne bouge").toBeNull();
    expect(r.nachStueck).toHaveLength(3);
  }, 240000);

  it("clé « an » : le geste N'ATTEND PAS la porte des cloches (porte muette → la pièce est écrite, la main est rendue)", async () => {
    await karte({ [SCHALTER]: "an" });
    const D = await sitzung("V");
    const r = await im(D, async () => {
      const t = await typLegen(D);
      await D.V.dokumentAnfordern({ mitarbeiterId: MA1, typId: t, akteur: "Bank" });
      const tuer = vi.spyOn(D.R, "zurueckziehenAlle").mockReturnValue(new Promise(() => {}));
      const aus = await Promise.race([
        D.V.dokumentSpeichern({ mitarbeiterId: MA1, typId: t, ...DATEN }),
        new Promise((ok) => setTimeout(() => ok("HAENGT"), 5000)),
      ]);
      const gerufen = tuer.mock.calls.map((c) => c[0]);
      tuer.mockRestore();
      return { aus, gerufen, t };
    });
    expect(r.aus).not.toBe("HAENGT");
    expect(r.aus && r.aus.id).toBeTruthy();
    expect(r.gerufen).toEqual([[gid(MA1, r.t)]]);
  }, 240000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : la pièce neuve du type réclamé laisse la ligne VIVANTE, la porte n'est pas appelée — l'app d'hier`, async () => {
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const D = await sitzung("V");
      const r = await im(D, async () => {
        const an = D.AG.anforderungErledigtAn();
        const t = await typLegen(D);
        await D.V.dokumentAnfordern({ mitarbeiterId: MA1, typId: t, akteur: "Bank" });
        const tuer = vi.spyOn(D.R, "zurueckziehenAlle");
        const neu = await D.V.dokumentSpeichern({ mitarbeiterId: MA1, typId: t, ...DATEN });
        await schlaf(500);
        const rufe = tuer.mock.calls.length; tuer.mockRestore();
        return { an, t, neuId: neu && neu.id, rufe, lebend: await lebend() };
      });
      expect(r.an).toBe(false);
      expect(r.neuId).toBeTruthy();
      expect(r.rufe).toBe(0);
      expect(r.lebend).toContain(zeile(MA1, r.t, KONTEN.A));
    }, 240000);
});
