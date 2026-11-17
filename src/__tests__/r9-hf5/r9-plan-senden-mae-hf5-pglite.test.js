// ============================================================
//  R9 · HF5 (17.11.2026, M6.DIAG) — « PLAN SENDEN » SUR LE CODE DE PROD,
//  mae:client ET plan:nicht_gesendet_plan_am EIN.
//  Code : hf/1117 @47facd2c81 (gelée). Base : TOUTES les migrations de
//  hf/1117 + 20261116140100 (HF2, posée en prod, absente de hf/1117 :
//  fixture _hf2-20261116140100.sql, copie à l'octet de 7c9ccd898a).
//  Carte serveur : les migrations (défaut du dépôt = ETAT-CIBLE.json prod),
//  PLUS les deux mesures prod connues : read_from["app_state.lesbar_ohne_else"]
//  = « ein » (AUS-06, cause HF2) et kv_spiegel.wa = « an » (mesure du 06.11).
//  Carte client : la MÊME read_from, relue de la base, + les deux clés EIN.
//  Le chemin, sans doublure : supabase.js réel sur PostgREST joué dans PGlite
//  (w4/_pglite-rest.js), storage.js réel, planAnAlleSenden réel avec ses
//  portes par défaut (state:wa_ohne, cloches state:notifv2, copie dans la
//  semaine, lectures des absences et des refus) ; setMsgs / setWaState =
//  ceux d'App.jsx l.1964-1965 (fonction rejouée sur la clé relue, 3 essais).
//  Pour chaque profil qui écrit le plan (role_permissions schreiben.plan :
//  master, chefin, einsatzleiter), un compte Disposition neuf, une semaine :
//   ① le clic « Plan an alle senden » : aucun « Versand unvollständig »,
//     aucune réponse REST >= 400, state:wa / state:wa_ohne / state:msgs écrits ;
//   ② relu de la base : plus aucun jeton (nichtGesendeteSchichten vide),
//     la ligne dit « alle erhalten » (zuSenden et veraltet vides) ;
//   ③ HF5 : le MA confirme APRÈS l'envoi (tampon { ma: true }) → aucun jeton
//     « Änderung nicht gesendet » sous AN ; témoin AUS : le jeton d'hier ;
//   ④ un changement du PLANIFICATEUR après l'envoi garde son jeton (AN).
//  DONNÉES INVENTÉES. Rien n'est posé ni en prod ni au staging.
// ============================================================
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__r9Rest || (globalThis.__r9Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const HF2_SQL = new URL("./_hf2-20261116140100.sql", import.meta.url);
const SCHLUESSEL = { "mae:client": "an", "plan:nicht_gesendet_plan_am": "an" };
const MA = { id: "ma-r9-1", name: "Anna Muster" };
const MA2 = { id: "ma-r9-2", name: "Bernd Beispiel" };
const STAMM = { mitarbeiter: [{ ...MA, sprache: "de" }, { ...MA2, sprache: "de" }] };
const PROFILE = [
  { drole: "master", id: "00000000-0000-4000-8000-0000000a9001", tag: "23.11-29.11.26", monday: "2026-11-22T23:00:00.000Z" },
  { drole: "chefin", id: "00000000-0000-4000-8000-0000000a9002", tag: "30.11-06.12.26", monday: "2026-11-29T23:00:00.000Z" },
  { drole: "einsatzleiter", id: "00000000-0000-4000-8000-0000000a9003", tag: "07.12-13.12.26", monday: "2026-12-06T23:00:00.000Z" },
];
let G; let READ_FROM;
const q = async (t, p) => (await G.db.query(t, p)).rows;
const roh = async (key) => { const r = await q("select value from public.app_state where key = $1", [key]); return r.length ? (typeof r[0].value === "string" ? JSON.parse(r[0].value) : r[0].value) : null; };
const klon = (x) => JSON.parse(JSON.stringify(x));

function woche(W, p) {
  const zelle = (m) => ({ funktion: "SAKRA", gemeldet: m.name, maId: m.id });
  const b = W.emptyBlock();
  b.addr = "Strecke R9"; b.titles = Array(7).fill("").map((_, i) => (i < 2 ? "Baustelle" : ""));
  b.days = Array.from({ length: 7 }, (_, i) => (i < 2 ? { uhrzeit: "07:00-15:30", kunde: "K", status: "", sid: `r9-${p.drole}-${i}` } : {}));
  b.pers = [{ perDay: [zelle(MA), zelle(MA), {}, {}, {}, {}, {}] }, { perDay: [zelle(MA2), {}, {}, {}, {}, {}, {}] }];
  return { tag: p.tag, monday: p.monday, blocks: [b] };
}

async function appLaden(p) {
  vi.resetModules();
  const win = globalThis.window; delete win.__speicher;
  G.anmelden(p.id);
  await import("../../supabase.js");
  const S = await import("../../lib/storage.js"); S.setDemo(false);
  const BF = await import("../../data/backendFlag.js");
  BF._readFromFuerBank({ ...READ_FROM, ...SCHLUESSEL });
  const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
  const P = await import("../../data/repositories/planung.js");
  const W = await import("../../lib/woche.js");
  const istKollision = S.istKollision;   // storage.js l.285
  //  App.jsx l.1964-1965 : frischRejouer — la fonction est rejouée sur la clé relue après collision (3 essais).
  const setter = (key, fb) => async (v) => {
    let wert = typeof v === "function" ? v((await S.sGet(key, fb)) || fb) : v;
    for (let i = 0; i < 3; i++) {
      try { await S.sSet(key, wert); return true; }
      catch (e) { if (!istKollision(e)) return false; wert = typeof v === "function" ? v((await S.sGet(key, fb)) || fb) : v; }
    }
    return false;
  };
  return { S, BF, PS, P, W, setMsgs: setter("state:msgs", []), setWaState: setter("state:wa", {}) };
}

async function senden(A, p) {
  const toasts = [];
  const week = (await A.P.planungRepository.readWeek(p.tag)) || woche(A.W, p);
  const waState = await A.S.sGet("state:wa", {});
  const waOhne = await A.S.sGet("state:wa_ohne", {});
  const lage = A.PS.planSendenLage({ week, waState: A.PS.waSicht(waState, waOhne), stammdaten: STAMM });
  const vorher = G.protokoll.length;
  const ok = await A.PS.planAnAlleSenden({ week, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [week],
    eins: lage.einsaetze, setMsgs: A.setMsgs, setWaState: A.setWaState, toast: (t, art) => toasts.push([art || "ok", t]),
    nurNeue: true, waState, bestaetigen: async () => true });
  await new Promise((r) => setTimeout(r, 50));
  //  Artefact du HARNAIS, pas de l'app : w4/_pglite-rest.js découpe select("rolle, permission") (lib/rechte.js:68)
  //  sans retirer l'espace — PostgREST, lui, le retire. Cette réponse-là, et elle seule, est écartée ; toute
  //  autre réponse >= 400 reste rouge. (Le geste d'envoi ne lit pas ces droits : le serveur juge l'écriture.)
  const harnais = (x) => x.tabelle === "role_permissions" && x.cols === "rolle, permission" && /column " permission" does not exist/.test(x.fehler || "");
  const alle = G.protokoll.slice(vorher).filter((x) => (x.status || 0) >= 400);
  return { ok, toasts, lage, fehlerRest: alle.filter((x) => !harnais(x)), harnais: alle.filter(harnais).length };
}

async function sicht(A, p) {
  const week = await A.P.planungRepository.readWeek(p.tag);
  const waState = await roh("state:wa"); const waOhne = await roh("state:wa_ohne");
  const ws = A.PS.waSicht(waState || {}, waOhne || {});
  return { week, ws, marken: A.PS.nichtGesendeteSchichten({ week, waState: ws, stammdaten: STAMM }),
    lage: A.PS.planSendenLage({ week, waState: ws, stammdaten: STAMM }) };
}

beforeAll(async () => {
  G = (globalThis.__r9Rest = globalThis.__r9Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(HF2_SQL, "utf8"));
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await q(`update public.app_config set value = value || '{"app_state.lesbar_ohne_else": "ein"}'::jsonb where key = 'read_from'`);
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"wa": "an"}'::jsonb)
           on conflict (key) do update set value = public.app_config.value || excluded.value`);
  for (const p of PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [p.id, `r9-${p.drole}@r9.test`]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [p.id, `r9-${p.drole}@r9.test`, p.drole]);
  }
  await q(`insert into public.app_state (key, value) values ('state:stammdaten', $1::jsonb)
           on conflict (key) do update set value = excluded.value`, [JSON.stringify(STAMM)]);
  READ_FROM = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
  vi.stubGlobal("navigator", { onLine: true });
  const lsMap = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null), setItem: (k, v) => lsMap.set(k, String(v)),
    removeItem: (k) => lsMap.delete(k), key: (i) => [...lsMap.keys()][i] ?? null, get length() { return lsMap.size; } });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost", href: "http://localhost/" }, localStorage: globalThis.localStorage });
  for (const m of ["warn", "log", "info", "debug"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G) await G.schliessen(); });

describe("R9 · la base est celle de la prod (hypothèses écrites)", () => {
  it("HF2 posée : state:wa_ohne a sa ligne « * » dans app_state_lese_rest ; lesbar_ohne_else = ein ; kv_spiegel.wa = an", async () => {
    expect(await q("select permission from public.app_state_lese_rest where muster = 'state:wa_ohne'")).toEqual([{ permission: "*" }]);
    expect(READ_FROM["app_state.lesbar_ohne_else"]).toBe("ein");
    expect((await q("select value->>'wa' wa from public.app_config where key = 'kv_spiegel'"))[0].wa).toBe("an");
  });
});

for (const p of PROFILE) {
  describe(`R9 · Disposition « ${p.drole} » : Plan senden, mae:client + plan:nicht_gesendet_plan_am EIN`, () => {
    let A; let R; let nach;
    beforeAll(async () => {
      A = await appLaden(p);
      expect(A.PS.planSendenLage).toBeTypeOf("function");
      await A.P.planungRepository.writeWeek(p.tag, woche(A.W, p));
      R = await senden(A, p);
      nach = await sicht(A, p);
    }, 300000);

    it("① le clic : envoyé, aucun « Versand unvollständig », aucune réponse REST >= 400", async () => {
      expect(R.lage.zuSenden.sort()).toEqual([MA.name, MA2.name].sort());
      expect(R.ok).not.toBe(false);
      const fehler = R.toasts.filter(([art]) => art === "err").map(([, t]) => t);
      expect(fehler, fehler.join(" | ")).toEqual([]);
      expect(R.toasts.map(([, t]) => t).join(" | ")).not.toMatch(/Versand unvollständig/);
      expect(A.PS.versandUnvollstaendig(p.tag)).toEqual([]);
      expect(R.fehlerRest, JSON.stringify(R.fehlerRest).slice(0, 600)).toEqual([]);
    });
    it("① en base : state:wa porte l'heure d'envoi des deux, state:msgs les deux Mitteilungen, state:wa_ohne existe", async () => {
      const wa = await roh("state:wa");
      expect(Object.keys(wa).filter((k) => k.startsWith(p.tag + "_")).sort()).toEqual([`${p.tag}_anna muster`, `${p.tag}_bernd beispiel`]);
      const msgs = ((await roh("state:msgs")) || []).filter((m) => m && [MA.id, MA2.id].includes(m.maId) && m.ts && Date.parse(m.ts) >= Date.parse(nach.ws[`${p.tag}_anna muster`]) - 5000);
      expect(msgs.length).toBeGreaterThanOrEqual(2);
      expect(await roh("state:wa_ohne")).not.toBeNull();
    });
    it("② relu de la base : plus aucun jeton, la ligne dit « alle erhalten »", () => {
      expect([...nach.marken.entries()].filter(([k]) => k.startsWith(p.tag))).toEqual([]);
      expect(nach.lage.zuSenden).toEqual([]);
      expect(nach.lage.veraltet).toEqual([]);
    });
    it("③ HF5 : le MA confirme après l'envoi → aucun « Änderung nicht gesendet » sous AN ; témoin AUS : le jeton d'hier", async () => {
      const gesendet = Date.parse(nach.ws[`${p.tag}_anna muster`]);
      const w = klon(nach.week);
      w.blocks[0].days[0].stand = { am: new Date(gesendet + 3600000).toISOString(), von: MA.name, ma: true, plan: new Date(gesendet - 3600000).toISOString() };
      const ws = nach.ws;
      expect(A.PS.nichtGesendeteSchichten({ week: w, waState: ws, stammdaten: STAMM }).size).toBe(0);
      expect(A.PS.planSendenLage({ week: w, waState: ws, stammdaten: STAMM }).veraltet).toEqual([]);
      A.BF._readFromFuerBank({ ...READ_FROM, "mae:client": "an" });   // témoin : plan:nicht_gesendet_plan_am AUS
      try { expect([...A.PS.nichtGesendeteSchichten({ week: w, waState: ws, stammdaten: STAMM }).values()]).toContain("geaendert"); }
      finally { A.BF._readFromFuerBank({ ...READ_FROM, ...SCHLUESSEL }); }
    });
    // ACTE DE REGISTRE (M6.DIAG, 17.11.2026, sur 4ed30914fe) — l'ancien ④ ne bougeait que le TAMPON du jour
    // (`stand.am`) et attendait « geaendert ». Le hotfix 2130cfc4bb (HF6, ordre du propriétaire du 17.11 : « la marque
    // ne reste plus après Plan senden ») juge la marque, dès qu'une copie envoyée existe, sur le CONTENU de la copie de
    // la personne, comme le bouton : un tampon seul (ligne d'un collègue, matériel) ne marque plus. Le fait que ④
    // voulait tenir — un changement du planificateur APRÈS l'envoi garde son jeton — est tenu par ④b, sur un vrai
    // changement de la ligne (Uhrzeit) ; ④a dit la règle HF6. Rien n'est retiré : ④b est l'ancien ④, ④a s'ajoute.
    it("④a HF6 : un tampon du jour qui bouge SANS changer la ligne de la personne ne marque plus (AN)", () => {
      const gesendet = Date.parse(nach.ws[`${p.tag}_anna muster`]);
      const w = klon(nach.week);
      w.blocks[0].days[0].stand = { am: new Date(gesendet + 3600000).toISOString(), von: "Dispo" };
      expect(A.PS.nichtGesendeteSchichten({ week: w, waState: nach.ws, stammdaten: STAMM }).size).toBe(0);
    });
    it("④b un changement du PLANIFICATEUR après l'envoi (Uhrzeit de la Schicht) garde son jeton (AN)", () => {
      const gesendet = Date.parse(nach.ws[`${p.tag}_anna muster`]);
      const w = klon(nach.week);
      w.blocks[0].days[0].uhrzeit = "06:00-14:30";
      w.blocks[0].days[0].stand = { am: new Date(gesendet + 3600000).toISOString(), von: "Dispo" };
      expect([...A.PS.nichtGesendeteSchichten({ week: w, waState: nach.ws, stammdaten: STAMM }).values()]).toContain("geaendert");
      expect(A.PS.planSendenLage({ week: w, waState: nach.ws, stammdaten: STAMM }).veraltet).toContain(MA.name);
    });
  });
}

//  Le SQL de juge que M6 lancera au staging (docs/r9/R9-STAGING-JUGE.sql), rejoué ici à l'octet,
//  seules les deux lignes à remplir changent. Vert avec HF2 ; témoin RETOUR HF2 : state:wa_ohne refusée.
describe("R9 · le SQL de juge du staging, rejoué sur PGlite", () => {
  const SQL = fs.readFileSync(new URL("../../../docs/r9/R9-STAGING-JUGE.sql", import.meta.url), "utf8");
  const p = PROFILE[2];
  const jouer = async () => {
    const t = SQL.replace("'00000000-0000-0000-0000-000000000000'", `'${p.id}'`).replace("'23.11-29.11.26', true);", `'${p.tag}', true);`);
    const res = await G.reihe(() => G.db.exec(t));
    const rows = res.map((r) => r.rows).find((r) => r && r.length && "teil" in r[0]);
    return Object.fromEntries(rows.map((r) => [`${r.teil}|${r.key}`, r.ergebnis]));
  };
  it("les deux lignes à remplir sont là, et rien d'autre ne nomme un compte", () => {
    expect(SQL).toContain("'00000000-0000-0000-0000-000000000000'");
    expect(SQL).toMatch(/rollback;\s*$/);
    expect(SQL).not.toMatch(/\bcommit;/i);
  });
  it("HF2 posée : le compte Disposition lit et écrit chaque clé de l'envoi ; le ROLLBACK ne laisse rien", async () => {
    const r = await jouer();
    expect(r["A lese_rest|state:wa_ohne"]).toBe("*");
    expect(r["A profil|" + p.id]).toBe("disposition / einsatzleiter");
    for (const k of ["state:wa", "state:wa_ohne", "state:msgs"]) expect(r[`B juge|${k}`], k).toBe("LS");
    for (const k of ["state:wa_ohne", "state:wa", "state:msgs", "state:notifv2", `plan:week:${p.tag}`]) expect(r[`B écriture|${k}`], k).toBe("ok");
    expect(Object.keys((await roh("state:wa")) || {}).filter((k) => k.includes("r9 sonde"))).toEqual([]);
    expect(((await roh("state:msgs")) || []).filter((m) => m && m.id === "r9-sonde")).toEqual([]);
  });
  it("témoin RETOUR HF2 (permission vidée) : state:wa_ohne fermée, le SQL dit REFUS ; HF2 rejouée : de nouveau ok", async () => {
    await q("update public.app_state_lese_rest set permission = '' where muster = 'state:wa_ohne'");
    try {
      const r = await jouer();
      expect(r["B juge|state:wa_ohne"]).toBe("--");
      expect(r["B écriture|state:wa_ohne"]).toBe("REFUS");
      expect(r["B juge|state:wa"]).toBe("LS");
    } finally { await G.db.exec(fs.readFileSync(HF2_SQL, "utf8")); }
    expect((await jouer())["B écriture|state:wa_ohne"]).toBe("ok");
  });
});
