// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-s — lot y6dp (A), point g — 20261108260960 :
//  le statut CHOISI d'un profil Dispo (Profil « Info » : Verfügbar, Auf der
//  Baustelle…). L'ÉCRITURE existait (dispo_status_setzen, 150050) ; la LECTURE
//  manquait (state:dispoprofiles fermée à un teamleiter / einsatzleiter) :
//  dispo_status_lesen() la donne aux membres de la Dispo. Ce banc verrouille
//  l'écriture existante ET la lecture neuve.
//  ① Tom choisit « Verfügbar », puis « Auf der Baustelle » jusqu'à une heure ; Eva le lit (dispo_status_lesen)
//  ② texte et emoji vides → statut retiré (le reste de l'entrée reste)
//  ③ un MA, un Testkonto, un compte désactivé ne posent rien ; personne ne pose celui d'un autre
//  ④ un MA, un Testkonto, un désactivé ne lisent rien ; statut expiré caché ; jamais d'e-mail
//  Mutants à la fin (chacun tué). Rouge sans 260960 (①, ④). Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, eins, code, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import { statusLesenVerstoesse, HUELLE, AUFRUFER } from "./_status-lesen-aufrufer.js";

export const STATUS_LESEN = "20261108260960_dispo_status_lesen.sql";

let db;
beforeAll(async () => {
  expect(migrationsListe()).toContain(STATUS_LESEN);
  db = await weltAufbauen();
}, 600_000);
afterAll(async () => { await db?.close(); });

const setzen = (wer, text, emoji = "", bis = null) =>
  als(db, wer, () => db.query("select public.dispo_status_setzen($1, $2, $3) r", [text, emoji, bis]).then((x) => x.rows[0].r, (e) => e.code));
const annuaire = async () => JSON.parse((await eins(db, "select value from public.app_state where key = 'state:dispoprofiles'")).value);
const lesen = (wer) => als(db, wer, async () => (await eins(db, "select public.dispo_status_lesen() r")).r);

