// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-s — lot y6dp (A), point b — 20261108260700 :
//  team_reaktion_* accepte le fil « Alle Mitarbeiter » (clé 'team:alle'),
//  sous un vrai Postgres (PGlite), monde team-chat-t2.
//  ① Dispo et MA réagissent à un message Alle ; une seule par personne ; lesen compte
//  ② retirer = emoji null (la ligne reste, aucun DELETE) ; lesen l'ignore
//  ③ message absent ou retiré → 22023 ; emoji hors liste → 22023
//  ⑤ la liste des emojis permis : les sept, ✅ compris (fonction et CHECK), sur les deux fils
//  ④ non-membres → 42501 ; chat:konv inchangé ; une autre clé reste refusée
//  Mutants à la fin (chacun tué). Rouge sans 260700. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, eins, B0, KONTEN } from "../team-chat-t2/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const REAK = "20261108260700_team_reaktion_alle.sql";
let db;
const A = "team:alle";
beforeAll(async () => {
  expect(migrationsListe()).toContain(REAK);
  db = await weltAufbauen();
  for (const [wer, id, t] of [["chefin", "r-1", "Betriebsversammlung Freitag"], ["ma", "r-2", "Danke!"], ["ma", "r-weg", "falsch"]])
    await als(db, wer, () => db.query("select public.team_alle_senden($1, $2)", [id, t]));
  await als(db, "ma", () => db.query("select public.team_alle_zurueckziehen('r-weg')"));
}, 600000);
afterAll(async () => { await db?.close(); });

const setzen = (wer, k, n, e) => als(db, wer, () => code(db.query("select public.team_reaktion_setzen($1, $2, $3)", [k, n, e])));
const lesen = (wer, k = A) => als(db, wer, () => db.query("select * from public.team_reaktionen_lesen($1)", [k]).then((x) => x.rows, (e) => e.code));

