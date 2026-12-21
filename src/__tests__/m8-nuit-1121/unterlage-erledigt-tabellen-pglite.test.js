// ============================================================
//  NUIT 21.11.2026 (M8.css-mobile, pour le lot n°50, clé datencenter:unterlage_glocke_erledigt_1121) —
//  « DOKUMENT LÄUFT AB — BITTE NEUES DOKUMENT HOCHLADEN » SE SOLDE QUAND LA PIÈCE EST LÀ, SUR LE CHEMIN TABLES
//  (celui de la prod). Forme du banc modèle fffd933392 (n°29).
//
//  Le banc voisin (nuit-1121/lnw-unterlage-angefordert-erledigt.test.js) joue le magasin MEM. La production tient
//  la cloche dans la table (read_from.notifications = "tables", "notifications:kv" = "aus") : une ligne chez le
//  compte du Mitarbeiter. Ce banc prouve :
//   (a) la réclamation (`datencenterRepository.unterlageAnfordern`, « 📨 Dokument anfordern ») et le retrait
//       (`dokumentSpeichern` → `zurueckziehenAlle`) partent de la VRAIE session du compte VERWALTUNG, par les
//       vrais repositories ; le retrait passe la RLS et pose `zurueckgezogen_am` sur la ligne de CE Mitarbeiter ;
//       ① renouvellement de l'entrée réclamée, ② pièce NEUVE du même homme et du même type ;
//   (b) contre-cas : une note seule, un autre type, un autre homme, et la SEULE clé voisine de la Verwaltung → rien ;
//       le geste n'attend pas la porte des cloches ;
//   (c) témoins éteints (absente, "", "aus", "ein", true, "AN") : la porte n'est pas appelée, la ligne reste ;
//   (d) la morsure : la carte « aus » dans le cas « an » rend ce banc ROUGE (jouée à part, RENDU).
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
  V: { id: "00000000-0000-4000-8000-0000d0a00011", email: "verw-unt@m8n.test", role: "disposition", drole: "verwaltung" },
  A: { id: "00000000-0000-4000-8000-0000d0a00012", email: "ma1-unt@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-unt-ma1", maUuid: "00000000-0000-4000-8000-0000d0a0f012", name: "Probe Eins" },
  B: { id: "00000000-0000-4000-8000-0000d0a00013", email: "ma2-unt@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-unt-ma2", maUuid: "00000000-0000-4000-8000-0000d0a0f013", name: "Probe Zwei" },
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
    const DC = await import("../../modules/datencenter/repository.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, V: W.verwaltungRepository, KEY: W.VERWALTUNG_KEY, AG, DC: DC.datencenterRepository };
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

const SCHALTER = "datencenter:unterlage_glocke_erledigt_1121";
const VERW_SCHALTER = "verwaltung:anforderung_erledigt_1121";
// (d) la morsure se joue avec BANC_MORSURE=1 : le cas « an » reçoit la carte « aus » et doit rougir.
const AN = process.env.BANC_MORSURE === "1" ? "aus" : "an";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const MA1 = KONTEN.A.maKv, MA2 = KONTEN.B.maKv;
const gid = (eintrag) => `unterlage-angefordert:md:${eintrag}`;
/** Toutes les lignes « Dokument läuft ab » de la table, vivantes ou retirées. */
const zeilen = async () => (await alsDienst(`select empfaenger_id, quelle_id, titel, zurueckgezogen_am from public.notifications where quelle_id like 'unterlage-angefordert:%' order by quelle_id, empfaenger_id`)).rows;
const lebend = async () => (await zeilen()).filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort();
const zeile = (eintrag, konto) => `${gid(eintrag)}@${konto.id}`;
const NEU = { ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" };
const ALT = { ausgestelltAm: "2025-01-10", ablaufAm: "2026-12-01" };
let tLfd = 0;
/** Un type de pièce neuf, posé par le compte Verwaltung de la session `D`. */
async function typLegen(D) {
  const name = `Bank-Schein n50 ${++tLfd}`;
  const t = await D.V.dokumentTypSpeichern({ name, kategorie: "qualifikation", pflicht: true });
  if (t && t.id) return t.id;
  const S = await D.S.sGet(D.KEY, {});
  return (S.dokumentTypen || []).find((x) => x.name === name).id;
}
/** Une entrée ANCIENNE de maDokumente, puis « 📨 Dokument anfordern » du Datencenter sur elle (session Verwaltung). */
async function altUndReklamieren(D, ma, typId) {
  const d = await D.V.dokumentSpeichern({ mitarbeiterId: ma, typId, fname: "alt.pdf", ...ALT });
  const r = await D.DC.unterlageAnfordern({ id: "md:" + d.id, name: "alt.pdf", gueltigBis: d.ablaufAm, herkunft: { view: "stamm", id: ma } },
    { akteur: "Bank", drole: "verwaltung" });
  return { d, r };
}
const bis = async (fn, ms = 8000) => { const ende = Date.now() + ms; for (;;) { if (await fn()) return true; if (Date.now() > ende) return false; await schlaf(50); } };

describe("NUIT 21.11 · lot n°50, chemin TABLES — « Dokument läuft ab » se solde quand la pièce est là", () => {
  it("(a)+(b) clé « an » : ① renouvellement de l'entrée réclamée et ② pièce NEUVE du type → zurueckgezogen_am chez MA-1 ; note seule, autre type, autre homme → rien", async () => {
    await alsDienst("delete from public.notifications where quelle_id like 'unterlage-angefordert:%'");
    await karte({ [SCHALTER]: AN });
    const D = await sitzung("V");
    const r = await im(D, async () => {
      const aus = { an: D.AG.unterlageGlockeErledigtAn() };
      const tA = await typLegen(D), tB = await typLegen(D), tC = await typLegen(D);
      const e1 = await altUndReklamieren(D, MA1, tA);   // ① sera renouvelée
      const e2 = await altUndReklamieren(D, MA1, tB);   // ② une pièce NEUVE de type B la règle
      const e3 = await altUndReklamieren(D, MA2, tA);   // l'autre homme : ne bouge jamais
      aus.e = { e1: e1.d.id, e2: e2.d.id, e3: e3.d.id };
      aus.angefordert = [e1.r, e2.r, e3.r].map((x) => !!(x && x.angefordert));
      aus.gestellt = await zeilen();
      // (b) contre-cas, la clé ALLUMÉE
      await D.V.dokumentSpeichern({ ...e1.d, notiz: "angerufen" }); await schlaf(400);
      aus.nachNotiz = await lebend();
      await D.V.dokumentSpeichern({ mitarbeiterId: MA1, typId: tC, fname: "c.pdf", ...NEU }); await schlaf(400);
      aus.nachAnderemTyp = await lebend();
      await D.V.dokumentSpeichern({ mitarbeiterId: MA2, typId: tB, fname: "x.pdf", ...NEU }); await schlaf(400);
      aus.nachAnderemMann = await lebend();
      // ① renouvellement de l'entrée réclamée
      await D.V.dokumentSpeichern({ ...e1.d, ...NEU });
      aus.weg1 = await bis(async () => !(await lebend()).includes(zeile(e1.d.id, KONTEN.A)));
      aus.nach1 = await lebend();
      // ② pièce NEUVE du même homme, même type
      const neu = await D.V.dokumentSpeichern({ mitarbeiterId: MA1, typId: tB, fname: "neu.pdf", ...NEU });
      aus.neuId = neu && neu.id;
      aus.weg2 = await bis(async () => !(await lebend()).includes(zeile(e2.d.id, KONTEN.A)));
      aus.ende = await zeilen();
      return aus;
    });
    const { e1, e2, e3 } = r.e;
    const ALLE = [zeile(e1, KONTEN.A), zeile(e2, KONTEN.A), zeile(e3, KONTEN.B)].sort();
    expect(r.angefordert, "les trois réclamations partent").toEqual([true, true, true]);
    // la cloche existe, chacune chez le compte de SON Mitarbeiter
    expect(r.gestellt.filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort()).toEqual(ALLE);
    expect(r.gestellt.every((z) => z.titel === "Dokument läuft ab — bitte neues Dokument hochladen")).toBe(true);
    // (b)
    expect(r.nachNotiz, "une NOTE seule").toEqual(ALLE);
    expect(r.nachAnderemTyp, "pièce d'un AUTRE type").toEqual(ALLE);
    expect(r.nachAnderemMann, "pièce d'un AUTRE homme").toEqual(ALLE);
    // (a) ①
    expect(r.weg1, "① renouvellement : la ligne de l'entrée réclamée est retirée (RLS depuis le compte Verwaltung)").toBe(true);
    expect(r.nach1).toEqual([zeile(e2, KONTEN.A), zeile(e3, KONTEN.B)].sort());
    // (a) ②
    expect(r.neuId).toBeTruthy();
    expect(r.weg2, "② pièce neuve du type : la ligne de l'ancienne entrée est retirée").toBe(true);
    const ende = Object.fromEntries(r.ende.map((z) => [`${z.quelle_id}@${z.empfaenger_id}`, z.zurueckgezogen_am]));
    expect(ende[zeile(e1, KONTEN.A)], "zurueckgezogen_am posé (①)").toBeTruthy();
    expect(ende[zeile(e2, KONTEN.A)], "zurueckgezogen_am posé (②)").toBeTruthy();
    expect(ende[zeile(e3, KONTEN.B)], "MA-2 : rien ne bouge").toBeNull();
    expect(r.ende).toHaveLength(3);
    expect(r.an, "la clé est lue allumée").toBe(true);
  }, 240000);

  it("(b) clé « an » : le geste N'ATTEND PAS la porte des cloches (porte muette → la pièce est écrite, la main est rendue)", async () => {
    await karte({ [SCHALTER]: AN });
    const D = await sitzung("V");
    const r = await im(D, async () => {
      const t = await typLegen(D);
      const { d } = await altUndReklamieren(D, MA1, t);
      const tuer = vi.spyOn(D.R, "zurueckziehenAlle").mockReturnValue(new Promise(() => {}));
      const aus = await Promise.race([
        D.V.dokumentSpeichern({ mitarbeiterId: MA1, typId: t, fname: "neu.pdf", ...NEU }),
        new Promise((ok) => setTimeout(() => ok("HAENGT"), 5000)),
      ]);
      await schlaf(200);
      const gerufen = tuer.mock.calls.map((c) => c[0]);
      tuer.mockRestore();
      return { aus, gerufen, alt: d.id };
    });
    expect(r.aus).not.toBe("HAENGT");
    expect(r.aus && r.aus.id).toBeTruthy();
    expect(r.gerufen).toContainEqual([gid(r.alt)]);
  }, 240000);

  it("(b) contre-cas : la SEULE clé voisine de la Verwaltung allumée ne retire pas la cloche du Datencenter", async () => {
    await karte({ [VERW_SCHALTER]: "an" });
    const D = await sitzung("V");
    const r = await im(D, async () => {
      const an = D.AG.unterlageGlockeErledigtAn();
      const t = await typLegen(D);
      const { d } = await altUndReklamieren(D, MA1, t);
      await D.V.dokumentSpeichern({ ...d, ...NEU }); await schlaf(500);
      return { an, alt: d.id, lebend: await lebend() };
    });
    expect(r.an).toBe(false);
    expect(r.lebend).toContain(zeile(r.alt, KONTEN.A));
  }, 240000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`(c) TÉMOIN — clé ÉTEINTE (${name}) : renouvellement et pièce neuve laissent la ligne VIVANTE, la porte n'est pas appelée — l'app d'hier`, async () => {
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const D = await sitzung("V");
      const r = await im(D, async () => {
        const an = D.AG.unterlageGlockeErledigtAn();
        const t = await typLegen(D);
        const { d } = await altUndReklamieren(D, MA1, t);
        const tuer = vi.spyOn(D.R, "zurueckziehenAlle");
        await D.V.dokumentSpeichern({ ...d, ...NEU });
        const neu = await D.V.dokumentSpeichern({ mitarbeiterId: MA1, typId: t, fname: "neu.pdf", ausgestelltAm: "2026-11-21", ablaufAm: "2027-11-21" });
        await schlaf(500);
        const rufe = tuer.mock.calls.length; tuer.mockRestore();
        return { an, alt: d.id, neuId: neu && neu.id, rufe, lebend: await lebend() };
      });
      expect(r.an).toBe(false);
      expect(r.neuId).toBeTruthy();
      expect(r.rufe).toBe(0);
      expect(r.lebend).toContain(zeile(r.alt, KONTEN.A));
    }, 240000);
});
