// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — 20261214100000 sous un vrai Postgres (PGlite, toutes les migrations ;
//  la nôtre jouée à part, après les droits de table de Supabase comme en prod). Données INVENTÉES (erfunden).
//   ⓪ sans la migration : ni table ni RPC ; avec : table en RLS, classe « betrieb », aucun DELETE
//   ① clé AUS : les trois RPC → 55000, rien écrit
//   ② droits : anon, Mitarbeiter, compte inactif, profil sans projekte.select (Material) → 42501 ;
//      lire : Lohn / Statistiker oui ; écrire et signer : GF, Projektmanager, Teamleiter, Einsatzleitung ; Lohn non
//   ③ AUCUNE VERSION DOUBLE : deux « Speichern » sans signature = la même ligne réécrite ; une 2e naissance → PT409 ;
//      l'index unique partiel refuse une 2e ligne vivante même en direct
//   ④ FIGÉ : après la 1re signature, Speichern → 55006, UPDATE direct du contenu → 55006 (trigger), DELETE → 42501, TRUNCATE → 42501 (garde d'instruction) ;
//      une zone ne se signe qu'une fois (PT409) ; la dernière zone → « unterschrieben » ; puis plus aucune signature
//   ⑤ « Neu erstellen » : l'ancienne passe « ersetzt » (gardée, horodatée, motif), la nouvelle fassung 2, vorgaenger ;
//      refus · remplacer une non signée (22023), une autre que la vivante (PT409) ; une ersetzt est immuable
//   ⑥ formes refusées (22023) : KW, zonen, bild, nom vide
//   ⑦ fonctions : SECURITY DEFINER + search_path '' ; aides fermées à authenticated ; aucune table de paie nommée
//   ⑧ inverse : les RPC se ferment, la table et les lignes restent ; la garde TRUNCATE est retirée puis revient au re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code, KONTEN as WELT } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261214100000_projekt_dokumentation.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261214100000_projekt_dokumentation_inverse.sql");
const uid = (i) => `00000000-0000-4000-8000-0000121410${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:  { sub: uid(1), email: "gf.erfunden@dok.test",  role: "disposition", drole: "chefin",         name: "Gina Erfunden", aktiv: true },
  pm:  { sub: uid(2), email: "pm.erfunden@dok.test",  role: "disposition", drole: "projektmanager", name: "Paul Erfunden", aktiv: true },
  st:  { sub: uid(3), email: "st.erfunden@dok.test",  role: "disposition", drole: "statistiker",    name: "Stef Erfunden", aktiv: true },
  mat: { sub: uid(4), email: "mat.erfunden@dok.test", role: "disposition", drole: "material",       name: "Mats Erfunden", aktiv: true },
});
const ALLE = { ...WELT, ...K };   // tom = Teamleiter, eva = Einsatzleitung, probe = Lohn, alt = inactif, anna = Mitarbeiter
const BILD = "data:image/png;base64,iVBORw0KGgo" + "A".repeat(400);
const ZONEN = [{ zone: "k1", funktion: "Baustellenkoordination" }, { zone: "k2", funktion: "Bauüberwachung" }];
const INHALT = (n) => ({ modell: 1, personal: [{ name: "Test Person (erfunden)", stunden: n }] });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer ? { sub: ALLE[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const lesen = (wer, projekt = "P-OF") => rpc(wer, "select public.projekt_doku_lesen($1) r", [projekt]);
const speichern = (wer, { projekt = "P-OF", bst = "los:l1", kw = "2026-W50", inhalt = INHALT(8), zonen = ZONEN, id = null, ersetzt = null, grund = null } = {}) =>
  rpc(wer, "select public.projekt_doku_speichern($1, $2, $3, $4::jsonb, $5::jsonb, $6, $7, $8) r",
    [projekt, bst, kw, JSON.stringify(inhalt), JSON.stringify(zonen), id, ersetzt, grund]);
const unterschreiben = (wer, id, zone, name = "Kai Erfunden", funktion = "Teamleiter", bild = BILD) =>
  rpc(wer, "select public.projekt_doku_unterschreiben($1, $2, $3, $4, $5) r", [id, zone, name, funktion, bild]);
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'projekte:dokumentation_1214') || excluded.value`,
  [JSON.stringify(an ? { "projekte:dokumentation_1214": "an" } : {})]);
