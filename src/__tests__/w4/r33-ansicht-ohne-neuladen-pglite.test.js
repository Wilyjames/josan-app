// ============================================================
//  R3.3 · PERF P5a (27.10.2026) — UN CHANGEMENT DE VUE NE RETÉLÉCHARGE PAS
//  CE QUI N'A PAS BOUGÉ.
//  Production 3.2.1 (master) : chaque vue relisait 0,8 à 2,9 Mo. supabase.js
//  réel + storage.js réel contre la porte PostgREST jouée dans PGlite :
//   ① relire une grande clé inchangée : la requête part (même aller-retour,
//     même RLS) mais ne rend AUCUNE ligne ; la valeur et la version rendues
//     sont celles d'avant (ROUGE SANS LE CORRECTIF : la ligne revient) ;
//   ② un autre l'a écrite : la relecture rend la nouvelle valeur ;
//   ③ notre propre écriture devient la valeur connue : relire = 0 ligne, et le
//     CAS suivant part sur la bonne version ;
//   ④ une petite clé n'entre pas au tampon (rien à gagner) ;
//   ⑤ le tampon vidé (changement de compte) : la lecture redevient entière.
//   ⑥ trois lectures SIMULTANÉES de la même clé (staging : state:dokumente
//     4× au démarrage) : UNE requête ; une écriture coupe le partage ; un
//     appelant qui abandonne ne coupe pas les autres.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "./_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("./_pglite-rest.js")).supabaseModul());

const MASTER = "00000000-0000-4000-8000-0000033f0001";
const GROSS = "state:p5a-gross";
const KLEIN = "state:p5a-klein";
const gross = (i) => Array.from({ length: 200 }, (_, j) => ({ id: "e" + j, text: "Eintrag " + j + " · " + i }));
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); return (await G.db.query(text, p)).rows; };

let S, SB;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'master@r33.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'master@r33.test', 'disposition', 'master')", [MASTER]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1), ($3, '[1]', 1)", [GROSS, JSON.stringify(gross(0)), KLEIN]);
  // ZUG5 (04.11.2026) : S1 E1 (20261103180000 + 180290 EIN, banc s1-rls-fermer « zz:unbekannt » : DROLES) — un profil
  // Dispo, master compris, n'écrit plus une clé sans ligne de matrice / lacune / Ergänzung. Les deux clés du banc sont
  // inventées : elles reçoivent leur ligne d'Ergänzung, comme une clé qu'un écran écrit (le banc mesure le tampon de lecture).
  await roh("insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values ('state:p5a-*', 'config.write', 'banc r33') on conflict (muster) do nothing");
  G.sub = MASTER;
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
  SB = await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

// Ce qu'a rendu la dernière lecture app_state (nombre de lignes).
const letzteZeilen = () => { const l = G.protokoll.filter((p) => p.tabelle === "app_state" && p.op === "select"); return l.length ? l[l.length - 1].zeilen : null; };

describe("R3.3 P5a · relire sans retélécharger", () => {
  it("① grande clé inchangée : 0 ligne rendue, même valeur, même version", async () => {
    const a = await S.sGet(GROSS, []);
    expect(a).toEqual(gross(0));
    expect(letzteZeilen()).toBe(1);
    const v = S.gelesenVersion(GROSS);
    G.protokoll.length = 0;
    const b = await S.sGet(GROSS, []);
    expect(G.protokoll.filter((p) => p.tabelle === "app_state")).toHaveLength(1);   // l'aller-retour reste : le serveur juge
    expect(letzteZeilen(), "la valeur n'est pas retéléchargée").toBe(0);
    expect(b).toEqual(gross(0));
    expect(b).not.toBe(a);                                                        // une copie fraîche à chaque lecture
    expect(S.gelesenVersion(GROSS)).toEqual(v);
  });

  it("② un autre l'a écrite : la relecture rend la nouvelle valeur", async () => {
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(gross(1)), GROSS]);
    G.protokoll.length = 0;
    expect(await S.sGet(GROSS, [])).toEqual(gross(1));
    expect(letzteZeilen()).toBe(1);
    G.protokoll.length = 0;
    expect(await S.sGet(GROSS, [])).toEqual(gross(1));
    expect(letzteZeilen()).toBe(0);
  });

  it("③ notre écriture devient la valeur connue ; le CAS suivant part sur la bonne version", async () => {
    await S.sSet(GROSS, gross(2));
    G.protokoll.length = 0;
    expect(await S.sGet(GROSS, [])).toEqual(gross(2));
    expect(letzteZeilen()).toBe(0);
    await S.sSet(GROSS, gross(3));
    const z = (await roh("select value, version from public.app_state where key = $1", [GROSS]))[0];
    expect(JSON.parse(z.value)).toEqual(gross(3));
  });

  it("④ une petite clé n'entre pas au tampon", async () => {
    await S.sGet(KLEIN, []);
    G.protokoll.length = 0;
    expect(await S.sGet(KLEIN, [])).toEqual([1]);
    expect(letzteZeilen()).toBe(1);
  });

  it("⑤ le tampon est celui de l'hôte : vidé, la lecture redevient entière", async () => {
    SB.supabaseSpeicher._lesePufferFuerBank();
    G.protokoll.length = 0;
    expect(await S.sGet(GROSS, [])).toEqual(gross(3));
    expect(letzteZeilen()).toBe(1);
  });

  it("⑥ lectures simultanées : une requête ; l'écriture coupe le partage ; l'abandon d'un seul ne coupe rien", async () => {
    SB.supabaseSpeicher._lesePufferFuerBank();
    await ruhe();
    G.protokoll.length = 0;
    const [a, b, c] = await Promise.all([S.sGet(GROSS, []), S.sGet(GROSS, []), S.sGet(GROSS, [])]);
    expect(G.protokoll.filter((p) => p.tabelle === "app_state" && p.op === "select")).toHaveLength(1);
    expect(a).toEqual(gross(3)); expect(b).toEqual(a); expect(c).toEqual(a);
    expect(b).not.toBe(a);
    // une lecture partie AVANT notre écriture ne sert pas celle d'après
    SB.supabaseSpeicher._lesePufferFuerBank();
    G.protokoll.length = 0;
    const vorher = S.sGet(GROSS, []);
    await S.sSet(GROSS, gross(4));
    const nachher = await S.sGet(GROSS, []);
    await vorher;
    expect(nachher).toEqual(gross(4));
    // un appelant abandonne : l'autre reçoit sa réponse
    SB.supabaseSpeicher._lesePufferFuerBank();
    const ab = new AbortController();
    const eins = SB.supabaseSpeicher.get(GROSS, true, { signal: ab.signal });
    const zwei = SB.supabaseSpeicher.get(GROSS, true, { signal: new AbortController().signal });
    ab.abort();
    await expect(eins).rejects.toThrow(/abgebrochen/);
    expect(JSON.parse((await zwei).value)).toEqual(gross(4));
  });
});
