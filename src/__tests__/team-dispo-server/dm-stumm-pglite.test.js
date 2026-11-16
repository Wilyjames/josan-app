// ============================================================
//  08.11.2026 · B.k5 · Team DISPO, part serveur — point 6 (P2-9) : la sourdine des DM
//  (migration 20261108240100_team_dispo_dm_stumm.sql), sous un vrai Postgres (PGlite).
//  ① la table ne se lit ni ne s'écrit en direct (Dispo, MA, anon)
//  ② anon et Mitarbeiter n'appellent rien ; désactivé et Testkonto refusés
//  ③ partenaire : soi-même, un MA ou un compte hors Dispo → refusés, TOUS en 22023 (pas d'oracle)
//  ④ chacun lit SA sourdine seulement
//  ⑤ la cloche « dispo_nachricht » d'un DM (chemin réel : glocke_senden de
//     l'expéditeur) se TAIT chez le destinataire qui l'a mis en sourdine : la
//     ligne reste, lue et « poussée » (push_ergebnis 'stumm'), même réarmée ;
//     et l'expéditeur reçoit la MÊME réponse que sans sourdine (pas d'oracle,
//     remarque B.k7) — MUTANT DM_STUMM_MUTANT=1 (trigger ôté) : ⑤ tombe ;
//     MUTANT DM_STUMM_MUTANT=2 (l'ancien « return null ») : ⑤ tombe
//  ⑥ elle sonne chez les autres, et de nouveau quand la sourdine est levée
//  ⑦ la sourdine ne touche que CET expéditeur, que les DM (dm:) et que
//     dispo_nachricht : une cloche « dispo_erwaehnung » passe (P2-11)
//  ⑧ pas de DELETE : lever = stumm=false, la ligne reste ; la table dit sa classe
//  Tout INVENTÉ (monde team-t2k).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";

let db;
const setzen = (n, partner, stumm) => als(db, n, () => code(db.query("select public.dispo_dm_stumm_setzen($1, $2)", [partner, stumm])));
const lesen = (n) => als(db, n, async () => { try { return (await db.query("select public.dispo_dm_stumm_lesen() r")).rows[0].r; } catch (e) { return e.code; } });
let seq = 0;
/** L'expéditeur `von` sonne chez `an` par le chemin réel du client (glocke_senden). */
const senden = (von, an, id, typ, text) => als(db, von, async () => {
  try {
    return (await db.query("select public.glocke_senden($1::jsonb) r", [JSON.stringify([
      { id, an: "konto:" + KONTEN[an].sub, typ, prioritaet: "wichtig", titel: "Neue Nachricht von " + KONTEN[von].name.split(" ")[0], text },
    ])])).rows[0].r;
  } catch (e) { return e.code; }
});
let letzteAntwort = null;
const klingeln = async (von, an, { typ = "dispo_nachricht", quelle = null, text = "Im Dispo-Team öffnen, um sie zu lesen." } = {}) => {
  const id = quelle || "dm:m" + (++seq) + ":konto:" + KONTEN[an].sub;
  letzteAntwort = await senden(von, an, id, typ, text);
  return id;
};
const zeile = async (an, id) => (await db.query("select gelesen_am, push_gesendet_am, push_ergebnis from public.notifications where empfaenger_id = $1 and quelle_id = $2", [KONTEN[an].sub, id])).rows[0];
const ohneZeit = (a) => JSON.stringify(a, (k, v) => (/(_am|^id$|^ids$)/.test(k) ? undefined : v));
const angekommen = async (an, id) => Number((await eins(db, "select count(*)::int n from public.notifications where empfaenger_id = $1 and quelle_id = $2", [KONTEN[an].sub, id])).n);

