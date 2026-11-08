// ============================================================
//  W4 « RLS-Lesen » (27.10.2026) — SMOKE PAR PROFIL, de bout en bout.
//
//  Le VRAI `src/supabase.js` (seul `createClient` est feint : chaque appel
//  PostgREST devient du SQL joué dans PGlite SOUS LA SESSION du compte, RLS
//  active), le vrai `storage.js`, les vrais repositories. Toutes les
//  migrations sont posées, 20261027040300 compris (armé).
//   ① chaque profil Dispo (master, chefin, verwaltung, teamleiter,
//     einsatzleiter, projektmanager, lohn, fuhrpark, qm, kraftstoff…) ouvre
//     ses lectures et les trouve PLEINES — aucun écran vide, aucune erreur ;
//   ② le Mitarbeiter : ses écrans lisent SA part (Anfragen, Stellungnahmen,
//     véhicule, pièces, congés, Unterweisungen), rien d'un collègue ;
//   ③ ses gestes passent (Kraftstoff-Anfrage, Beleg, Chat, réponse à une
//     Stellungnahme, Check-in, protocole/Übernahme, panne, Fahrzeug-Anfrage), et ce
//     qu'il ne voit pas reste intact au serveur ;
//   ④ montants par personne (040400/040500) : statut et heures pour tous,
//     € pour lohn.betraege_lesen ; l'écriture entière ne les perd pas ;
//   ⑤ app:stammdaten (040750/040760) : sans PIN ni part personnelle des autres ;
//   ⑥ Anträge, finanzen (040770/040780) : le MA ses demandes et l'absence des
//     autres, pas les finances ; sa demande passe sans rien perdre.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const U = (n) => `00000000-0000-4000-8000-0000000a5${String(n).padStart(3, "0")}`;
const MA1 = U(1);
const DISPO = ["master", "chefin", "verwaltung", "teamleiter", "einsatzleiter", "projektmanager", "lohn", "fuhrpark", "qm",
  "kraftstoff", "unterkunft", "fahrgemeinschaft", "statistiker", "material", "lnb"];
const DU = Object.fromEntries(DISPO.map((d, i) => [d, U(100 + i)]));
const G = vi.hoisted(() => ({ db: null, sub: null }));