describe("Profil « Info » : le statut choisi d'un profil Dispo", () => {
  it("① Tom choisit « Verfügbar », puis « Auf der Baustelle » jusqu'à une heure ; Eva le lit", async () => {
    expect(await setzen("tom", "Verfügbar", "🟢")).toEqual({ text: "Verfügbar", emoji: "🟢", bis: null });
    // L'échéance est relative à l'horloge du banc : une date figée devient
    // « expirée » à son heure, et le statut disparaît de la lecture (④ le veut).
    const bis = new Date(Math.floor(Date.now() / 1000) * 1000 + 3_600_000).toISOString();
    const s = await setzen("tom", "Auf der Baustelle", "🚧", bis);
    expect(s).toMatchObject({ text: "Auf der Baustelle", emoji: "🚧" });
    expect(Date.parse(s.bis)).toBe(Date.parse(bis));
    const l = await lesen("eva");
    expect(l).toEqual([{ id: KONTEN.tom.sub, wer: "Tom", status: { text: "Auf der Baustelle", emoji: "🚧", bis: s.bis } }]);
    expect(Object.keys(l[0]).sort()).toEqual(["id", "status", "wer"]);              // jamais un autre champ (B, accord 260960)
    expect(Object.keys(l[0].status).sort()).toEqual(["bis", "emoji", "text"]);
    // la clé brute reste fermée à Eva : seule la lecture étroite passe
    expect(await als(db, "eva", async () => (await eins(db, "select public.app_state_lesbar('state:dispoprofiles') l")).l)).toBe(false);
  });

  it("② texte et emoji vides → statut retiré ; l'entrée reste", async () => {
    expect(await setzen("tom", "  ", "")).toBe(null);
    const a = await annuaire();
    expect(a[KONTEN.tom.email]).toBeDefined();
    expect(a[KONTEN.tom.email].status).toBeUndefined();
    expect((await setzen("tom", "x".repeat(90))).text).toHaveLength(80);
  });

  it("③ MA, Testkonto, désactivé : 42501 ; Eva ne touche que SON entrée", async () => {
    for (const n of ["anna", "probe", "alt"]) expect(await setzen(n, "Verfügbar", "🟢")).toBe("42501");
    const avant = (await annuaire())[KONTEN.tom.email];
    await setzen("eva", "Im Büro", "☕");
    const a = await annuaire();
    expect(a[KONTEN.tom.email]).toEqual(avant);
    expect(a[KONTEN.eva.email].status.text).toBe("Im Büro");
    expect(await als(db, "anna", () => code(db.query("select public.dispo_status_setzen('x')")))).toBe("42501");
    expect(await eins(db, "select has_function_privilege('anon', 'public.dispo_status_setzen(text, text, timestamptz)', 'execute') n")).toEqual({ n: false });
  });

  it("⑤ viewAs (décision B a6ww 7) : seul ProfilPanel → kommServer.statusLesen, gardé par « if (nurLesen) return », lit dispo_status_lesen", async () => {
    const fs = (await import("../../../scripts/paie-garde.mjs")).gardeFsStreng((await import("node:fs")).default);   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
    const path = await import("node:path");
    const dateien = {};
    const parcourir = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") parcourir(f); }
      else if (/\.(jsx?|mjs)$/.test(e.name)) dateien[path.relative(process.cwd(), f).split(path.sep).join("/")] = fs.readFileSync(f, "utf8");
    } };
    parcourir(path.join(process.cwd(), "src"));
    expect(statusLesenVerstoesse(dateien)).toEqual([]);
  });

  it("⑤ le juge des appelants : gardé = vert ; non gardé, autre appelant, RPC hors enveloppe = rouge (mutants)", () => {
    const huelle = "export const kommServer = { statusLesen: () => leise(\"dispo_status_lesen\", {}) };";
    const gardé = `export function ProfilPanel({ nurLesen = false }) {
  useEffect(() => { if (nurLesen) return; let weg = false; kommServer.statusLesen().then(() => {}); return () => { weg = true; }; }, [nurLesen]);
  return null;
}`;
    expect(statusLesenVerstoesse({ [HUELLE]: huelle, [AUFRUFER]: gardé })).toEqual([]);
    // M1 l'appelant non gardé (la forme de KOMM avant sa garde) : rouge
    const ungeschuetzt = gardé.replace("if (nurLesen) return; ", "");
    expect(statusLesenVerstoesse({ [HUELLE]: huelle, [AUFRUFER]: ungeschuetzt })).toHaveLength(1);
    // M2 un autre appelant : rouge
    expect(statusLesenVerstoesse({ [HUELLE]: huelle, [AUFRUFER]: gardé, "src/modules/x/Andere.jsx": "useEffect(() => { kommServer.statusLesen(); }, []);" })).toHaveLength(1);
    // M3 la RPC appelée hors de l'enveloppe : rouge
    expect(statusLesenVerstoesse({ [HUELLE]: huelle, "src/lib/y.js": "rpc('dispo_status_lesen')" })).toHaveLength(1);
    // un commentaire qui nomme la RPC n'est pas un appel (le code KOMM en a deux) : vert
    expect(statusLesenVerstoesse({ [HUELLE]: huelle, [AUFRUFER]: "// API g : dispo_status_lesen d'abord\n/* dispo_status_lesen ([{ id, wer, status }]) */\n" + gardé })).toEqual([]);
    // M4 un appel hors de ProfilPanel dans le même fichier : rouge
    expect(statusLesenVerstoesse({ [HUELLE]: huelle, [AUFRUFER]: gardé + "\nfunction Autre() { useEffect(() => { if (nurLesen) return; kommServer.statusLesen(); }, []); }" })).toHaveLength(1);
  });

  it("④ MA, Testkonto, désactivé : null ; statut expiré caché ; jamais d'e-mail", async () => {
    for (const n of ["anna", "probe", "alt"]) expect(await lesen(n), n).toBe(null);
    expect(await setzen("tom", "Pause", "☕", "2020-01-01T00:00:00Z")).toMatchObject({ text: "Pause" });
    const l = await lesen("eva");
    expect(l.map((x) => x.wer)).toEqual(["Eva"]);                      // Tom : expiré ; Eva : « Im Büro »
    expect(JSON.stringify(await lesen("tom"))).not.toMatch(/@/);
    expect(await eins(db, "select has_function_privilege('anon', 'public.dispo_status_lesen()', 'execute') n")).toEqual({ n: false });
    await db.query("update public.app_state set value = 'kein json {' where key = 'state:dispoprofiles'");
    expect(await lesen("eva")).toEqual([]);
  });
});

async function mutant(alt, neu, wer, sql, p = []) {
  const def = (await eins(db, "select pg_get_functiondef('public.dispo_status_setzen(text, text, timestamptz)'::regprocedure) as d")).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try {
    await db.exec(def.replace(alt, neu));
    await db.query("savepoint g");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    let r = "ok";
    try { await db.query(sql, p); } catch (e) { r = e.code; await db.query("rollback to savepoint g"); }
    await db.exec("reset role");
    return r;
  } finally { await db.exec("rollback"); }
}