beforeAll(async () => {
  db = await weltAufbauen();
  if (process.env.DM_STUMM_MUTANT === "1") {   // ROUGE prouvé : sans le trigger, ⑤ doit tomber
    await db.exec("drop trigger if exists trg_05_dispo_dm_stumm on public.notifications");
  }
  if (process.env.DM_STUMM_MUTANT === "2") {   // ROUGE prouvé : l'ancien « return null » (oracle), ⑤ doit tomber
    const src = (await eins(db, "select pg_get_functiondef('public.dispo_dm_stumm_glocke()'::regprocedure) as d")).d;
    await db.exec(src.replace("new.gelesen_am       := coalesce(new.gelesen_am, now());", "return null;"));
  }
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("dispo_dm_stumm · la sourdine d'une conversation privée", () => {
  it("① la table ne se lit ni ne s'écrit en direct", async () => {
    for (const n of ["tom", "anna", null]) {
      const r = await als(db, n, async () => { try { return (await db.query("select * from public.dispo_dm_stumm")).rows; } catch (e) { return e.code; } });
      expect(r === "42501" || (Array.isArray(r) && r.length === 0), String(n)).toBe(true);
      expect(await als(db, n, () => code(db.query("insert into public.dispo_dm_stumm (profil, partner) values ($1, $2)", [KONTEN.tom.sub, KONTEN.eva.sub]))), n).toBe("42501");
    }
  });

  it("② anon et Mitarbeiter n'appellent rien ; désactivé et Testkonto refusés", async () => {
    expect(await setzen(null, KONTEN.eva.sub, true)).toBe("42501");
    for (const n of ["anna", "alt", "probe"]) expect(await setzen(n, KONTEN.eva.sub, true), n).toBe("42501");
    expect(await lesen("anna")).toBe("42501");
  });

  it("③ partenaire : soi-même, un Mitarbeiter, un compte désactivé ou un Testkonto → refusés", async () => {
    expect(await setzen("tom", KONTEN.tom.sub, true)).toBe("22023");
    for (const p of ["anna", "alt", "probe"]) expect(await setzen("tom", KONTEN[p].sub, true), p).toBe("22023");   // même réponse que soi-même : pas d'oracle
    expect(await setzen("tom", null, true)).toBe("22023");
  });

  it("④ chacun lit SA sourdine seulement", async () => {
    expect(await setzen("tom", KONTEN.eva.sub, true)).toBe("ok");
    expect(await lesen("tom")).toEqual([{ partner: KONTEN.eva.sub, stumm: true }]);
    expect(await lesen("eva")).toEqual([]);
  });

  it("⑤ la cloche d'un DM d'Eva se TAIT chez Tom, qui l'a mise en sourdine (chemin réel), sans oracle", async () => {
    expect(await setzen("tom", KONTEN.eva.sub, false)).toBe("ok");   // témoin : la même paire, sourdine levée
    await klingeln("eva", "tom");
    const offen = letzteAntwort;
    expect(await setzen("tom", KONTEN.eva.sub, true)).toBe("ok");
    const id = await klingeln("eva", "tom");
    const stumm = letzteAntwort;
    expect(typeof stumm, "réponse de glocke_senden").toBe("object");
    expect(ohneZeit(stumm), "l'expéditeur reçoit la même réponse, coupé ou non").toBe(ohneZeit(offen));
    expect(await angekommen("tom", id)).toBe(1);
    const z = await zeile("tom", id);
    expect(z.gelesen_am, "ne compte pas comme non lue").not.toBeNull();
    expect(z.push_gesendet_am, "l'horloge des push ne la prend pas").not.toBeNull();
    expect(z.push_ergebnis).toBe("stumm");
    // réarmée par un renvoi au texte changé (conflit de glocke_senden) : toujours muette
    await klingeln("eva", "tom", { quelle: id, text: "Im Dispo-Team öffnen (2)." });
    expect((await zeile("tom", id)).push_ergebnis).toBe("stumm");
    expect((await zeile("tom", id)).gelesen_am).not.toBeNull();
  });

  it("⑥ elle sonne chez les autres, et de nouveau chez Tom une fois la sourdine levée", async () => {
    const e = await klingeln("tom", "eva");
    expect(await angekommen("eva", e)).toBe(1);   // Eva n'a rien coupé
    expect(await zeile("eva", e)).toMatchObject({ gelesen_am: null, push_gesendet_am: null, push_ergebnis: null });
    expect(await setzen("tom", KONTEN.eva.sub, false)).toBe("ok");
    const t = await klingeln("eva", "tom");
    expect(await zeile("tom", t)).toMatchObject({ gelesen_am: null, push_gesendet_am: null, push_ergebnis: null });
    expect(await setzen("tom", KONTEN.eva.sub, true)).toBe("ok");
  });

  it("⑦ seuls les DM et le typ dispo_nachricht se taisent : l'Erwähnung passe", async () => {
    const erw = await klingeln("eva", "tom", { typ: "dispo_erwaehnung", quelle: "dm:m-erw:erw:konto:" + KONTEN.tom.sub });
    expect((await zeile("tom", erw)).push_ergebnis).toBeNull();
    const dg = await klingeln("eva", "tom", { quelle: "dg:g1:konto:" + KONTEN.tom.sub });   // pas un DM
    expect((await zeile("tom", dg)).push_ergebnis).toBeNull();
  });

  it("⑧ pas de DELETE : la ligne reste quand on lève ; la table dit sa classe", async () => {
    expect(await setzen("tom", KONTEN.eva.sub, false)).toBe("ok");
    expect(Number((await eins(db, "select count(*)::int n from public.dispo_dm_stumm where profil = $1", [KONTEN.tom.sub])).n)).toBe(1);
    expect(await lesen("tom")).toEqual([]);
    // la ligne EXISTE, et pourtant aucun compte ne la lit en direct (RLS sans policy)
    for (const n of ["tom", "eva", "anna"]) {
      const r = await als(db, n, async () => { try { return (await db.query("select * from public.dispo_dm_stumm")).rows; } catch (e) { return e.code; } });
      expect(r === "42501" || (Array.isArray(r) && r.length === 0), n).toBe(true);
    }
    expect((await eins(db, "select klasse from public.tabellen_klassen where tabelle = 'dispo_dm_stumm'")).klasse).toBe("betrieb");
    const fn = (await eins(db, "select string_agg(p.proname, ',') f from pg_proc p where p.proname like 'dispo_dm_stumm%' and has_function_privilege('anon', p.oid, 'execute')")).f;
    expect(fn).toBeNull();
  });
});