// ------------------------------------------------------------
//  PostgREST, ce que supabase.js et les repositories en demandent, joué en SQL
// ------------------------------------------------------------
// UNE requête à la fois : la session (claims + rôle) ne se mélange jamais
// entre deux appels qui courent en même temps (cloches, Verlauf).
let kette = Promise.resolve();
const reihe = (fn) => { const r = kette.then(fn, fn); kette = r.then(() => {}, () => {}); return r; };
function sql(text, params) {
  const sub = G.sub;
  return reihe(async () => {
    const db = G.db;
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return { rows: (await db.query(text, params)).rows, error: null }; }
    catch (e) { return { rows: null, error: { code: e.code || "XX000", message: String(e.message || e) } }; }
    // 27.10.2026 : la session ne survit pas à la requête — sinon `roh()` (superuser)
    // hérite des claims du dernier compte et trg_15 le prend pour un MA.
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  });
}
const status = (e) => (!e ? 200 : e.code === "42501" ? 403 : e.code === "23505" ? 409 : e.code === "42P01" || e.code === "42883" ? 404 : 400);
function von(tabelle) {
  const st = { op: "select", cols: "*", f: [], in: null, p: null, ret: null, lim: null };
  const ident = (c) => '"' + String(c).replace(/"/g, "") + '"';
  const where = (params) => {
    const w = [];
    for (const [c, op, v] of st.f) { params.push(v); w.push(`${ident(c)} ${op} $${params.length}`); }
    if (st.in) { params.push(st.in[1]); w.push(`${ident(st.in[0])} = any($${params.length})`); }
    return w.length ? " where " + w.join(" and ") : "";
  };
  const lauf = async (einzeln) => {
    const params = [];
    let r;
    if (st.op === "select") {
      r = await sql(`select ${st.cols === "*" ? "*" : st.cols.split(",").map(ident).join(",")} from public.${ident(tabelle)}${where(params)}${st.lim ? " limit " + st.lim : ""}`, params);
    } else if (st.op === "update") {
      const set = Object.keys(st.p).map((k) => { params.push(st.p[k]); return `${ident(k)} = $${params.length}`; });
      r = await sql(`update public.${ident(tabelle)} set ${set.join(",")}${where(params)} returning *`, params);
    } else {
      const ks = Object.keys(st.p);
      const vs = ks.map((k) => { params.push(st.p[k]); return "$" + params.length; });
      const konflikt = st.op === "upsert" ? ` on conflict (key) do update set ${ks.map((k) => `${ident(k)} = excluded.${ident(k)}`).join(",")}` : "";
      r = await sql(`insert into public.${ident(tabelle)} (${ks.map(ident).join(",")}) values (${vs.join(",")})${konflikt} returning *`, params);
    }
    if (r.error) return { data: null, error: r.error, status: status(r.error) };
    const zeilen = st.op === "select" || st.ret ? r.rows : null;
    return { data: einzeln ? (zeilen && zeilen[0]) || null : zeilen, error: null, status: 200 };
  };
  const b = {
    select(c) { if (st.op === "select") st.cols = c || "*"; else st.ret = c; return b; },
    update(p) { st.op = "update"; st.p = p; return b; },
    insert(p) { st.op = "insert"; st.p = Array.isArray(p) ? p[0] : p; return b; },
    upsert(p) { st.op = "upsert"; st.p = Array.isArray(p) ? p[0] : p; return b; },
    eq(c, v) { st.f.push([c, "=", v]); return b; },
    gt(c, v) { st.f.push([c, ">", v]); return b; },
    in(c, v) { st.in = [c, v]; return b; },
    limit(n) { st.lim = n; return b; },
    not() { return b; }, like() { return b; }, order() { return b; }, gte() { return b; }, lte() { return b; },
    is() { return b; }, neq() { return b; }, or() { return b; }, range() { return b; },
    abortSignal() { return b; },
    maybeSingle() { return lauf(true); }, single() { return lauf(true); },
    then(ok, nein) { return lauf(false).then(ok, nein); },
  };
  return b;
}
function rpc(name, args) {
  const lauf = async () => {
    const ks = Object.keys(args || {});
    const r = await sql(`select * from public.${name.replace(/[^a-z0-9_]/gi, "")}(${ks.map((k, i) => `${k} => $${i + 1}`).join(",")})`,
      ks.map((k) => (args[k] != null && typeof args[k] === "object" ? JSON.stringify(args[k]) : args[k])));
    if (r.error) return { data: null, error: r.error, status: status(r.error) };
    const zeilen = r.rows;
    const eine = zeilen.length === 1 && Object.keys(zeilen[0]).length === 1 && Object.keys(zeilen[0])[0] === name;
    return { data: eine ? zeilen[0][name] : zeilen, error: null, status: 200 };
  };
  const p = { abortSignal() { return p; }, then(ok, nein) { return lauf().then(ok, nein); } };
  return p;
}
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (t) => von(t),
    rpc: (n, a) => rpc(n, a),
    storage: { from: () => ({ upload: async () => ({ error: null }), download: async () => ({ data: null, error: null }) }) },
    auth: {
      onAuthStateChange: (cb) => { setTimeout(() => cb("INITIAL_SESSION", G.sub ? { user: { id: G.sub } } : null), 0); return { data: { subscription: { unsubscribe() {} } } }; },
      getSession: async () => ({ data: { session: G.sub ? { user: { id: G.sub } } : null } }),
      getUser: async () => ({ data: { user: G.sub ? { id: G.sub } : null } }),
      refreshSession: async () => ({ data: { session: null }, error: null }),
      signOut: async () => ({}),
    },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: () => {},
  }),
}));