describe("réactions sur le fil Alle", () => {
  it("① Dispo et MA réagissent ; une seule par personne ; lesen compte et dit « meine »", async () => {
    expect(await setzen("ma", A, "r-1", "👍")).toBe("ok");
    expect(await setzen("ma2", A, "r-1", "👍")).toBe("ok");
    expect(await setzen("einsatzleiter", A, "r-1", "❤️")).toBe("ok");
    expect(await setzen("ma2", A, "r-1", "❤️")).toBe("ok");                 // remplace
    const r = await lesen("ma");
    expect(r.map((x) => [x.nachricht_id, x.emoji, x.anzahl, x.meine])).toEqual([["r-1", "👍", 1, true], ["r-1", "❤️", 2, false]]);
    expect(await eins(db, "select count(*)::int n from public.team_reaktionen where schluessel = 'team:alle'")).toEqual({ n: 3 });
  });

  it("② retirer = emoji null, la ligne reste ; lesen l'ignore ; on peut réagir de nouveau", async () => {
    expect(await setzen("ma", A, "r-1", null)).toBe("ok");
    expect(await eins(db, "select emoji from public.team_reaktionen where schluessel = 'team:alle' and profil = $1", [KONTEN.ma.sub])).toEqual({ emoji: null });
    expect((await lesen("ma")).map((x) => x.emoji)).toEqual(["❤️"]);
    expect(await setzen("ma", A, "r-1", "🙏")).toBe("ok");
    expect((await lesen("ma")).find((x) => x.emoji === "🙏")).toMatchObject({ anzahl: 1, meine: true });
  });

  it("③ message absent ou retiré → 22023 ; emoji libre → 22023 ; la réaction d'un message retiré disparaît", async () => {
    expect(await setzen("ma", A, "gibts-nicht", "👍")).toBe("22023");
    expect(await setzen("ma2", A, "r-weg", "👍")).toBe("22023");
    expect(await setzen("ma", A, "r-2", "🔥")).toBe("22023");
    expect(await setzen("chefin", A, "r-2", "😂")).toBe("ok");
    expect(await als(db, "ma", () => db.query("select public.team_alle_zurueckziehen('r-2')"))).toBeTruthy();
    expect((await lesen("chefin")).some((x) => x.nachricht_id === "r-2")).toBe(false);
  });

  it("④ non-membres → 42501 ; anon jamais ; chat:konv inchangé ; une autre clé reste refusée", async () => {
    for (const n of ["ma_weg", "test", "ma_test"]) {
      expect(await setzen(n, A, "r-1", "👍")).toBe("42501");
      expect(await lesen(n)).toBe("42501");
    }
    expect(await setzen("ma", "team:andere", "r-1", "👍")).toBe("22023");
    expect(await setzen("ma", "chat:konv:" + B0, "m0", "👍")).toBe("ok");          // Anna est planifiée sur B0
    expect(await setzen("ma", "chat:konv:" + B0, "m0", null)).toBe("ok");
    expect(await eins(db, "select count(*)::int n from public.team_reaktionen where schluessel = $1", ["chat:konv:" + B0])).toEqual({ n: 0 });
    expect(await eins(db, `select has_function_privilege('anon', 'public.team_reaktion_setzen(text, text, text)', 'execute') s,
      has_function_privilege('anon', 'public.team_reaktionen_lesen(text)', 'execute') l`)).toEqual({ s: false, l: false });
    expect(await code(db.query("insert into public.team_reaktionen (schluessel, nachricht_id, profil, emoji) values ('team:x', 'r-1', $1, '👍')", [KONTEN.ma.sub]))).toBe("23514");
  });

  // ⑤ (A, 08.11.2026) : ✅ s'ajoute aux emojis permis — la fonction ET la CHECK de table, sur les deux fils.
  // Contre-preuve : sur 0167b28ad0 (six emojis), ✅ rend 22023.
  it("⑤ la liste des emojis permis : exactement les sept, ✅ compris ; un sosie reste refusé", async () => {
    const SIEBEN = ["👍", "❤️", "😂", "😮", "😢", "🙏", "✅"];
    const def = (await eins(db, "select pg_get_constraintdef(oid) d from pg_constraint where conname = 'team_reaktionen_emoji_check'")).d;
    expect([...def.matchAll(/'([^']*)'::text/g)].map((m) => m[1]).sort()).toEqual([...SIEBEN].sort());
    for (const e of SIEBEN) {
      expect([e, await setzen("ma", A, "r-1", e)]).toEqual([e, "ok"]);
      expect(await eins(db, "select emoji from public.team_reaktionen where schluessel = $1 and nachricht_id = 'r-1' and profil = $2", [A, KONTEN.ma.sub])).toEqual({ emoji: e });
    }
    expect((await lesen("ma")).find((x) => x.emoji === "✅")).toMatchObject({ nachricht_id: "r-1", meine: true });
    for (const e of ["✔️", "✔", "☑️", "✅✅", "✅️"]) expect([e, await setzen("ma", A, "r-1", e)]).toEqual([e, "22023"]);
    expect(await setzen("ma", "chat:konv:" + B0, "m0", "✅")).toBe("ok");
    expect(await setzen("ma", "chat:konv:" + B0, "m0", null)).toBe("ok");
    expect(await setzen("ma", A, "r-1", "🙏")).toBe("ok");   // l'état d'avant ⑤ (②) pour la suite
  });
});

// alt/neu : une chaîne, ou une liste de paires (mutant à plusieurs remplacements).
const mutant = async (fn, alt, neu, wer, sql, p) => {
  let def = (await eins(db, `select pg_get_functiondef('${fn}'::regprocedure) as d`)).d;
  for (const [a, n] of Array.isArray(alt) ? alt : [[alt, neu]]) { expect(def).toContain(a); def = def.replace(a, n); }
  await db.exec("begin");
  try {
    await db.exec(def);
    await db.query("savepoint g");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    let r;
    try { r = (await db.query(sql, p)).rows; } catch (e) { r = e.code; await db.query("rollback to savepoint g"); }
    await db.exec("reset role");
    return r;
  } finally { await db.exec("rollback"); }
};

describe("mutants (chacun tué)", () => {
  // R1/R4 : la porte du fil (team_alle_mitglied) double celle de 203100 (mêmes règles) ; on retire les deux.
  it("R1 sans les portes : un compte de test MA lit les réactions Alle", async () => {
    expect(await mutant("public.team_reaktionen_lesen(text)", [["if ich is null or not (public.team_dispo_konto(ich) or public.team_ma_konto(ich)) then", "if ich is null then"],
      ["if not public.team_alle_mitglied(ich) then raise", "if false then raise"]], null,
      "ma_test", "select * from public.team_reaktionen_lesen('team:alle')")).not.toBe("42501");
  });
  it("R2 sans « non retiré » : on réagit à un message retiré", async () => {
    expect(await mutant("public.team_reaktion_nachricht_da(text, text)", "a.id = p_nachricht and a.zurueckgezogen_am is null", "a.id = p_nachricht",
      "ma2", "select public.team_reaktion_setzen('team:alle', 'r-weg', '👍')")).toEqual([{ team_reaktion_setzen: "" }]);
  });
  it("R3 sans le filtre emoji null : la réaction retirée compte encore", async () => {
    await setzen("ma2", A, "r-1", null);
    const r = await mutant("public.team_reaktionen_lesen(text)", "and r.emoji is not null", "",
      "ma", "select * from public.team_reaktionen_lesen('team:alle')");
    expect(r.some((x) => x.emoji === null)).toBe(true);
  });
  it("R4 sans les portes d'écriture : un compte de test MA réagit", async () => {
    expect(await mutant("public.team_reaktion_setzen(text, text, text)", [["if ich is null or not (public.team_dispo_konto(ich) or public.team_ma_konto(ich)) then", "if ich is null then"],
      ["if not public.team_alle_mitglied(ich) then raise", "if false then raise"]], null,
      "ma_test", "select public.team_reaktion_setzen('team:alle', 'r-1', '👍')")).not.toBe("42501");
  });
});
