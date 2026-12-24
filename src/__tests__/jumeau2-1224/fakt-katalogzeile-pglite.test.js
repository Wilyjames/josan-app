// JUMEAU-2 (24.12.2026) : un fait écrit sans ligne de catalogue la retrouve ; personne de plus ne le reçoit. Tout est INVENTÉ.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";
const N = "20261224013200_fakt_katalogzeile_1224", lies = (p) => fs.readFileSync(p, "utf8");
const M = lies(`supabase/migrations/${N}.sql`), I = lies(`supabase/rollback/${N}_inverse.sql`);
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const fakt = (id, quelle, herkunft, regel, daten = {}, inhaber = "{lnb}") => q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, inhaber, daten) values ($1, $2, $3, $4, 'schicht', 'r', 't', $5, $6)", [id, quelle, herkunft, regel, inhaber, JSON.stringify(daten)]);
const zeile = async (id) => (await q("select katalog_id k from public.zwilling_fakten where id = $1", [id]))[0].k;
const SORTEN = [["assistent:a", "assistent", "ln_fehlt", "ln_fehlt", "e1653ac7cc"], ["ereignis:b", "ereignis", "planaenderung", "planaenderung", "2a1e000001"], ["ereignis:c", "ereignis", "schicht_offen", "schicht_offen", "2a1e000002"],
  ["ereignis:d", "ereignis", "aufnahme", "aufnahme", "b04164a44b"], ["kompass:e", "kompass", "stunden_ohne_lv", "stunden_ohne_lv", "2a1e000003"], ["kompass:f", "kompass", "ln_zeitbefund_offen", "ln_zeitbefund_offen", "2a1e000004"]];
const szene = async (f) => { await db.exec("begin"); try { await f(); } finally { await db.exec("rollback"); } };
beforeAll(async () => { db = await basisAufbauen(); }, 600_000); afterAll(async () => { await db?.close(); });

describe("la ligne du catalogue d'un fait", () => {
  it("les sept sortes la reçoivent à l'écriture ; le préavis prend celle de son fait", () => szene(async () => {
    for (const [id, a, b, c, soll] of SORTEN) { await fakt(id, a, b, c); expect([id, await zeile(id)]).toEqual([id, soll]); }
    await fakt("vorwarnung:x", "ereignis", "vorausblick", "frist_droht", { quelle_fakt: "kompass:e" }); expect(await zeile("vorwarnung:x")).toBe("2a1e000003");
  }));
  it("inconnu : reste vide, jamais deviné ; une ligne donnée reste celle donnée", () => szene(async () => {
    await fakt("ereignis:z", "ereignis", "unbekannt_x", "unbekannt_x"); expect(await zeile("ereignis:z")).toBeNull();
    await q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, katalog_id, titel) values ('assistent:g', 'assistent', 'ln_fehlt', 'ln_fehlt', 'ba5bb34441', 't')"); expect(await zeile("assistent:g")).toBe("ba5bb34441");
  }));
  it("les faits déjà ouverts sont repris, les fermés non ; deux fois : le même résultat ; l'inverse rend tout", () => szene(async () => {
    await db.exec(I); expect((await q("select 1 from public.zwilling_katalog where id like '2a1e%'")).length).toBe(0);
    for (const [id, a, b, c] of SORTEN) await fakt(id, a, b, c);
    await fakt("vorwarnung:x", "ereignis", "vorausblick", "frist_droht", { quelle_fakt: "ereignis:b" }); await fakt("assistent:zu", "assistent", "ln_fehlt", "ln_fehlt"); await q("update public.zwilling_fakten set offen = false where id = 'assistent:zu'");
    expect((await q("select 1 from public.zwilling_fakten where katalog_id is not null")).length).toBe(0);
    await db.exec(M); await db.exec(M);
    for (const [id, , , , soll] of SORTEN) expect([id, await zeile(id)]).toEqual([id, soll]);
    expect(await zeile("vorwarnung:x")).toBe("2a1e000001"); expect(await zeile("assistent:zu")).toBeNull();
    await db.exec(I); expect((await q("select 1 from public.zwilling_fakten where katalog_id is not null")).length).toBe(0);
  }));
  it("aucun destinataire de plus : les profils des quatre lignes neuves sont ceux qui portent déjà le fait", async () => {
    const p = async (id) => (await q("select profile p from public.zwilling_katalog where id = $1", [id]))[0].p.sort();
    expect(await p("2a1e000001")).toEqual((await q("select public.zwilling_ereignis_profile('planaenderung') p"))[0].p.sort());
    expect(await p("2a1e000002")).toEqual(["einsatzleiter", "lnb"]); expect(await p("2a1e000003")).toEqual(["projektmanager"]); expect(await p("2a1e000004")).toEqual(["lnb"]);
  });
  it("les fonctions ne s'appellent pas depuis un compte", async () => {
    expect((await q("select has_function_privilege('authenticated', 'public.zwilling_fakt_katalogzeile(text,text,text,jsonb)', 'execute') a, has_function_privilege('anon', 'public.zwilling_fakt_katalogzeile_setzen()', 'execute') b"))[0]).toEqual({ a: false, b: false });
  });
});
