// ============================================================
//  07.11.2026 · B.ma2 · t-3 — BANC DES GARDES : ma_chat_sprachnachrichten
//  (migration 20261108220200). La Sprachnachricht du chat MA : stockage
//  borné, la porte est CELLE DU FIL. Tout INVENTÉ (monde team-t2k ; des octets
//  d'en-tête, pas de vrai son).
//  ① aucune lecture ni écriture directe de la table (MA, Dispo, anon)
//  ② anon n'appelle rien ; l'aide interne reste fermée au client
//  ③ un membre dépose ; un membre écoute ; le rejeu rend la même
//  ④ un MA hors du fil ne dépose ni n'écoute ; absent = illisible (pas d'oracle)
//     (MUTANT SPRACHE_MUTANT=ablegen|lesen : sans le contrôle de membre, ④ tombe)
//  ⑤ bornes : taille, durée, format, en-tête des octets, base64, forme d'onde
//  ⑥ quota : 30 par personne et 24 h, 15 Mo par 24 h
//  ⑦ retirer : l'auteur seul ; le son est vidé, la ligne reste ; plus personne n'écoute
//  ⑧ Dispo, compte désactivé, Testkonto : refusés
//  ⑨ la table dit sa classe ; RLS active
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { Buffer } from "node:buffer";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";

let db;
const FADEN = "chat:konv:s_w45_b0_t1";            // anna et ben y ont écrit
const NUR_ANNA = "chat:konv:a_lohn_anna-arndt";  // seule anna y a écrit
const faden = (msgs) => JSON.stringify({ messages: msgs });
const WEBM = (n = 64) => { const b = Buffer.alloc(n, 7); b.set([0x1a, 0x45, 0xdf, 0xa3], 0); return b.toString("base64"); };
const MP4 = (n = 64) => { const b = Buffer.alloc(n, 0); b.write("ftyp", 4, "latin1"); return b.toString("base64"); };

const ablegen = (n, k, id, { mime = "audio/webm;codecs=opus", dauer = 4200, b64 = WEBM(), welle = [10, 80, 40] } = {}) =>
  als(db, n, () => code(db.query("select public.ma_chat_sprache_ablegen($1, $2, $3, $4, $5, $6)", [k, id, mime, dauer, b64, welle])));
const lesen = (n, id) => als(db, n, async () => { try { return (await db.query("select * from public.ma_chat_sprache_lesen($1)", [id])).rows; } catch (e) { return e.code; } });
const archivieren = (n, id) => als(db, n, () => code(db.query("select public.ma_chat_sprache_archivieren($1)", [id])));

const MUTANTEN = {
  ablegen: ["public.ma_chat_sprache_ablegen(text,text,text,integer,text,integer[])", "or not public.app_state_schreibbar(p_schluessel) then"],
  lesen: ["public.ma_chat_sprache_lesen(text)", "or not public.app_state_lesbar(s.schluessel) then"],
};

