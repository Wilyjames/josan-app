// ============================================================
//  08.11.2026 · B.ma2 — BANC : la Sprachnachricht échue après 90 jours
//  (migration 20261108220400, décision de le propriétaire option (a) ; ARCHIVAGE seulement).
//  Monde team-t2k, tout INVENTÉ (octets d'en-tête, pas de vrai son).
//  ① une Sprachnachricht de 89 jours s'écoute encore ; de 91 jours, plus — même 42501
//     qu'une absente (aucun oracle)        (MUTANT SPRACHE_ABLAUF_MUTANT=lesen : ① tombe)
//  ② ablaufen : fermé à anon et aux comptes (MA, Dispo) ; le service marque les seules
//     lignes échues ; rejouer ne marque rien de plus
//  ③ rien ne s'efface : la ligne et le son restent (purge = décision de A) ;
//     une ligne marquée n'est plus servie
//  ④ la porte du fil tient toujours : un MA hors du fil n'écoute pas une note récente
//  ⑤ la migration n'a ni DELETE ni TRUNCATE ni DROP hors du ROLLBACK commenté
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { weltAufbauen, als, code, eins } from "../team-t2k/_welt.js";

let db;
const FADEN = "chat:konv:s_w45_b0_t1";            // anna et ben y ont écrit
const NUR_ANNA = "chat:konv:a_lohn_anna-arndt";  // seule anna y a écrit
const faden = (msgs) => JSON.stringify({ messages: msgs });
const WEBM = (n = 64) => { const b = Buffer.alloc(n, 7); b.set([0x1a, 0x45, 0xdf, 0xa3], 0); return b.toString("base64"); };
const ablegen = (n, k, id) => als(db, n, () => code(db.query("select public.ma_chat_sprache_ablegen($1, $2, $3, $4, $5, $6)", [k, id, "audio/webm;codecs=opus", 4200, WEBM(), [10, 80, 40]])));
const lesen = (n, id) => als(db, n, async () => { try { return (await db.query("select * from public.ma_chat_sprache_lesen($1)", [id])).rows; } catch (e) { return e.code; } });
const altern = (id, tage) => db.query("update public.ma_chat_sprachnachrichten set am = now() - make_interval(days => $2) where id = $1", [id, tage]);
async function alsDienst(fn) { await db.exec("set role service_role"); try { return await fn(); } finally { await db.exec("reset role"); } }
const ablaufen = () => alsDienst(async () => Number((await eins(db, "select public.ma_chat_sprache_ablaufen() n")).n));

const MUTANTEN = {
  lesen: ["public.ma_chat_sprache_lesen(text)", "or s.abgelaufen_am is not null or s.am < now() - public.ma_chat_sprache_frist()"],
};

beforeAll(async () => {
  db = await weltAufbauen();
  const m = MUTANTEN[process.env.SPRACHE_ABLAUF_MUTANT || ""];
  if (m) {   // ROUGE prouvé : sans le contrôle de l'âge, ① doit tomber
    const src = (await eins(db, "select pg_get_functiondef($1::regprocedure) as d", [m[0]])).d;
    if (!src.includes(m[1])) throw new Error("mutant introuvable : " + m[1]);
    await db.exec(src.replace(m[1], "or false"));
  }
  await db.query("insert into public.app_state (key, value) values ($1, $2), ($3, $4)", [
    FADEN, faden([{ id: "n1", vonId: "anna-a", text: "Morgen 6 Uhr?" }, { id: "n2", vonId: "ben-b", text: "Passt" }]),
    NUR_ANNA, faden([{ id: "l1", vonId: "anna-a", text: "Frage zur Abrechnung" }]),
  ]);
  for (const id of ["abl-frisch", "abl-89tage", "abl-91tage", "abl-200tage"]) expect(await ablegen("anna", FADEN, id)).toBe("ok");
  expect(await ablegen("anna", NUR_ANNA, "abl-privat")).toBe("ok");
  await altern("abl-89tage", 89); await altern("abl-91tage", 91); await altern("abl-200tage", 200);
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("ma_chat_sprachnachrichten · 90 jours, archivage seulement", () => {
  it("① 89 jours : s'écoute ; 91 jours : refusée comme une absente", async () => {
    expect((await lesen("ben", "abl-frisch")).length).toBe(1);
    expect((await lesen("ben", "abl-89tage")).length).toBe(1);
    expect(await lesen("ben", "abl-91tage")).toBe("42501");
    expect(await lesen("anna", "abl-200tage")).toBe("42501");   // l'autrice non plus
    expect(await lesen("ben", "abl-gibtsnicht")).toBe("42501");  // même réponse qu'absente
  });

  it("② ablaufen : fermé aux clients ; le service marque les seules lignes échues ; rejouable", async () => {
    for (const n of [null, "anna", "tom"]) expect(await als(db, n, () => code(db.query("select public.ma_chat_sprache_ablaufen()"))), String(n)).toBe("42501");
    for (const r of ["anon", "authenticated"]) expect((await eins(db, "select has_function_privilege($1, 'public.ma_chat_sprache_ablaufen()', 'execute') a", [r])).a, r).toBe(false);
    expect(await ablaufen()).toBe(2);
    expect(await ablaufen()).toBe(0);
    const m = (await db.query("select id from public.ma_chat_sprachnachrichten where abgelaufen_am is not null order by id")).rows.map((r) => r.id);
    expect(m).toEqual(["abl-200tage", "abl-91tage"]);
  });

  it("③ rien ne s'efface : lignes et son restent ; une ligne marquée n'est plus servie", async () => {
    const z = await eins(db, "select count(*) n, count(daten) d from public.ma_chat_sprachnachrichten where id like 'abl-%'");
    expect(Number(z.n)).toBe(5); expect(Number(z.d)).toBe(5);
    await db.query("update public.ma_chat_sprachnachrichten set abgelaufen_am = now() where id = 'abl-89tage'");
    expect(await lesen("ben", "abl-89tage")).toBe("42501");
  });

  it("④ la porte du fil tient : ben n'écoute pas une note récente d'un fil qu'il ne lit pas", async () => {
    expect((await lesen("anna", "abl-privat")).length).toBe(1);
    expect(await lesen("ben", "abl-privat")).toBe("42501");
  });

  it("⑤ la migration n'efface rien", () => {
    const sql = readFileSync(new URL("../../../supabase/migrations/20261108220400_ma_chat_sprache_ablauf.sql", import.meta.url), "utf8");
    const aktiv = sql.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
    expect(aktiv).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(aktiv).not.toMatch(/daten\s*=\s*null/i);
  });
});
