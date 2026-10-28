// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — 20261029160600 : le nombre du badge
//  « Postfach », compté au serveur, est CELUI du client.
//   ① sur un catalogue varié (pflicht vrai/faux/texte/nombre/objet,
//     quittances avec et sans motif, feld ou label seuls, entrées nulles ou
//     non-objets, zuErgaenzen absent ou non-liste, fiches non-objets), le
//     nombre SQL = `lies()` + `offenePflicht(d).length > 0` ;
//   ② la RLS de l'appelant : pour chaque compte, le nombre = celui que son
//     client compterait sur la ligne qu'IL lit ; une ligne qu'il ne lit pas
//     → NULL (le client compte alors comme avant) ;
//   ③ ligne absente → NULL ; liste invalide (pas une liste) → 0.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { normDokument, offenePflicht } from "../../lib/dokument/objekt.js";

const U = { master: "00000000-0000-4000-8000-0000034f0001", ma: "00000000-0000-4000-8000-0000034f0003" };
let db;
const als = async (sub, sql, p = []) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(sql, p)).rows; } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const admin = async (sql, p = []) => (await db.query(sql, p)).rows;
const legen = (liste) => admin("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(liste)]);
const zaehlen = async (sub) => (await als(sub, "select public.dokumente_offene_pflicht_zaehlen() r"))[0].r;
const imClient = (liste) => liste.map(normDokument).filter(Boolean).filter((d) => offenePflicht(d).length > 0).length;

const dok = (id, zuErgaenzen) => ({ id, vorlage: "V", version: 1, ...(zuErgaenzen === undefined ? {} : { zuErgaenzen }) });
const KATALOG = [
  dok("a", [{ feld: "kunde", label: "Kunde", pflicht: true }]),
  dok("b", [{ feld: "kunde", pflicht: false }]),
  dok("c", [{ feld: "kunde", pflicht: true, quittung: { von: "LNM", motiv: "liegt vor" } }]),
  dok("d", [{ feld: "kunde", pflicht: true, quittung: { von: "LNM", motiv: "   " } }]),
  dok("e", [{ feld: "kunde", pflicht: true, quittung: "ja" }]),
  dok("f", [{ feld: "", label: "", pflicht: true }]),
  dok("g", [{ label: "Nur Label", pflicht: "ja" }]),
  dok("h", [{ feld: "x", pflicht: "" }]),
  dok("i", [{ feld: "x", pflicht: 0 }]),
  dok("j", [{ feld: "x", pflicht: 2 }]),
  dok("k", [{ feld: "x", pflicht: {} }]),
  dok("l", [null, "text", 3, { feld: "  ", label: " " }]),
  dok("m", [{ feld: "x", pflicht: null }, { feld: "y", pflicht: true }]),
  dok("n", "keine Liste"),
  dok("o"),
  dok("p", []),
  dok("q", [{ feld: "x", pflicht: true, quittung: { motiv: 0 } }]),
  dok("r", [{ feld: 7, pflicht: true }]),
  dok("s", [{ feld: "x", pflicht: true, quittung: { motiv: null } }]),
  null, "fiche", 42,
];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await admin("insert into auth.users (id, email) values ($1, 'master@r34z.test'), ($2, 'ma@r34z.test')", [U.master, U.ma]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'master@r34z.test', 'disposition', 'master')", [U.master]);
  await admin("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@r34z.test', 'mitarbeiter', 'ma-r34z', 'Anna Muster')", [U.ma]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("20261029160600 · dokumente_offene_pflicht_zaehlen", () => {
  it("③ ligne absente → NULL", async () => {
    await admin("delete from public.app_state where key = 'state:dokumente'");
    expect(await zaehlen(U.master)).toBeNull();
  });

  it("① le nombre du serveur = celui du client, cas par cas et en tout", async () => {
    const erwartet = imClient(KATALOG);
    expect(erwartet).toBeGreaterThan(3);
    await legen(KATALOG);
    expect((await zaehlen(U.master)).n).toBe(erwartet);
    for (const d of KATALOG) {
      await legen([d]);
      expect((await zaehlen(U.master)).n, JSON.stringify(d)).toBe(imClient([d]));
    }
    await legen({ keine: "Liste" });
    expect((await zaehlen(U.master)).n).toBe(0);
  });

  it("② RLS : chaque compte compte ce qu'il lit ; sans ligne lisible → NULL", async () => {
    await legen(KATALOG);
    for (const sub of [U.master, U.ma]) {
      const zeile = await als(sub, "select value from public.app_state where key = 'state:dokumente'");
      const r = await zaehlen(sub);
      if (!zeile.length) { expect(r, sub).toBeNull(); continue; }
      expect(r, sub).toMatchObject({ n: imClient(JSON.parse(zeile[0].value)) });
      expect(r.version).toBeGreaterThan(0);
    }
    // SECURITY INVOKER : la fonction ne lit que ce que la RLS de app_state livre
    // (app_state_lesbar — `state:dokumente` est lisible de tout compte connecté).
    const def = await admin("select prosecdef from pg_proc where proname = 'dokumente_offene_pflicht_zaehlen'");
    expect(def[0].prosecdef).toBe(false);
  });
});