const roh = (text, p) => reihe(async () => (await G.db.query(text, p)).rows);
const voll = async (k) => JSON.parse((await roh("select value from public.app_state where key = $1", [k]))[0].value);
const WERTE = {
  "state:fuelreq": {
    anfragen: [{ id: "a1", maId: "ma-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40, createdAt: "2026-10-01T08:00:00Z" },
      { id: "a2", maId: "ma-2", name: "Bert Beispiel", status: "eingereicht", createdAt: "2026-10-02T08:00:00Z" }],
    transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 40, createdAt: "2026-10-01T09:00:00Z" }, { id: "t2", anfrageId: "a2", betrag: 30 }],
    belege: [{ id: "b1", transaktionId: "t1", status: "fehlt" }], chats: [{ id: "c2", transaktionId: "t2", von: "ma", text: "Bert" }],
    bewegungen: [{ id: "m2", maId: "ma-2", betrag: -5 }], konten: {}, rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
    verbrauchRegeln: { wegToleranzProzent: 5 },
  },
  "state:notation": {
    bewertungEreignisse: [{ id: "e2", mitarbeiterId: "ma-2", delta: -3 }],
    stellungnahmen: [{ id: "s1", betreff: "Verspätung", baustelle: "B-1", text: "intern", verursacher: ["ma-1", "ma-2"], status: "offen",
      createdAt: "2026-10-10T08:00:00Z", antworten: { "ma-2": { text: "Ich war da." } } }],
    notenVorschlaege: [], regeln: null,
  },
  "state:fuhrpark": {
    fahrzeuge: [{ id: "f1", kennzeichen: "K-AA 1", name: "Caddy", typ: "auto", status: "verfuegbar", mitarbeiterId: "ma-2", verbrauch: 7 },
      { id: "f2", kennzeichen: "K-AA 2", name: "Bus", typ: "bus", status: "verfuegbar", mitarbeiterId: null, verbrauch: 10 }],
    zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "ma-2", mitarbeiterName: "Bert Beispiel", von: "2026-10-01T08:00:00Z", bis: null }],
    protokolle: [{ id: "p1", fahrzeugId: "f1", maId: "ma-2", maName: "Bert Beispiel", art: "uebernahme", km: 1000, unterschriftId: "sig-b" }],
    fuehrerscheine: { "ma-1": { nummer: "B072", klasse: "B", gueltigBis: "2030-01-01" }, "ma-2": { nummer: "C099", klasse: "C" } },
    versicherungen: [{ id: "v1", fahrzeugId: "f1" }], kfzKosten: [{ id: "k1", betrag: 900 }], ereignisse: [], dokumente: [],
    fahrzeugAnfragen: [], einstellungen: {},
  },
  "state:verwaltung": {
    maDokumente: [{ id: "d1", mitarbeiterId: "ma-1", typId: "t-fs" }, { id: "d2", mitarbeiterId: "ma-2", typId: "t-fs" }],
    // DROITS-FUITES B2 (06.11.2026) : un type SANS catégorie compte pour médical (r35, medizinmaske.js) et ses pièces
    // quittent la part Dispo ; le client écrit toujours une catégorie (repository.js kategorieOderSonstiges).
    dokumentTypen: [{ id: "t-fs", name: "Führerschein", kategorie: "schein" }], urlaubKonto: { "ma-1": { anspruch: 30 }, "ma-2": { anspruch: 24 } },
    schulungen: [{ id: "u1", mitarbeiterId: "ma-1", thema: "Gleis", von: "2026-01-01" }, { id: "u2", mitarbeiterId: "ma-2", thema: "Bert" },
      { id: "u3", thema: "Gruppe", von: "2026-02-01" }],
    urlaubVorlage: { fileId: "f-v" }, dokumentTypenStandardVersion: 9, dokumentTypenDublettenVersion: 9,
  },
};

