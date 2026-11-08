// ============================================================
//  08.11.2026 · LAUF 4 · B.ks3 — KOMM E8 (A p9k5) — 20261108270500 (PROVISOIRE) :
//  le lien d'une Anforderung vers sa source (« Quelle · n von m »), sous un vrai
//  Postgres (PGlite), monde team-t2k.
//  ① création avec source → bezug { konv, quelle, nachricht } posé par le serveur
//  ② création sans source → aucun bezug (ni konv, ni quelle)
//  ③ source inconnue ou illisible par l'expéditeur → 22023, rien n'est créé
//  ④ lecture : quelle { konv, art, name, gruppe_typ, nachricht, n, m } pour qui peut
//    lire la source ; lecteur sans droit → quelle null ET aucune trace dans details
//  ⑤ contrat (_vertrag.js, KOMM_E8) ; portes internes fermées au client
//  Mutants à la fin (chacun tué). Rouge sur l'ancien code (KE8_ROT=1). Tout est INVENTÉ.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import * as V from "../team-dispo-server-k7/_vertrag.js";

export const BEZUG = "20261108270500_team_anforderung_bezug_quelle.sql";
const ROT = process.env.KE8_ROT === "1";
const id = (n) => KONTEN[n].sub;
const inStunden = (h) => new Date(Date.now() + h * 3600e3).toISOString();
let db, g;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const stellen = (wer, aid, an, details, typ = "aushang_lesebestaetigung") =>
  r1(wer, "select public.team_anforderung_stellen($1, $2, $3::timestamptz, $4::text[], $5::jsonb) r", [aid, typ, inStunden(24), an, JSON.stringify(details)]);
const roh = async (aid) => (await eins(db, "select details from public.team_anforderung where id = $1", [aid]))?.details;
const dispo = async (wer, aid) => (await r1(wer, "select public.team_anforderungen_lesen() r")).anforderungen.find((a) => a.id === aid);
const fuerDich = async (wer, aid) => (await r1(wer, "select public.team_fuer_dich_lesen() r")).offen.find((a) => a.id === aid);

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(BEZUG);
  db = await weltAufbauen({ ohne: ROT ? [BEZUG] : [] });
  // Unterweisung : Tom (Verwalter) + Anna. Eva (Dispo) et Ben (MA) n'en sont PAS membres.
  g = (await als(db, "tom", () => db.query("select public.team_gruppe_anlegen('Unterweisung Gleisbereich', 'unterweisung', $1) r", [[id("anna")]]))).rows[0].r;
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① création avec source → bezug posé", () => {
  it("groupe Unterweisung : konv normalisé, quelle 'gruppe', nachricht gardée ; les autres clés bezug restent", async () => {
    const r = await stellen("tom", "e8-gruppe", [id("anna"), id("ben")], { text: "Bitte bestätigen", bezug: { konv: `gruppe:${g.toUpperCase()}`, nachricht: "tg_000001", baustelle: "B-12" } }, "checkliste");
    expect(r).toBe("22023");   // checkliste sans punkte : la règle 203000 tient toujours
    const ok = await stellen("tom", "e8-gruppe", [id("anna"), id("ben")], { text: "Bitte bestätigen", punkte: ["Gelesen"], bezug: { konv: `gruppe:${g.toUpperCase()}`, nachricht: "tg_000001", baustelle: "B-12" } }, "checkliste");
    expect(ok.neu).toBe(true);
    expect((await roh("e8-gruppe")).bezug).toEqual({ konv: `gruppe:${g}`, quelle: "gruppe", nachricht: "tg_000001", baustelle: "B-12" });
  });
  it("Schwarzes Brett : konv 'brett', quelle 'brett', aushang_id gardé ; nachricht illisible → écartée", async () => {
    const r = await stellen("eva", "e8-brett", [id("anna"), id("ben")], { bezug: { konv: "brett", aushang_id: "ah_42", nachricht: "pas valide !" } });
    expect(r.neu).toBe(true);
    expect((await roh("e8-brett")).bezug).toEqual({ konv: "brett", quelle: "brett", aushang_id: "ah_42" });
  });
  it("Alle et Dispo-Gruppe : acceptés pour un compte Dispo actif", async () => {
    expect((await stellen("tom", "e8-alle", [id("anna")], { bezug: { konv: "alle" } })).neu).toBe(true);
    expect((await stellen("tom", "e8-dg", [id("anna")], { bezug: { konv: "dispo_gruppe" } })).neu).toBe(true);
    expect((await roh("e8-alle")).bezug).toEqual({ konv: "alle", quelle: "alle" });
    expect((await roh("e8-dg")).bezug).toEqual({ konv: "dispo_gruppe", quelle: "dispo_gruppe" });
  });
});