const zeilen = () => q("select id, zustand, fassung, inhalt, jsonb_array_length(unterschriften) n from public.projekt_dokumentation order by erstellt_am, fassung");

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: [MIG] });
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, $3, $4, $5, $6)",
      [k.sub, k.email, k.role, k.drole, k.name, k.aktiv]);
  }
  // ⓪ sans la migration
  expect((await eins("select to_regclass('public.projekt_dokumentation') t")).t).toBe(null);
  expect((await eins("select count(*)::int n from pg_proc where proname like 'projekt_doku%'")).n).toBe(0);
  await spielen(db, MIG);
  await spielen(db, MIG);   // rejouable
}, 600000);
afterAll(async () => { await db?.close(); });

describe("DOK 20261214100000 · Projekt-Dokumentation", () => {
  it("⓪ table en RLS, sans droit de table pour authenticated/anon, classée « betrieb »", async () => {
    expect((await eins("select relrowsecurity r from pg_class where oid = 'public.projekt_dokumentation'::regclass")).r).toBe(true);
    for (const r of ["anon", "authenticated"])
      for (const d of ["select", "insert", "update", "delete"])
        expect((await eins(`select has_table_privilege('${r}', 'public.projekt_dokumentation', '${d}') h`)).h).toBe(false);
    expect((await eins("select klasse from public.tabellen_klassen where tabelle = 'projekt_dokumentation'")).klasse).toBe("betrieb");
  });

  it("① clé AUS : les trois RPC → 55000, rien écrit", async () => {
    await schalter(false);
    expect(await code(lesen("gf"))).toBe("55000");
    expect(await code(speichern("gf"))).toBe("55000");
    expect(await code(unterschreiben("gf", uid(99), "k1"))).toBe("55000");
    expect(await zeilen()).toEqual([]);
  });

  it("② droits par profil", async () => {
    await schalter(true);
    for (const w of [null, "anna", "alt", "mat"]) {
      expect(await code(lesen(w)), String(w)).toBe(w === null ? "42501" : "42501");
      expect(await code(speichern(w)), String(w)).toBe("42501");
    }
    for (const w of ["gf", "pm", "st", "tom", "eva", "probe"]) expect(await lesen(w), w).toEqual([]);
    expect(await code(speichern("probe"))).toBe("42501");   // Lohn : lit, n'écrit pas
    expect(await zeilen()).toEqual([]);
  });

  it("③ une seule version vivante : Speichern réécrit la même ligne tant que rien n'est signé", async () => {
    const a = await speichern("tom", { inhalt: INHALT(8) });
    expect(a).toMatchObject({ zustand: "gespeichert", fassung: 1, baustelle: "los:l1", kw: "2026-W50" });
    expect(await code(speichern("pm", { inhalt: INHALT(9) }))).toBe("PT409");   // sans l'id de la vivante : refus, pas de doublon
    const b = await speichern("pm", { inhalt: INHALT(10), id: a.id });
    expect(b.id).toBe(a.id); expect(b.fassung).toBe(1); expect(b.inhalt.personal[0].stunden).toBe(10);
    expect((await zeilen()).length).toBe(1);
    // même en direct (service), l'index unique partiel refuse une 2e vivante
    expect(await code(q(`insert into public.projekt_dokumentation (projekt_id, baustelle, kw, inhalt, zonen, erstellt_von, geaendert_von)
      values ('P-OF', 'los:l1', '2026-W50', '{}'::jsonb, '[{"zone":"k1","funktion":"x"}]'::jsonb, $1, $1)`, [K.gf.sub]))).toBe("23505");
    // une autre Baustelle, une autre KW : une autre ligne
    await speichern("eva", { bst: "los:l2" });
    await speichern("gf", { kw: "2026-W49" });
    expect((await zeilen()).length).toBe(3);
    expect((await lesen("st")).length).toBe(3);
  });

  it("④ figé après la première signature ; la dernière zone fige « unterschrieben »", async () => {
    const [d] = (await lesen("gf")).filter((x) => x.baustelle === "los:l1" && x.kw === "2026-W50");
    expect(await code(unterschreiben("probe", d.id, "k1"))).toBe("42501");   // Lohn ne signe pas
    const s1 = await unterschreiben("tom", d.id, "k1", "Kai Erfunden", "Teamleiter");
    expect(s1.zustand).toBe("gespeichert");
    expect(s1.unterschriften).toHaveLength(1);
    expect(s1.unterschriften[0]).toMatchObject({ zone: "k1", name: "Kai Erfunden", funktion: "Teamleiter", bild: BILD });
    expect(s1.unterschriften[0].zeit).toBeTruthy(); expect(s1.ersteUnterschriftAm).toBeTruthy();
    expect(await code(unterschreiben("eva", d.id, "k1"))).toBe("PT409");
    expect(await code(speichern("gf", { id: d.id, inhalt: INHALT(99) }))).toBe("55006");
    expect(await code(q("update public.projekt_dokumentation set inhalt = '{\"x\":1}'::jsonb where id = $1", [d.id]))).toBe("55006");
    expect(await code(q("update public.projekt_dokumentation set unterschriften = '[]'::jsonb where id = $1", [d.id]))).toBe("55006");
    expect(await code(q("delete from public.projekt_dokumentation where id = $1", [d.id]))).toBe("42501");
    const avantTruncate = (await zeilen()).length;
    expect(avantTruncate).toBeGreaterThan(0);
    expect(await code(q("truncate public.projekt_dokumentation"))).toBe("42501");   // garde d'instruction, même pour le propriétaire
    expect((await zeilen()).length).toBe(avantTruncate);
    const s2 = await unterschreiben("eva", d.id, "k2", "Lea Erfunden", "Einsatzleitung");
    expect(s2.zustand).toBe("unterschrieben"); expect(s2.unterschriebenAm).toBeTruthy();
    expect(s2.inhalt.personal[0].stunden).toBe(10);
    expect(await code(unterschreiben("gf", d.id, "k3"))).toBe("55006");
    expect(await code(q("update public.projekt_dokumentation set zustand = 'gespeichert' where id = $1", [d.id]))).toBe("55006");
  });

  it("⑤ « Neu erstellen » : l'ancienne reste, « ersetzt » ; la nouvelle fassung 2", async () => {
    const alle = await lesen("gf");
    const alt = alle.find((x) => x.baustelle === "los:l1" && x.kw === "2026-W50");
    const offen = alle.find((x) => x.baustelle === "los:l2");
    expect(await code(speichern("gf", { bst: "los:l2", ersetzt: offen.id }))).toBe("22023");   // pas signée : on enregistre, on ne remplace pas
    expect(await code(speichern("gf", { ersetzt: offen.id }))).toBe("PT409");                 // pas la vivante de los:l1
    const neu = await speichern("pm", { ersetzt: alt.id, inhalt: INHALT(11), grund: "Plan korrigiert (erfunden)" });
    expect(neu).toMatchObject({ fassung: 2, vorgaenger: alt.id, zustand: "gespeichert" });
    const danach = (await lesen("gf")).filter((x) => x.baustelle === "los:l1" && x.kw === "2026-W50");
    expect(danach.map((x) => [x.fassung, x.zustand])).toEqual([[2, "gespeichert"], [1, "ersetzt"]]);
    expect(danach[1]).toMatchObject({ ersetztGrund: "Plan korrigiert (erfunden)" });
    expect(danach[1].ersetztAm).toBeTruthy(); expect(danach[1].unterschriften).toHaveLength(2);
    expect(await code(q("update public.projekt_dokumentation set ersetzt_grund = 'x' where id = $1", [alt.id]))).toBe("55006");
    expect(await code(speichern("pm", { ersetzt: alt.id }))).toBe("PT409");
  });

  it("⑥ formes refusées", async () => {
    expect(await code(speichern("gf", { kw: "2026-51" }))).toBe("22023");
    expect(await code(speichern("gf", { kw: "2026-W54" }))).toBe("22023");
    expect(await code(speichern("gf", { bst: "neu", zonen: [] }))).toBe("22023");
    expect(await code(speichern("gf", { bst: "neu", zonen: [{ zone: "k1", funktion: "a" }, { zone: "k1", funktion: "b" }] }))).toBe("22023");
    expect(await code(speichern("gf", { bst: "neu", zonen: [{ zone: "K 1!", funktion: "a" }] }))).toBe("22023");
    expect(await code(speichern("gf", { bst: "neu", inhalt: [] }))).toBe("22023");
    const [d] = (await lesen("gf")).filter((x) => x.baustelle === "los:l2");
    expect(await code(unterschreiben("tom", d.id, "k1", " "))).toBe("22023");
    expect(await code(unterschreiben("tom", d.id, "k1", "Kai Erfunden", "Teamleiter", "data:image/jpeg;base64,AAAA"))).toBe("22023");
    expect(await code(unterschreiben("tom", d.id, "zz"))).toBe("22023");
  });

  it("⑦ fonctions : SECURITY DEFINER, search_path vide, aides fermées, aucune table de paie", async () => {
    const f = await q(`select p.proname, p.prosecdef, p.proconfig, pg_get_function_identity_arguments(p.oid) a
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'projekt_doku%'`);
    expect(f.length).toBe(8);
    for (const x of f) { expect(x.prosecdef, x.proname).toBe(true); expect(x.proconfig, x.proname).toContain("search_path=\"\""); }
    for (const h of ["projekt_doku_an()", "projekt_doku_pruefen(text)", "projekt_doku_waechter()", "projekt_doku_kein_truncate()", "projekt_doku_json(projekt_dokumentation)"]) {
      expect((await eins(`select has_function_privilege('authenticated', 'public.${h}', 'execute') h`)).h, h).toBe(false);
      expect((await eins(`select has_function_privilege('anon', 'public.${h}', 'execute') h`)).h, h).toBe(false);
    }
    for (const r of ["projekt_doku_lesen(text)", "projekt_doku_unterschreiben(uuid,text,text,text,text)"])
      expect((await eins(`select has_function_privilege('anon', 'public.${r}', 'execute') h`)).h, r).toBe(false);
    const text = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").toLowerCase();
    for (const w of ["lohn_", "lohnsaetze", "zeitkonto", "abwesenheit", "delete from", "drop table", "truncate table"]) expect(text, w).not.toContain(w);
    // « truncate » n'apparaît QUE dans la garde qui le refuse (before truncate / nom de la garde / son message) : aucune instruction TRUNCATE
    const sansGarde = text.replace(/--[^\n]*/g, "").replace(/before truncate/g, "").replace(/projekt_doku_kein_truncate/g, "").replace(/\(truncate verboten\)/g, "");
    expect(sansGarde).not.toContain("truncate");
    const tg = await q(`select tgname, tgtype from pg_trigger where tgrelid = 'public.projekt_dokumentation'::regclass and not tgisinternal order by tgname`);
    expect(tg.map((t) => t.tgname)).toEqual(["projekt_doku_kein_truncate", "projekt_doku_waechter"]);
    expect(tg[0].tgtype & 32).toBe(32);   // TRIGGER_TYPE_TRUNCATE
    expect(tg[0].tgtype & 2).toBe(2);     // BEFORE
  });

  it("⑧ inverse : les portes se ferment, la table et les lignes restent ; re-aller", async () => {
    const vorher = (await zeilen()).length;
    await db.exec(fs.readFileSync(INVERSE, "utf8"));
    expect(await code(lesen("gf"))).toBe("42501");
    expect((await zeilen()).length).toBe(vorher);
    expect((await eins("select count(*)::int n from pg_trigger where tgname = 'projekt_doku_kein_truncate'")).n).toBe(0);   // garde retirée, données gardées
    expect((await eins("select count(*)::int n from pg_trigger where tgname = 'projekt_doku_waechter'")).n).toBe(1);
    await spielen(db, MIG);
    expect((await lesen("gf")).length).toBe(vorher);
    expect(await code(q("truncate public.projekt_dokumentation"))).toBe("42501");   // re-aller : la garde revient
    expect((await zeilen()).length).toBe(vorher);
  });
});