async function lesMutant(alt, neu, wer) {
  const def = (await eins(db, "select pg_get_functiondef('public.dispo_status_lesen()'::regprocedure) as d")).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try {
    await db.exec(def.replace(alt, neu));
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await eins(db, "select public.dispo_status_lesen() r")).r;
    await db.exec("reset role");
    return r;
  } finally { await db.exec("rollback"); }
}

// Entrées brutes de l'annuaire : la clé est l'e-mail, comme l'écrit dispo_status_setzen.
const annuaireSetzen = (eintraege) => db.query("update public.app_state set value = $1 where key = 'state:dispoprofiles'",
  [JSON.stringify(Object.fromEntries(eintraege.map(([n, st]) => [KONTEN[n].email, { email: KONTEN[n].email, id: KONTEN[n].sub, status: st }])))]);
const GUELTIG = { text: "Verfügbar", emoji: "🟢", bis: null };

describe("conditions C.aud-droits 9p9o", () => {
  it("g-liste-ma : l'entrée d'un profil Dispo inactif ou d'un Testkonto, au statut valable, ne sort pas", async () => {
    await annuaireSetzen([["alt", GUELTIG], ["probe", GUELTIG], ["anna", GUELTIG], ["eva", GUELTIG]]);
    expect((await lesen("eva")).map((x) => x.id)).toEqual([KONTEN.eva.sub]);
  });
  it("g-bis-illisible : bis = « demain » → caché", async () => {
    await annuaireSetzen([["eva", { text: "Im Büro", emoji: "☕", bis: "demain" }], ["tom", GUELTIG]]);
    expect((await lesen("eva")).map((x) => x.wer)).toEqual(["Tom"]);
  });
});

describe("mutants (chacun tué)", () => {
  it("L3 sans « membre actif de la Dispo » pour l'entrée : inactif, Testkonto et MA sortent", async () => {
    await annuaireSetzen([["alt", GUELTIG], ["probe", GUELTIG], ["anna", GUELTIG], ["eva", GUELTIG]]);
    const r = await lesMutant("       and public.dispo_gruppe_mitglied(p.id)\n", "\n", "eva");
    expect(r.map((x) => x.id).sort()).toEqual([KONTEN.alt.sub, KONTEN.probe.sub, KONTEN.anna.sub, KONTEN.eva.sub].sort());
  });
  it("L1 sans la porte : un MA lit les statuts de la Dispo", async () => {
    await db.query("update public.app_state set value = $1 where key = 'state:dispoprofiles'",
      [JSON.stringify({ [KONTEN.eva.email]: { email: KONTEN.eva.email, id: KONTEN.eva.sub, status: { text: "Im Büro", emoji: "☕", bis: null } } })]);
    expect(await lesMutant("if ich is null or not public.dispo_gruppe_mitglied(ich) then return null;", "if ich is null then return null;", "anna")).toHaveLength(1);
  });
  it("L2 sans l'échéance : un statut expiré reste affiché", async () => {
    await db.query("update public.app_state set value = $1 where key = 'state:dispoprofiles'",
      [JSON.stringify({ [KONTEN.tom.email]: { email: KONTEN.tom.email, id: KONTEN.tom.sub, status: { text: "Pause", emoji: "☕", bis: "2020-01-01T00:00:00Z" } } })]);
    expect(await lesen("eva")).toEqual([]);
    expect(await lesMutant("then public.dispo_status_bis_vorbei(e.v -> 'status' ->> 'bis') end) is false", "then false end) is false", "eva")).toHaveLength(1);
  });
  it("G2 sans la garde Testkonto : le compte de test pose un statut", async () => {
    expect(await mutant("and not public.ist_testkonto(p.email)", "", "probe", "select public.dispo_status_setzen('Verfügbar')")).toBe("ok");
  });
  it("G3 l'entrée d'un autre : Eva écrit dans celle de Tom", async () => {
    await db.exec("begin");
    try {
      const def = (await eins(db, "select pg_get_functiondef('public.dispo_status_setzen(text, text, timestamptz)'::regprocedure) as d")).d;
      expect(def).toContain("array[v_mail]");
      await db.exec(def.replace("v_eintrag := coalesce(v_wert -> v_mail,", `v_mail := '${KONTEN.tom.email}'; v_eintrag := coalesce(v_wert -> v_mail,`));
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.eva.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      await db.query("select public.dispo_status_setzen('gefälscht')");
      await db.exec("reset role");
      expect((await annuaire())[KONTEN.tom.email].status.text).toBe("gefälscht");
    } finally { await db.exec("rollback"); }
  });
});