describe("② création sans source → aucun bezug", () => {
  it("sans bezug : details sans bezug ; bezug sans konv : ni konv ni quelle ni nachricht", async () => {
    expect((await stellen("tom", "e8-ohne", [id("anna")], { text: "Hallo" })).neu).toBe(true);
    expect(await roh("e8-ohne")).toEqual({ text: "Hallo" });
    expect((await stellen("tom", "e8-nur-baustelle", [id("anna")], { bezug: { baustelle: "B-7", nachricht: "tg_000009" } })).neu).toBe(true);
    expect((await roh("e8-nur-baustelle")).bezug).toEqual({ baustelle: "B-7" });
    expect((await fuerDich("anna", "e8-ohne")).quelle).toBeNull();
    expect((await dispo("tom", "e8-ohne")).quelle).toBeNull();
  });
});

describe("③ source inconnue ou illisible par l'expéditeur → refus, rien créé", () => {
  it("Eva n'est pas membre du groupe : 22023 ; konv inconnue (DM, texte libre) : 22023", async () => {
    expect(await stellen("eva", "e8-fremd", [id("anna")], { bezug: { konv: `gruppe:${g}` } })).toBe("22023");
    expect(await stellen("tom", "e8-dm", [id("anna")], { bezug: { konv: "s_w45_b0_t1" } })).toBe("22023");
    expect(await stellen("tom", "e8-dm2", [id("anna")], { bezug: { konv: "gruppe:00000000-0000-4000-8000-000000000000" } })).toBe("22023");
    for (const x of ["e8-fremd", "e8-dm", "e8-dm2"]) expect(await roh(x)).toBeUndefined();
  });
});

describe("④ lecture : le lien pour qui peut lire la source, rien pour les autres", () => {
  it("Tom (membre, Dispo) : quelle complète avec n / m = erledigt / gesamt", async () => {
    await als(db, "anna", () => db.query("select public.team_anforderung_antworten('e8-gruppe', '{\"punkte\":[0]}'::jsonb)"));
    const a = await dispo("tom", "e8-gruppe");
    expect(a.quelle).toEqual({ konv: `gruppe:${g}`, art: "gruppe", name: "Unterweisung Gleisbereich", gruppe_typ: "unterweisung", nachricht: "tg_000001", n: a.erledigt, m: a.gesamt });
    expect([a.quelle.n, a.quelle.m]).toEqual([1, 2]);
    expect(a.details.bezug.konv).toBe(`gruppe:${g}`);
  });
  it("Eva (Dispo, pas membre) : quelle null, details sans konv / quelle / nachricht, rien du groupe", async () => {
    const a = await dispo("eva", "e8-gruppe");
    expect(a.quelle).toBeNull();
    expect(a.details.bezug).toEqual({ baustelle: "B-12" });
    expect(JSON.stringify(a)).not.toContain(g);
    expect(JSON.stringify(a)).not.toContain("Gleisbereich");
  });
  it("MA : le lien sans n / m (jamais le statut des collègues) — Brett chez Ben et Anna", async () => {
    for (const wer of ["ben", "anna"]) {
      expect((await fuerDich(wer, "e8-brett")).quelle).toEqual({ konv: "brett", art: "brett", name: "Schwarzes Brett", gruppe_typ: null, nachricht: null, n: null, m: null });
    }
  });
  it("Ben, destinataire de e8-gruppe, ne voit ni le lien ni la clé du groupe", async () => {
    const b = (await r1("ben", "select public.team_fuer_dich_lesen() r")).offen.find((x) => x.id === "e8-gruppe");
    expect(b).toBeDefined();
    expect(b.quelle).toBeNull();
    expect(b.details.bezug).toEqual({ baustelle: "B-12" });
    expect(JSON.stringify(b)).not.toContain(g);
  });
  it("Dispo-Gruppe : un MA destinataire ne voit pas le lien ; un compte Dispo, oui", async () => {
    expect((await fuerDich("anna", "e8-dg")).quelle).toBeNull();
    expect((await fuerDich("anna", "e8-dg")).details).toEqual({});
    expect((await dispo("eva", "e8-dg")).quelle.name).toBe("Dispo-Gruppe");
  });
  it("le droit est lu MAINTENANT : Ben ajouté au groupe voit le lien ; il le quitte → plus rien", async () => {
    await als(db, "tom", () => db.query("select public.team_gruppe_mitglieder_setzen($1, $2)", [g, [id("ben")]]));
    expect((await fuerDich("ben", "e8-gruppe")).quelle.name).toBe("Unterweisung Gleisbereich");
    await als(db, "ben", () => db.query("select public.team_gruppe_verlassen($1)", [g]));
    expect((await fuerDich("ben", "e8-gruppe")).quelle).toBeNull();
  });
});

