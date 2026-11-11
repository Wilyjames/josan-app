// ============================================================
//  Release 3.1 (27.10.2026) — LE QUOTIDIEN KRAFTSTOFF DU MITARBEITER, SANS 403.
//
//  Staging 3.1 (Deploy-Agent, compte MA m06) : la demande passait, mais
//  deux écritures de fond prenaient 42501 — le cache d'itinéraire
//  (route:<empreinte>, geo.js) et le registre du Datencenter
//  (state:dokumentregister, Nachführung après le Beleg). Le geste réel, joué
//  ici de bout en bout (vrais repositories, RLS et triggers de PGlite) :
//  Anfrage → trajet estimé → Beleg avec photo → Zuordnung → registre.
//  Exigé : 0 réponse >= 400, la pièce du MA au registre, rien d'étranger
//  touché, et le cache de route absent du serveur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "./_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("./_pglite-rest.js")).supabaseModul());

const MA1 = "00000000-0000-4000-8000-0000031b0001";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
const voll = async (k) => {
  const r = await roh("select value from public.app_state where key = $1", [k]);
  return r.length ? JSON.parse(r[0].value) : null;
};
const FREMDE_FICHE = { wurzel: "dok-fremd", kategorie: "tankbeleg", versionen: [{ versionId: "v1", dateien: [{ dateiId: "file:fremd" }] }],
  herkunft: { modul: "tb", quelleIds: ["tb:fremd"] }, zustand: { bearbeitung: "neu" } };

let S, KS, V, GEO, NF;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  await roh("insert into auth.users (id, email) values ($1, 'ma1@r31.test')", [MA1]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@r31.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  const fuelreq = {
    anfragen: [{ id: "a1", maId: "ma-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40, createdAt: "2026-10-01T08:00:00Z" },
      { id: "a2", maId: "ma-2", name: "Bert Beispiel", status: "eingereicht", createdAt: "2026-10-02T08:00:00Z" }],
    transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 40, createdAt: "2026-10-01T09:00:00Z" }, { id: "t2", anfrageId: "a2", betrag: 30 }],
    belege: [{ id: "b1", transaktionId: "t1", status: "fehlt" }], chats: [], bewegungen: [], konten: {}, rueckzahlungen: [],
    lohnabzuege: [], belegverluste: [], verbrauchRegeln: { wegToleranzProzent: 5 },
  };
  for (const [k, v] of [["state:fuelreq", fuelreq], ["state:dokumentregister", [FREMDE_FICHE]], ["state:dokumentregister_zeiger", []],
    ["state:tankbelegzuordnung", {}]])
    await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);

  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  // OSRM : une route de 12,3 km, sans réseau.
  vi.stubGlobal("fetch", async () => ({ ok: true, status: 200, json: async () => ({ routes: [{ distance: 12300 }] }) }));
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  V = await import("../../lib/verlauf.js");
  GEO = await import("../../lib/geo.js");
  ({ kraftstoffRepository: KS } = await import("../../modules/kraftstoff/repository.js"));
  NF = await import("../../modules/datencenter/registerNachfuehrung.js");
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
// 29.10.2026 · K4-ALTZWEIGE (Koordinator #43 6494041611) — depuis P20 (fc76d0401) le
// semis arrive par import() au premier passage : on attend l'ÉVÉNEMENT (la pièce
// du MA au registre), 10 s au plus, au lieu d'une seconde fixe. Sans passage de
// la Nachführung, rien n'arrive et l'assertion plus bas reste rouge.
const registerHat = async (muster, maxMs = 10000) => {
  const ende = Date.now() + maxMs;
  while (Date.now() < ende) {
    if (muster.test(JSON.stringify(await voll("state:dokumentregister")))) return;
    await new Promise((r) => setTimeout(r, 50));
  }
};