beforeAll(async () => {
  db = await weltAufbauen();
  const m = MUTANTEN[process.env.SPRACHE_MUTANT || ""];
  if (m) {   // ROUGE prouvé : sans le contrôle de membre du fil, ④ doit tomber
    const src = (await eins(db, "select pg_get_functiondef($1::regprocedure) as d", [m[0]])).d;
    if (!src.includes(m[1])) throw new Error("mutant introuvable : " + m[1]);
    await db.exec(src.replace(m[1], "or false then"));
  }
  await db.query("insert into public.app_state (key, value) values ($1, $2), ($3, $4)", [
    FADEN, faden([{ id: "n1", vonId: "anna-a", text: "Morgen 6 Uhr?" }, { id: "n2", vonId: "ben-b", text: "Passt" }]),
    NUR_ANNA, faden([{ id: "l1", vonId: "anna-a", text: "Frage zur Abrechnung" }]),
  ]);
  await db.query("insert into public.app_state (key, value) values ('state:projekte', '{}') on conflict (key) do nothing");
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("ma_chat_sprachnachrichten · stockage borné, porte du fil", () => {
  it("① la table ne se lit ni ne s'écrit en direct", async () => {
    for (const n of ["anna", "tom", null]) {
      const r = await als(db, n, async () => { try { return (await db.query("select * from public.ma_chat_sprachnachrichten")).rows; } catch (e) { return e.code; } });
      expect(r === "42501" || (Array.isArray(r) && r.length === 0), String(n)).toBe(true);
      expect(await als(db, n, () => code(db.query("insert into public.ma_chat_sprachnachrichten (id, schluessel, von, mime, dauer_ms, groesse, daten) values ('direkt1', $1, $2, 'audio/webm', 1000, 1, '\\x00')", [FADEN, KONTEN.anna.sub]))), String(n)).toBe("42501");
    }
  });

  it("② anon n'appelle rien ; l'aide interne reste fermée", async () => {
    expect(await ablegen(null, FADEN, "spr-anon1")).toBe("42501");
    expect(await lesen(null, "spr-anon1")).toBe("42501");
    expect(await als(db, "anna", () => code(db.query("select public.ma_chat_sprache_kopf_passt('audio/webm', '\\x1a45dfa3'::bytea)")))).toBe("42501");
    for (const f of ["ma_chat_sprache_ablegen(text,text,text,integer,text,integer[])", "ma_chat_sprache_lesen(text)",
      "ma_chat_sprache_archivieren(text)", "ma_chat_sprache_kopf_passt(text,bytea)"])
      expect((await eins(db, "select has_function_privilege('anon', $1, 'execute') a", ["public." + f])).a, f).toBe(false);
  });

  it("③ un membre dépose, un membre écoute, le rejeu rend la même", async () => {
    expect(await ablegen("anna", FADEN, "spr-0001")).toBe("ok");
    expect(await ablegen("anna", FADEN, "spr-0001")).toBe("ok");
    expect(Number((await eins(db, "select count(*) n from public.ma_chat_sprachnachrichten")).n)).toBe(1);
    const l = await lesen("ben", "spr-0001");
    expect(l).toEqual([{ mime: "audio/webm;codecs=opus", dauer_ms: 4200, daten_b64: WEBM(), wellenform: [10, 80, 40] }]);
    expect(await ablegen("ben", FADEN, "spr-0001")).toBe("22023");   // l'id d'un autre
    expect(await ablegen("ben", FADEN, "spr-0002", { mime: "audio/mp4", b64: MP4() })).toBe("ok");
  });

  it("④ un Mitarbeiter hors du fil ne dépose ni n'écoute ; absent = illisible", async () => {
    expect(await ablegen("anna", NUR_ANNA, "spr-lohn1")).toBe("ok");
    expect(await lesen("anna", "spr-lohn1")).toHaveLength(1);
    expect(await lesen("ben", "spr-lohn1")).toBe("42501");
    expect(await ablegen("ben", NUR_ANNA, "spr-ben01")).toBe("42501");
    expect(Number((await eins(db, "select count(*) n from public.ma_chat_sprachnachrichten where id = 'spr-ben01'")).n)).toBe(0);
    expect(await lesen("ben", "spr-gibt-es-nicht")).toBe("42501");
    expect(await ablegen("anna", "chat:konv:gibt-es-nicht", "spr-leer1")).toBe("42501");
  });

  it("⑤ bornes : taille, durée, format, en-tête, base64, forme d'onde", async () => {
    expect(await ablegen("anna", FADEN, "spr-gross", { b64: WEBM(1000001) })).toBe("22023");
    expect(await ablegen("anna", FADEN, "spr-rand1", { b64: WEBM(1000000) })).toBe("ok");
    expect(await ablegen("anna", FADEN, "spr-kurz1", { dauer: 299 })).toBe("22023");
    expect(await ablegen("anna", FADEN, "spr-lang1", { dauer: 120001 })).toBe("22023");
    expect(await ablegen("anna", FADEN, "spr-wav01", { mime: "audio/wav" })).toBe("22023");
    expect(await ablegen("anna", FADEN, "spr-html1", { mime: "text/html" })).toBe("22023");
    expect(await ablegen("anna", FADEN, "spr-kopf1", { mime: "audio/webm", b64: MP4() })).toBe("22023");     // en-tête mp4 annoncé webm
    expect(await ablegen("anna", FADEN, "spr-kopf2", { b64: Buffer.from("<script>alert(1)</script>").toString("base64") })).toBe("22023");
    expect(await ablegen("anna", FADEN, "spr-b64x1", { b64: "@@@ kein base64 @@@" })).toBe("22023");
    expect(await ablegen("anna", FADEN, "spr-leer2", { b64: "" })).toBe("22023");
    expect(await ablegen("anna", FADEN, "spr-welle", { welle: Array.from({ length: 65 }, () => 1) })).toBe("22023");
    expect(await ablegen("anna", FADEN, "spr-welle2", { welle: [101] })).toBe("22023");
    expect(await ablegen("anna", FADEN, "kurz", {})).toBe("22023");
    expect(await ablegen("anna", "state:projekte", "spr-proj1")).toBe("22023");
  });

  it("⑥ quota : 30 par 24 h, 15 Mo par 24 h", async () => {
    // ben a déjà 64 octets ; 14 × 1 Mo passent, le 15e Mo dépasse 15 000 000 de 64 octets
    for (let i = 0; i < 14; i++) expect(await ablegen("ben", FADEN, "spr-mo-" + i, { b64: WEBM(1000000) }), String(i)).toBe("ok");
    expect(await ablegen("ben", FADEN, "spr-mo-x", { b64: WEBM(1000000) })).toBe("54000");   // 64 + 14 Mo + 1 Mo > 15 Mo
    expect(await ablegen("ben", FADEN, "spr-mo-y", { b64: WEBM(900000) })).toBe("ok");
    const schon = Number((await eins(db, "select count(*) n from public.ma_chat_sprachnachrichten where von = $1", [KONTEN.anna.sub])).n);
    for (let i = schon; i < 30; i++) expect(await ablegen("anna", FADEN, "spr-viel-" + i), String(i)).toBe("ok");
    expect(await ablegen("anna", FADEN, "spr-viel-x")).toBe("54000");
  });

  it("⑦ retirer : l'auteur seul ; le son est vidé, la ligne reste", async () => {
    expect(await archivieren("ben", "spr-0001")).toBe("42501");
    expect(await archivieren("anna", "spr-0001")).toBe("ok");
    expect(await lesen("ben", "spr-0001")).toBe("42501");
    expect(await lesen("anna", "spr-0001")).toBe("42501");
    expect(await eins(db, "select daten is null leer, archiviert_am is not null arch from public.ma_chat_sprachnachrichten where id = 'spr-0001'")).toEqual({ leer: true, arch: true });
    expect(await archivieren("anna", "spr-0001")).toBe("ok");   // rejouer ne casse rien
  });

  it("⑧ Dispo, compte désactivé, Testkonto : refusés", async () => {
    for (const n of ["tom", "eva", "alt", "probe", "cem"]) {
      expect(await ablegen(n, FADEN, "spr-" + n + "-x"), n).toBe("42501");
      expect(await lesen(n, "spr-0002"), n).toBe("42501");
      expect(await archivieren(n, "spr-0002"), n).toBe("42501");
    }
  });

  it("⑨ la table dit sa classe ; RLS active", async () => {
    expect(await eins(db, "select klasse from public.tabellen_klassen where tabelle = 'ma_chat_sprachnachrichten'")).toEqual({ klasse: "betrieb" });
    expect((await eins(db, "select relrowsecurity r from pg_class where oid = 'public.ma_chat_sprachnachrichten'::regclass")).r).toBe(true);
  });
});