describe("⑤ contrat et portes", () => {
  it("les clés de quelle sont celles du contrat ; les clés d'une Anforderung gagnent quelle seulement", async () => {
    const keys = (o) => Object.keys(o).sort();
    expect(keys((await dispo("tom", "e8-gruppe")).quelle)).toEqual([...V.KOMM_E8.QUELLE].sort());
    expect(keys((await fuerDich("anna", "e8-brett")).quelle)).toEqual([...V.KOMM_E8.QUELLE].sort());
    expect(V.KOMM_E8.KONV_ARTEN).toEqual(["brett", "alle", "dispo_gruppe", "gruppe"]);
  });
  it("les portes internes ne s'appellent pas depuis le client", async () => {
    for (const sql of ["select public.team_anforderung_quelle('{\"konv\":\"brett\"}'::jsonb, auth.uid()) r",
                       "select public.team_anforderung_details_lesbar('{}'::jsonb, auth.uid()) r"]) {
      expect(await r1("tom", sql)).toBe("42501");
      expect(await r1(null, sql)).toBe("42501");
    }
  });
});

const mutant = async (fn, alt, neu, wer, sql, p) => {
  const def = (await eins(db, `select pg_get_functiondef('${fn}'::regprocedure) as d`)).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try {
    await db.exec(def.replace(alt, neu));
    await db.query("savepoint s");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id(wer), role: "authenticated" })]);
    await db.exec("set local role authenticated");
    let r;
    try { r = (await db.query(sql, p)).rows[0].r; } catch (e) { r = e.code; await db.query("rollback to savepoint s"); }
    await db.exec("reset role");
    return r;
  } finally { await db.exec("rollback"); }
};
const QUELLE = "public.team_anforderung_quelle(jsonb, uuid)";
const STELLEN = "public.team_anforderung_stellen(text, text, timestamp with time zone, text[], jsonb)";
const LESBAR = "public.team_anforderung_details_lesbar(jsonb, uuid)";
const D_SQL = "select public.team_anforderungen_lesen() r";
const zeile = (r, aid) => r.anforderungen.find((a) => a.id === aid);

describe("mutants (chacun tué)", () => {
  it("M1 sans le droit sur le groupe : Eva lit le lien d'un groupe dont elle n'est pas membre", async () => {
    const r = await mutant(QUELLE, "if not public.team_gruppe_mitglied(g, p_profil) then return null; end if;", "", "eva", D_SQL);
    expect(zeile(r, "e8-gruppe").quelle).not.toBeNull();
  });
  it("M2 sans le refus à la création : Eva pose la source d'un groupe qu'elle ne lit pas", async () => {
    const r = await mutant(STELLEN, "if v_quelle is null then raise exception 'Quelle nicht verfügbar' using errcode = '22023'; end if;", "", "eva",
      "select public.team_anforderung_stellen('e8-mu2', 'checkliste', now() + interval '1 day', $1::text[], $2::jsonb) r",
      [[id("anna")], JSON.stringify({ punkte: ["x"], bezug: { konv: `gruppe:${g}` } })]);
    expect(r.neu).toBe(true);
  });
  it("M3 sans l'effacement : la clé du groupe fuit dans details chez Eva", async () => {
    const r = await mutant(LESBAR, "d := jsonb_set(d, '{bezug}', (d -> 'bezug') - 'konv' - 'quelle' - 'nachricht');", "", "eva", D_SQL);
    expect(JSON.stringify(zeile(r, "e8-gruppe").details)).toContain(g);
  });
  it("M4 sans le droit Dispo-Gruppe : Anna (MA) lit le lien de la Dispo-Gruppe", async () => {
    const r = await mutant(QUELLE, "if not public.dispo_gruppe_mitglied(p_profil) then return null; end if;", "", "anna",
      "select public.team_fuer_dich_lesen() r");
    expect(r.offen.find((a) => a.id === "e8-dg").quelle).not.toBeNull();
  });
});
