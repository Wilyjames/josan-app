// ============================================================
//  LOT L · 1 (11.11.2026) — deux politiques RLS comparaient la table des
//  destinataires à elle-même (capture de nom, 20260912160000) :
//   · sakra_kanal_nachrichten : tout Mitarbeiter lisait les messages adressés
//     nommément à d'autres ;
//   · ln_anfrage_mahnungen : le destinataire d'UNE demande lisait les relances
//     de TOUTES.
//  20261111111000 nomme la colonne de la ligne jugée. Monde inventé (PGlite).
//  Derrière l'interrupteur read_from.rls_namensfang_fest (AUS par défaut =
//  la règle d'avant) : ⓪ AUS = comme avant ; ①–⑥ EIN.
//  `LOTL_OHNE=1` : sans la migration, ① ② ③ sont rouges.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, MA, schalter } from "./_welt.js";

const MIGRATION = "20261111111000_lot_l_rls_namensfang_sakra_kanal_ln_mahnungen.sql";
const N = { alle: "00000000-0000-4000-8000-00001111a001", ben: "00000000-0000-4000-8000-00001111a002", anna: "00000000-0000-4000-8000-00001111a003" };
const A = { anna: "00000000-0000-4000-8000-00001111b001", ben: "00000000-0000-4000-8000-00001111b002" };
let db;
const spalte = (wer, sql) => als(db, wer, () => db.query(sql)).then((r) => r.rows.map((x) => x.k).sort());

beforeAll(async () => {
  db = await welt([MIGRATION]);
  for (const [k, id] of Object.entries(N)) {
    await db.query("insert into public.sakra_kanal_nachrichten (id, von_name, typ, text) values ($1, 'Büro', 'nachricht', $2)", [id, "an " + k]);
  }
  await db.query("insert into public.sakra_kanal_empfaenger (nachricht_id, mitarbeiter_id, name) values ($1, $2, 'Ben Bauer'), ($3, $4, 'Anna Arndt')", [N.ben, MA.ben, N.anna, MA.anna]);
  await db.query("insert into public.sakra_kanal_dateien (nachricht_id, dateiname, datei_key) values ($1, 'abmahnung-ben.pdf', 'file:bank-l1')", [N.ben]);
  for (const [k, id] of Object.entries(A)) {
    await db.query("insert into public.ln_anfragen (id, kasten_key) values ($1, $2)", [id, "kasten-" + k]);
    await db.query("insert into public.ln_anfrage_empfaenger (anfrage_id, mitarbeiter_id, name) values ($1, $2, $3)", [id, MA[k], k]);
    await db.query("insert into public.ln_anfrage_mahnungen (anfrage_id, rang, akteur_name) values ($1, 1, $2)", [id, "Mahnung an " + k]);
  }
}, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L 1 · interrupteur AUS (défaut) : rien ne change", () => {
  it("⓪ Anna lit encore les trois messages et les deux relances, comme avant", async () => {
    expect(await spalte("anna", "select id k from public.sakra_kanal_nachrichten")).toEqual(Object.values(N).sort());
    expect(await spalte("anna", "select akteur_name k from public.ln_anfrage_mahnungen")).toEqual(["Mahnung an anna", "Mahnung an ben"]);
  });
});

describe("lot L 1 · la ligne jugée est nommée (interrupteur EIN)", () => {
  beforeAll(async () => { await schalter(db, "rls_namensfang_fest", true); });
  it("① Anna ne lit plus le message adressé nommément à Ben", async () => {
    expect(await spalte("anna", "select id k from public.sakra_kanal_nachrichten")).toEqual([N.alle, N.anna].sort());
  });

  it("② la pièce jointe du message de Ben suit : invisible pour Anna, visible pour Ben", async () => {
    expect(await spalte("anna", "select dateiname k from public.sakra_kanal_dateien")).toEqual([]);
    expect(await spalte("ben", "select dateiname k from public.sakra_kanal_dateien")).toEqual(["abmahnung-ben.pdf"]);
  });

  it("③ Anna ne lit que les relances de SA demande", async () => {
    expect(await spalte("anna", "select akteur_name k from public.ln_anfrage_mahnungen")).toEqual(["Mahnung an anna"]);
  });

  it("④ rien ne se retire : le destinataire nommé lit son message, tout le canal lit le message sans destinataire", async () => {
    expect(await spalte("ben", "select id k from public.sakra_kanal_nachrichten")).toEqual([N.alle, N.ben].sort());
    expect(await spalte("ben", "select akteur_name k from public.ln_anfrage_mahnungen")).toEqual(["Mahnung an ben"]);
  });

  it("⑤ un compte de bureau sans fiche ni droit ne lit rien de plus qu'avant ; anon jamais", async () => {
    const vorher = await spalte("probe", "select id k from public.sakra_kanal_nachrichten");
    expect(vorher.length === 0 || vorher.length === 3, "tout (ln.kanal.select) ou rien, jamais une part").toBe(true);
    await db.exec("set role anon");
    try { await expect(db.query("select 1 from public.sakra_kanal_nachrichten")).rejects.toMatchObject({ code: "42501" }); }
    finally { await db.exec("reset role"); }
  });

  it("⑥ la migration se rejoue sans erreur (idempotente)", async () => {
    const { spielen } = await import("../bugs947/l15/_pglite-dekor.js");
    await spielen(db, MIGRATION);
    expect(await spalte("anna", "select id k from public.sakra_kanal_nachrichten")).toEqual([N.alle, N.anna].sort());
  });

  it("⑦ bascule arrière : AUS rend la lecture d'avant", async () => {
    await schalter(db, "rls_namensfang_fest", false);
    expect(await spalte("anna", "select id k from public.sakra_kanal_nachrichten")).toEqual(Object.values(N).sort());
  });

  it("⑧ l'interrupteur de 20261111421000 (sakra:empfaenger_nur = an) ferme aussi, seul, le canal Sakra", async () => {
    await db.query(`insert into public.app_config (key, value) values ('read_from', '{"sakra:empfaenger_nur": "an"}')
                    on conflict (key) do update set value = public.app_config.value || excluded.value`);
    try { expect(await spalte("anna", "select id k from public.sakra_kanal_nachrichten")).toEqual([N.alle, N.anna].sort()); }
    finally { await db.query("update public.app_config set value = value - 'sakra:empfaenger_nur' where key = 'read_from'"); }
    expect(await spalte("anna", "select id k from public.sakra_kanal_nachrichten")).toEqual(Object.values(N).sort());
  });
});