let S, KS, NO, FP, VW, EU, ZB, AB;
async function als(sub, fn) {
  G.sub = sub;
  try { return await fn(); } finally { /* la session suivante pose la sienne */ }
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  await roh("insert into auth.users (id, email) values ($1, 'ma1@w4.test')", [MA1]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@w4.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  for (const d of DISPO) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [DU[d], d + "@w4.test"]);
    await roh("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [DU[d], d + "@w4.test", d]);
  }
  // 27.10.2026 — les deux clés aux montants par personne (20261027040400/040500).
  WERTE["state:monatsabschluss"] = { "2026-09": { monat: "2026-09", status: "geschlossen",
    schnappschuss: { lohn: { brutto: 3200, jeMitarbeiter: [{ maId: "ma-1", netMin: 4800, brutto: 1700, auszahlung: 1650 }] } } } };
  WERTE["state:zeitbefunde"] = { "s:1|p:anna": { sid: "1", tag: "2026-10-20", person: { name: "Anna Muster", maId: "ma-1" },
    quellen: {}, korrekturen: [{ id: "k1", art: "abrechnung", minuten: 480, satzCentProStunde: 1800, abweichungCent: 900 }] } };
  for (const [k, v] of Object.entries(WERTE))
    await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);

  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  ({ kraftstoffRepository: KS } = await import("../../modules/kraftstoff/repository.js"));
  ({ notationRepository: NO } = await import("../../modules/notation/repository.js"));
  ({ fuhrparkRepository: FP } = await import("../../modules/fuhrpark/repository.js"));
  ({ verwaltungRepository: VW } = await import("../../modules/verwaltung/repository.js"));
  ({ eigeneUnterweisungen: EU } = await import("../../lib/eigene-unterweisungen.js"));
  ({ zeitbefundRepository: ZB } = await import("../../modules/zeitbefund/repository.js"));
  ({ abschlussRepository: AB } = await import("../../modules/abschluss/repository.js"));
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("W4 · smoke par profil (vrais repositories, RLS de PGlite)", () => {
  it("① chaque profil Dispo trouve ses quatre lectures pleines", async () => {
    for (const d of DISPO) {
      await als(DU[d], async () => {
        const lt = await KS.leitstand();
        expect(lt, d).toBeTruthy();
        expect(JSON.stringify(lt), `${d} Kraftstoff`).toMatch(/Bert Beispiel|ma-2/);
        const n = await NO.uebersicht();
        expect(n.stellungnahmen.length, `${d} Notation`).toBe(1);
        const f = await FP.uebersicht();
        expect(f.fahrzeuge.length, `${d} Fuhrpark`).toBe(2);
        expect(Object.keys(f.fuehrerscheine || {}).length, `${d} Führerscheine`).toBe(2);
        const v = await VW.uebersicht();
        expect(v.maDokumente.length, `${d} Verwaltung`).toBe(2);
      });
    }
  });

  it("② le Mitarbeiter lit sa part, et rien d'un collègue", async () => {
    await als(MA1, async () => {
      const k = await KS.uebersicht("ma-1");
      expect(k.anfragen.map((a) => a.id)).toEqual(["a1"]);
      expect(k.anfragen[0].transaktion && k.anfragen[0].transaktion.id).toBe("t1");
      expect(await KS.verbrauchRegeln()).toBeTruthy();
      const lt = await KS.leitstand();
      expect(JSON.stringify(lt)).not.toMatch(/Bert|ma-2/);
      expect((await NO.meineStellungnahmen("ma-1")).map((s) => [s.id, s.beantwortet])).toEqual([["s1", false]]);
      const f = await FP.uebersicht();
      expect(f.fahrzeuge.map((x) => x.kennzeichen)).toEqual(["K-AA 1", "K-AA 2"]);
      expect(Object.keys(f.fuehrerscheine)).toEqual(["ma-1"]);
      expect(f.versicherungen).toEqual([]);
      expect((await FP.liste()).length).toBe(2);
      const v = await VW.uebersicht();
      expect(v.maDokumente.map((x) => x.id)).toEqual(["d1"]);
      expect(v.urlaubKonto).toEqual({ "ma-1": { anspruch: 30 } });
      const uw = await EU("ma-1");
      expect(uw.ok).toBe(true);
      expect(uw.zeilen.map((z) => z.id).sort()).toEqual(["u1", "u3"]);
      expect(JSON.stringify([v, f])).not.toMatch(/Bert|ma-2/);
    });
  });

  it("③ ses gestes passent, et le reste de la maison reste intact", async () => {
    // notation-brett 07.11.2026 (20261107132500, N-2) : la proposition de ponctualité nomme SON check-in,
    // que le téléphone écrit d'abord (antraege#checkinBuchen) ; le banc le pose comme lui.
    await roh("insert into public.app_state (key, value, version) values ('state:sonstige_antraege', $1, 1) on conflict (key) do update set value = excluded.value",
      [JSON.stringify({ antraege: [], checkins: [{ id: "ci-1", mitarbeiterId: "ma-1", am: "2026-10-27T06:55:00Z", minuten: 0, stufe: "puenktlich" }] })]);
    await als(MA1, async () => {
      await KS.chatSenden({ transaktionId: "t1", von: "ma", name: "Anna Muster", text: "Beleg kommt" });
      await NO.stellungnahmeAntworten({ id: "s1", mitarbeiterId: "ma-1", text: "Stau auf der A3.", sprache: "de", wer: "Anna Muster" });
      await NO.puenktlichkeitBuchen({ mitarbeiterId: "ma-1", minutenVerspaetung: 0, refId: "ci-1", baustelle: "B-1", am: "2026-10-27" });
      await FP.fahrzeugAnfrageStellen({ maId: "ma-1", maName: "Anna Muster", grund: "Baustelle B-1", clientRequestId: "w4-fa" });
      await FP.panneMelden({ fahrzeugId: "f2", maId: "ma-1", maName: "Anna Muster", beschreibung: "Reifen platt", clientRequestId: "w4-pa" });
      await KS.belegEinreichen({ maId: "ma-1", transaktionId: "t1", dateiId: "file:w4-beleg", belegBetrag: 38 });
      await FP.protokollAnlegen({ fahrzeugId: "f1", maId: "ma-1", maName: "Anna Muster", art: "uebernahme", km: 1200, tank: "voll",
        zustand: "ok", bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "sig-a", selbstAbholung: true, wer: "Anna Muster" });
      await KS.einreichen({ maId: "ma-1", name: "Anna Muster", clientRequestId: "w4-ks", motiv: "baustelle", schichtInfo: { baustelle: "B-1" },
        betragVorschlag: 12.5, privatFahrzeug: true });
    });
    const k = await voll("state:fuelreq");
    expect(k.chats.map((c) => c.transaktionId)).toEqual(["t2", "t1"]);
    expect(k.anfragen.map((x) => [x.maId, x.status])).toEqual([["ma-1", "beleg_erhalten"], ["ma-2", "eingereicht"], ["ma-1", "eingereicht"]]);
    expect(k.anfragen[0].betragFreigegeben).toBe(40);
    expect(k.belege.map((x) => [x.transaktionId, x.status])).not.toContainEqual(["t1", "fehlt"]);
    expect(k.bewegungen.filter((x) => x.maId === "ma-2")).toEqual(WERTE["state:fuelreq"].bewegungen);
    expect(k.bewegungen.filter((x) => x.maId === "ma-1").map((x) => x.betrag)).toEqual([-2]);
    const n = await voll("state:notation");
    expect(n.stellungnahmen[0].antworten).toMatchObject({ "ma-2": { text: "Ich war da." }, "ma-1": { text: "Stau auf der A3." } });
    expect(n.stellungnahmen[0].status).toBe("erledigt");
    expect(n.stellungnahmen[0].text).toBe("intern");
    expect(n.bewertungEreignisse).toEqual(WERTE["state:notation"].bewertungEreignisse);
    expect(n.notenVorschlaege.map((x) => [x.mitarbeiterId, x.quelle, x.status, x.delta])).toEqual([["ma-1", "puenktlichkeit", "vorgeschlagen", 1]]);
    const f = await voll("state:fuhrpark");
    expect(f.fahrzeugAnfragen.map((a) => a.maId)).toEqual(["ma-1"]);
    expect(f.ereignisse.map((e) => [e.fahrzeugId, e.meldungMaId])).toEqual([["f2", "ma-1"]]);
    expect(f.versicherungen).toEqual(WERTE["state:fuhrpark"].versicherungen);
    expect(f.fuehrerscheine).toEqual(WERTE["state:fuhrpark"].fuehrerscheine);
    expect(f.fahrzeuge[0].mitarbeiterId).toBe("ma-1");   // Übernahme per QR
    expect(f.zuordnungen.map((z) => [z.mitarbeiterId, z.mitarbeiterName, !!z.bis])).toEqual([["ma-2", "Bert Beispiel", true], ["ma-1", "Anna Muster", false]]);
    expect(f.protokolle.map((x) => [x.maId, x.unterschriftId])).toEqual([["ma-2", "sig-b"], ["ma-1", "sig-a"]]);
  });
  // 27.10.2026 — les montants par personne : le statut du mois et les heures
  // pour tous, les montants pour lohn.betraege_lesen ; l'écriture entière d'un
  // écran non-paie (lecture-modification-écriture, comme zusatzSchreiben) ne
  // les perd pas.
  it("④ montants : statut et heures pour tous, € pour la paie ; l'écriture entière les garde", async () => {
    for (const sub of [MA1, DU.teamleiter, DU.einsatzleiter, DU.qm]) {
      await als(sub, async () => {
        expect(await AB.istGeschlossen("2026-09")).toBe(true);
        const m = await AB.list();
        expect(m["2026-09"].schnappschuss.lohn.jeMitarbeiter[0]).toEqual({ maId: "ma-1", netMin: 4800 });
        const z = await ZB.list();
        expect(z["s:1|p:anna"].korrekturen[0]).toEqual({ id: "k1", art: "abrechnung", minuten: 480 });
      });
    }
    for (const sub of [DU.lohn, DU.chefin, DU.master]) {
      await als(sub, async () => {
        expect((await AB.list())["2026-09"].schnappschuss.lohn.jeMitarbeiter[0].brutto).toBe(1700);
        expect((await ZB.list())["s:1|p:anna"].korrekturen[0].satzCentProStunde).toBe(1800);
      });
    }
    for (const sub of [DU.teamleiter, DU.einsatzleiter]) {
      await als(sub, async () => {
        const z = await S.sGet("state:zeitbefunde", {});
        await S.sSet("state:zeitbefunde", { ...z, "s:1|p:anna": { ...z["s:1|p:anna"], quellen: { praesenz: { wer: sub } } } });
      });
      const v = await voll("state:zeitbefunde");
      expect(v["s:1|p:anna"].quellen.praesenz).toEqual({ wer: sub });
      expect(v["s:1|p:anna"].korrekturen[0]).toMatchObject({ satzCentProStunde: 1800, abweichungCent: 900 });
    }
  });
  // 27.10.2026 — app:stammdaten (040750/040760) : le Mitarbeiter lit sa fiche
  // sans PIN, les collègues sans part personnelle ; son updMe (sSet du blob
  // entier) passe par la RPC et ne perd rien au serveur ; la Verwaltung lit sans PIN.
  it("⑤ stammdaten : lecture projetée, écriture entière sans perte", async () => {
    const sd = { dispoPin: "DP", rollen: { teamleiter: "RP" }, chefTel: "C",
      mitarbeiter: [{ id: "ma-1", name: "Anna Muster", email: "ma1@w4.test", tel: "1", pin: "P1", geburtstag: "1990-01-01" },
        { id: "ma-2", name: "Bert Beispiel", tel: "2", pin: "P2", geburtstag: "1991-01-01", notfallTel: "N2", start: "Weg 2" }] };
    await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(sd)]);
    await als(MA1, async () => {
      const v = await S.sGet("app:stammdaten", null);
      expect(v.dispoPin).toBeUndefined();
      expect(v.mitarbeiter[0]).toEqual({ id: "ma-1", name: "Anna Muster", email: "ma1@w4.test", tel: "1", geburtstag: "1990-01-01" });
      // r35 (20261029180600, E8) : un autre, hors de ses Schichten : {id, name} seulement.
      expect(v.mitarbeiter[1]).toEqual({ id: "ma-2", name: "Bert Beispiel" });
      await S.sSet("app:stammdaten", { ...v, mitarbeiter: v.mitarbeiter.map((m) => (m.id === "ma-1" ? { ...m, tel: "11" } : m)) });
    });
    const s = await voll("app:stammdaten");
    expect(s.mitarbeiter[0]).toMatchObject({ tel: "11", pin: "P1" });
    expect(s.mitarbeiter[1]).toEqual(sd.mitarbeiter[1]);
    expect(s.dispoPin).toBe("DP");
    await als(DU.verwaltung, async () => {
      const v = await S.sGet("app:stammdaten", null);
      expect(v.dispoPin).toBeUndefined();
      expect(v.mitarbeiter[1]).toMatchObject({ geburtstag: "1991-01-01", notfallTel: "N2", start: "Weg 2" });
      expect(v.mitarbeiter[1].pin).toBeUndefined();
    });
  });

  // 27.10.2026 — Rundgang H (Deploy-Agent, Staging) : la vue Abwesenheiten par profil, avec les
  // vrais repositories. Chacun des 16 voit le Urlaub d'un autre et son absence de maladie ;
  // le motif (detail, AU) pour personal.gesundheit_lesen seul, le « Krank » nommé aussi pour
  // la paie (lohn.betraege_lesen), le € du Vorschuss pour la paie seule. Avant le correctif,
  // l'absence « abwesend » sortait de la liste et du bandeau « Heute abwesend ».
  it("⑤b Abwesenheiten : chaque profil Dispo voit les absences des autres ; motif et € selon le droit ; le MA (r35) non", async () => {
    const GESUND = ["master", "chefin", "verwaltung", "teamleiter", "einsatzleiter"];
    const BETRAG = ["master", "chefin", "lohn"];
    const an = [
      { id: "u1", typ: "urlaub", name: "Bert Beispiel", maId: "ma-2", von: "2026-11-10", bis: "2026-11-14", status: "genehmigt" },
      { id: "k1", typ: "krank", name: "Bert Beispiel", maId: "ma-2", von: "2026-10-26", bis: "2026-10-28", status: "genehmigt",
        detail: "Rücken", fileId: "au-b" },
      { id: "v1", typ: "vorschuss", name: "Bert Beispiel", maId: "ma-2", status: "eingereicht", betrag: 300 }];
    await roh("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(an)]);
    const { abwesenheitsListe, heuteAbwesend } = await import("../../modules/abwesenheit/logic.js");
    const heute = new Date("2026-10-27T10:00:00Z");
    // r35 (20261029180600, E2) : le Mitarbeiter ne voit plus l'absence des autres
    // (hors Sakra de leur Block-Tag) — rien de Bert ici.
    await als(MA1, async () => { expect(await S.sGet("state:antraege", null)).toEqual([]); });
    for (const [rolle, sub] of DISPO.map((d) => [d, DU[d]])) {
      await als(sub, async () => {
        const v = await S.sGet("state:antraege", null);
        const l = abwesenheitsListe({ antraege: v || [], heute });
        expect(l.urlaub.map((a) => a.antragId), rolle).toEqual(["u1"]);
        const krankSichtbar = GESUND.includes(rolle) || BETRAG.includes(rolle);
        expect(l.krank.map((a) => a.antragId), rolle).toEqual(krankSichtbar ? ["k1"] : []);
        expect(l.abwesend.map((a) => a.antragId), rolle).toEqual(krankSichtbar ? [] : ["k1"]);
        expect(heuteAbwesend(l).map((h) => h.name), rolle).toEqual(["Bert Beispiel"]);
        const k = v.find((a) => a.id === "k1");
        expect(k.detail !== undefined || k.fileId !== undefined, rolle).toBe(GESUND.includes(rolle));
        expect(v.find((a) => a.id === "v1").betrag !== undefined, rolle).toBe(BETRAG.includes(rolle));
      });
    }
  });

  it("⑥ Anträge et finanzen : le MA ses demandes (r35 : plus l'absence des autres) ; sa demande passe sans perte", async () => {
    const an = [{ id: "a1", typ: "urlaub", name: "Anna Muster", von: "2026-11-02", status: "eingereicht", detail: "D1" },
      { id: "a2", typ: "krank", name: "Bert Beispiel", maId: "ma-2", von: "2026-10-22", status: "genehmigt", detail: "Rücken", fileId: "au-b" }];
    await roh("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(an)]);
    await roh("insert into public.app_state (key, value, version) values ('state:finanzen', '{\"einnahmen\":[1]}', 1) on conflict (key) do update set value = excluded.value, version = 1");
    await als(MA1, async () => {
      expect(await S.sGet("state:finanzen", null)).toBeNull();
      const v = await S.sGet("state:antraege", []);
      expect(v).toEqual([an[0]]);   // r35 (E2) : les siennes seulement
      await S.sSet("state:antraege", [...v, { id: "a3", typ: "urlaub", name: "Anna Muster", von: "2027-01-04", status: "eingereicht" }]);
    });
    const s = await voll("state:antraege");
    expect(s).toEqual([...an, { id: "a3", typ: "urlaub", name: "Anna Muster", von: "2027-01-04", status: "eingereicht" }]);
    await als(DU.qm, async () => {
      const v = await S.sGet("state:antraege", []);
      expect(v[1].detail).toBeUndefined();
      expect(v[0].detail).toBe("D1");
      expect(await S.sGet("state:finanzen", null)).toEqual({ einnahmen: [1] });
    });
  });

  // 27.10.2026 (Release 3.1, Befund A1) — les clés des lacunes
  // (20261027110000) : les chemins Dispo réels passent, un profil sans aucun
  // des domaines est refusé par la base, et le magasin reste intact.
  it("⑦ lacunes de la matrice : les chemins réels passent, kraftstoff est refusé", async () => {
    const { anschlaegeRepository: AN } = await import("../../modules/anschlaege/repository.js");
    const { materialRepository: MR } = await import("../../modules/material/repository.js");
    for (const k of ["state:material", "state:anschlaege", "state:anschlag_lesungen", "state:koordination"])
      await roh("insert into public.app_state (key, value, version) values ($1, '{}', 1) on conflict (key) do nothing", [k]);
    // Verwaltung, mitarbeiterEntfernt : fuhrpark et material (hors porte de ces domaines)
    // 27.10.2026 (3.2) : depuis Dokumente & Befähigungen, le Führerschein n'est plus
    // touché — il faut une période ouverte d'Anna pour que le geste écrive.
    const fp = await voll("state:fuhrpark");
    fp.zuordnungen = [...(fp.zuordnungen || []), { id: "z-r31", fahrzeugId: "f2", mitarbeiterId: "ma-1",
      mitarbeiterName: "Anna Muster", von: "2026-10-01T08:00:00Z", bis: null }];
    await roh("update public.app_state set value = $2, version = version + 1 where key = $1", ["state:fuhrpark", JSON.stringify(fp)]);
    const fVorher = JSON.stringify(await voll("state:fuhrpark"));
    await als(DU.verwaltung, async () => {
      await FP.mitarbeiterEntfernt("ma-1", "Verwaltung");
      await MR.mitarbeiterEntfernt("ma-1", "Verwaltung", "Anna Muster");
    });
    expect(JSON.stringify(await voll("state:fuhrpark"))).not.toBe(fVorher);
    expect((await voll("state:fuhrpark")).zuordnungen.find((z) => z.id === "z-r31").bis).toBeTruthy();
    // Durchführung → notation (teamleiter n'a pas « notation »)
    await als(DU.teamleiter, () => NO.bewertungEinmalig({ mitarbeiterId: "ma-2", quelle: "durchfuehrung", delta: -1,
      refTabelle: "r31", refId: "r31-1", notiz: "R3.1", erstelltVon: "Teamleiter" }));
    expect((await voll("state:notation")).bewertungEreignisse.map((e) => e.refId)).toContain("r31-1");
    // Schwarzes Brett : teamleiter publie, lnb accuse lecture
    await als(DU.teamleiter, () => AN.erstellen({ titel: "R3.1", text: "Lücken", zielgruppe: "alle", von: "Teamleiter",
      vonRolle: "teamleiter", clientRequestId: "r31-an" }));
    const an = await voll("state:anschlaege");
    const id = an.items.find((x) => x.titel === "R3.1").id;
    await als(DU.lnb, () => AN.alsGelesen({ id, leserId: "lnb", wann: "2026-10-27T10:00:00Z" }));
    expect(JSON.stringify(await voll("state:anschlag_lesungen"))).toMatch(/lnb/);
    // koordination : tous les profils — QM compris (coordination 27.10.2026 : Audit-Probe et Nachfassen
    // y posent des tâches, « QM behält seine QM-Aufgaben »)
    await als(DU.qm, async () => { await S.sSet("state:koordination", { todos: [{ id: "r31", titel: "R3.1" }] }); });
    expect((await voll("state:koordination")).todos[0].id).toBe("r31");
    // kraftstoff : aucun des domaines — la base refuse, rien ne bouge
    for (const k of ["state:material", "state:fuhrpark", "state:anschlaege", "state:notation"]) {
      const vorher = JSON.stringify(await voll(k));
      await als(DU.kraftstoff, async () => {
        try { await S.sSet(k, { boese: true }); } catch { /* refus : attendu */ }
      });
      expect(JSON.stringify(await voll(k)), k).toBe(vorher);
    }
  });
});