describe("R3.1 · MA Kraftstoff-Alltag : Anfrage → Beleg mit Foto → Zuordnung = 0 réponse >= 400", () => {
  it("le geste entier ne prend aucun refus, et le registre reçoit la pièce du MA", async () => {
    G.sub = MA1;
    V.setVerlaufAkteur({ name: "Anna Muster", rolle: "mitarbeiter", drole: "mitarbeiter" });
    const stop = NF.registerNachfuehrerStarten({ weeksLesen: () => [], von: null, warteMs: 0 });
    G.protokoll.length = 0;
    try {
      const km = await GEO.routeKm({ lat: 49.87, lon: 8.65 }, { lat: 50.11, lon: 8.68 });
      expect(km).toBe(12.3);
      await KS.einreichen({ maId: "ma-1", name: "Anna Muster", clientRequestId: "r31-ks", motiv: "baustelle",
        schichtInfo: { baustelle: "B-1" }, betragVorschlag: 12.5, privatFahrzeug: true });
      await S.sSet("file:r31-beleg", { name: "beleg.jpg", data: "data:image/jpeg;base64,AA==" });
      await KS.belegEinreichen({ maId: "ma-1", transaktionId: "t1", dateiId: "file:r31-beleg", belegBetrag: 38,
        baustellen: ["B-1"] });
      await ruhe();
      await registerHat(/r31-beleg/);
    } finally { stop(); }
    const fehler = G.protokoll.filter((p) => p.status >= 400);
    expect(fehler, JSON.stringify(fehler)).toEqual([]);
    // le cache de route reste en mémoire : rien au serveur
    expect((await roh("select key from public.app_state where key like 'route:%'")).length).toBe(0);
    // le registre : la pièce du MA est entrée, la fiche étrangère est intacte
    const reg = await voll("state:dokumentregister");
    expect(reg.find((f) => f.wurzel === "dok-fremd")).toEqual(FREMDE_FICHE);
    expect(JSON.stringify(reg)).toMatch(/r31-beleg/);
  });

  it("le MA ne change, ne retire ni n'ajoute rien d'étranger au registre (projection, sans 403)", async () => {
    G.sub = MA1;
    const vorher = await voll("state:dokumentregister");
    const zVorher = await voll("state:dokumentregister_zeiger");
    const boese = [
      { ...FREMDE_FICHE, name: "umbenannt" },                                   // fremde Fiche geändert
      { wurzel: "dok-boese", versionen: [{ versionId: "v", dateien: [{ dateiId: "file:fremd" }] }] }, // fremde Datei
      { wurzel: "dok-leer", versionen: [] },                                    // ohne Datei
    ];
    const u = await (async () => {
      await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MA1, role: "authenticated" })]);
      await G.db.exec("set role authenticated");
      try {
        await G.db.query("update public.app_state set value = $2, version = version + 1 where key = $1", ["state:dokumentregister", JSON.stringify(boese)]);
        await G.db.query("update public.app_state set value = $2, version = version + 1 where key = $1", ["state:dokumentregister_zeiger",
          JSON.stringify([{ id: "z-boese", wurzel: "dok-fremd", ziel: { art: "baustelle", id: "B-9" } }])]);
        return "ok";
      } catch (e) { return String(e.message); } finally {
        await G.db.exec("reset role");
        await G.db.query("select set_config('request.jwt.claims', '', false)");
      }
    })();
    expect(u).toBe("ok");
    expect(await voll("state:dokumentregister")).toEqual(vorher);   // la fiche du MA reste, l'étrangère aussi
    expect(await voll("state:dokumentregister_zeiger")).toEqual(zVorher);
  });

  it("au démarrage, la bascule du vieux Brett ne part pas d'une session MA (0 réponse >= 400)", async () => {
    G.sub = MA1;
    V.setVerlaufAkteur({ name: "Anna Muster", rolle: "mitarbeiter", drole: "mitarbeiter" });
    await roh("insert into public.app_state (key, value, version) values ('state:brett', $1, 1) on conflict (key) do update set value = excluded.value",
      [JSON.stringify([{ id: "alt-1", titel: "Altes Brett", text: "x", datum: "2026-01-01" }])]);
    const { anschlaegeRepository: AN } = await import("../../modules/anschlaege/repository.js");
    const { brettMigrationErlaubt } = await import("../../modules/anschlaege/logic.js");
    // le geste de bootVorab (legacy/App.jsx), mot pour mot : la question est posée CHEZ L'APPELANT
    const src = fs.readFileSync("src/legacy/App.jsx", "utf8");
    expect(src).toContain("mig:()=>(brettMigrationErlaubt(verlaufAkteur())?anschlaegeRepository.migriereVomLegacy():Promise.resolve({migriert:0}))");
    G.protokoll.length = 0;
    const r = await (brettMigrationErlaubt(V.verlaufAkteur()) ? AN.migriereVomLegacy() : Promise.resolve({ migriert: 0 }));
    expect(r.migriert).toBe(0);
    expect(G.protokoll.filter((p) => p.status >= 400)).toEqual([]);
    expect(await voll("state:anschlaege")).toBeNull();
  });
});
