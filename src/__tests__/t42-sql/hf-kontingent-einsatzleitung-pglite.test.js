// ============================================================
//  HOTFIX 3 · 20.11 (M6, ordre écrit du propriétaire) — 20261120130000 : L'EINSATZLEITUNG
//  PILOTE « PLANUNG NACH VERTRAG » DE A À Z, avec son droit EXISTANT
//  sonder.vertrag_kontingent_freigabe (aucun droit neuf).
//  Monde PGlite : TOUTES les migrations (094200 puis 130000), seed, 15 profils Dispo,
//  droits de la PRODUCTION (supabase/baseline/rollenrechte-produktion.json + les trois lignes
//  du droit Freigabe, relevées en prod le 20.11 : administrator, einsatzleiter,
//  geschaeftsfuehrung), matrice et projection scharf, read_from comme en prod
//  (stammdaten.schreiben_ohne_plan = ein, stammdaten.adresse_nur_recht = ein).
//   ① le réglage : l'Einsatzleitung pose Sperre et Toleranz (Verlauf) ; GF et Admin toujours ;
//      Lohn, Teamleiter : 42501 ; AUS (clé durchgehend absente) : rien ;
//   ② le champ h/Woche ohne Vertrag (mitarbeiter[].planKontingentH) : l'Einsatzleitung
//      l'écrit (Mitarbeiter de chantier ET de bureau) ; GF toujours ; Lohn (chantier) refusé ;
//   ③ LE DROIT FREIGABE SEUL suffit : en prod l'Einsatzleitung tient AUSSI le groupe
//      « mitarbeiter » (bereich verwaltung, schreiben.verwaltung) ; le banc le lui retire
//      (geste d'un Administrator) : elle écrit toujours h/Woche, et RIEN d'autre de la fiche
//      (nom seul → 42501 ; nom + h/Woche → h/Woche seul ; ajout d'un Mitarbeiter → rien) ;
//   ④ qui gagne quoi : seuls les trois porteurs du droit tiennent le groupe plan_kontingent ;
//   ⑤ rejouable (×2 → même forme, une ligne) ; ROLLBACK de l'en-tête → l'Einsatzleitung
//      n'écrit plus le champ (le rouge sans le correctif) ;
//   ⑥ le fichier : aucun DELETE, search_path fixé, REVOKE public/anon, garde T12 en tête.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base, PROFILE } from "../w4/_r32.js";
import { setzen as setzenIn, lesen as lesenIn, aendern as aendernIn, U } from "../w4/_ma-schreiben.js";

const DATEI = "20261120130000_hf_vertrag_kontingent_einsatzleitung.sql";
const ROH = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", DATEI), "utf8");
const KEY = "app:stammdaten";
const RECHT = "sonder.vertrag_kontingent_freigabe";
const DURCH = "planung:vertrag_kontingent_durchgehend_1120", SPERRE = "planung:vertrag_kontingent_sperre_1119", TOL = "planung:vertrag_kontingent_toleranz_1120";

const SD = () => ({
  firma: "Musterbau", schreibrechte: {}, kunden: ["Kunde A"], chefTel: "49170000", austritte: {},
  mitarbeiter: [
    { id: "ma-emil", name: "Emil Platzhalter", tel: "1", aktiv: true },
    { id: "ma-bea", name: "Bea Buero", tel: "2", aktiv: true, einsatzbereich: "buero" },
  ],
});
const mitH = (id, h) => (s) => ({ ...s, mitarbeiter: s.mitarbeiter.map((m) => (m.id === id ? { ...m, planKontingentH: h } : m)) });
const mitName = (id, n) => (s) => ({ ...s, mitarbeiter: s.mitarbeiter.map((m) => (m.id === id ? { ...m, name: n } : m)) });
const ma = async (id) => (await lesen()).value.mitarbeiter.find((m) => m.id === id);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (v) => setzenIn(db, KEY, v);
const lesen = () => lesenIn(db, KEY);
const aendern = (wer, fn) => aendernIn(db, wer, KEY, fn);
const als = async (wer, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const fehler = async (p) => { try { await p; return null; } catch (e) { return `${e.code || ""} ${e.message || e}`; } };
const regel = (wer, k, w) => als(wer, async () => (await q("select public.vertrag_kontingent_regelung_setzen($1, $2) as r", [k, w]))[0].r);
const karte = async () => (await q("select value from public.app_config where key = 'read_from'"))[0]?.value || {};
const lese = async (k, wert) => {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  else await q("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [k, wert]);
};
const halt = (wer) => als(wer, async () => (await q("select public.app_state_feld_halt($1) as h", [KEY]))[0].h);
const form = async () => (await q("select form from public.app_state_feldprojektion where grundschluessel = $1", [KEY]))[0].form;

beforeAll(async () => {
  db = await r32Base();
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.query("insert into public.role_permissions (rolle, permission) values ('administrator', $1), ('einsatzleiter', $1), ('geschaeftsfuehrung', $1) on conflict do nothing", [RECHT]);
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  await db.exec("grant execute on function public.app_state_feld_halt(text) to authenticated");
  await lese("stammdaten.schreiben_ohne_plan", "ein");
  await lese("stammdaten.adresse_nur_recht", "ein");
  await lese("planung:vertrag_kontingent_1119", "an");
  const [s] = await q("select feld_scharf from public.app_state_ma_schalter limit 1");
  expect(s.feld_scharf, "la projection est scharf comme en prod").toBe(true);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("HF3 · 20261120130000 — l'Einsatzleitung pilote Planung nach Vertrag de A à Z", () => {
  it("le monde : le droit Freigabe = administrator, einsatzleiter, geschaeftsfuehrung ; le groupe plan_kontingent sur ce seul champ", async () => {
    expect((await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((x) => x.r))
      .toEqual(["administrator", "einsatzleiter", "geschaeftsfuehrung"]);
    expect(await q("select bereiche, rechte, oeffnet from public.app_state_feldgruppe where grundschluessel = $1 and gruppe = 'plan_kontingent'", [KEY]))
      .toEqual([{ bereiche: [], rechte: [RECHT], oeffnet: true }]);
    const f = await form();
    // HF3c 20261120160000, ORDRE ÉCRIT DU PROPRIÉTAIRE 14:56Z (via M3 0v2k) « A, Lohn aussi chantier » :
    // le chantier prend la règle du bureau (ext15 rejouée = point fixe), la Lohnbuchhaltung y gagne ce seul champ.
    expect(f.teile.mitarbeiter.element.andernfalls.teile.planKontingentH).toEqual({ g: ["mitarbeiter", "lohn", "plan_kontingent"] });
    expect(f.teile.mitarbeiter.element.dann.teile.planKontingentH).toEqual({ g: ["mitarbeiter", "lohn", "plan_kontingent"] });
    expect(JSON.stringify(f).match(/plan_kontingent/g)).toHaveLength(2);
  });

  it("① AUS (clé durchgehend absente) : le réglage ne fait rien, même pour l'Einsatzleitung", async () => {
    const v = await karte();
    expect(await regel("einsatzleiter", SPERRE, "an")).toBe(null);
    expect(await karte()).toEqual(v);
  });

  it("① AN : l'Einsatzleitung pose Sperre et Toleranz, une entrée au Verlauf par geste ; GF et Admin toujours", async () => {
    await lese(DURCH, "an");
    expect(await regel("einsatzleiter", SPERRE, "an")).toEqual({ schluessel: SPERRE, vorher: null, nachher: "an" });
    expect(await regel("einsatzleiter", TOL, "25")).toEqual({ schluessel: TOL, vorher: null, nachher: "25" });
    expect(await karte()).toMatchObject({ [SPERRE]: "an", [TOL]: "25" });
    expect(await regel("chefin", TOL, "20")).toMatchObject({ vorher: "25", nachher: "20" });
    expect(await regel("master", SPERRE, "aus")).toMatchObject({ vorher: "an", nachher: null });
    expect(await regel("einsatzleiter", TOL, null)).toMatchObject({ vorher: "20", nachher: null });
    const s = await q("select akteur::text a, ref_text from public.event_log where quelle_key = 'verlauf' and aktion = 'vertrag_kontingent_regelung' order by id");
    expect(s.map((x) => x.a)).toEqual([U.einsatzleiter, U.einsatzleiter, U.chefin, U.master, U.einsatzleiter]);
    expect(await regel("einsatzleiter", "andere:taste", "an").catch((e) => e.code)).toBe("22023");
  });

  it("① sans le droit : Lohn, Teamleiter, Verwaltung 42501 (message : le droit Freigabe) ; rien ne bouge", async () => {
    const v = await karte();
    for (const wer of ["lohn", "teamleiter", "verwaltung"]) {
      expect(await fehler(regel(wer, SPERRE, "an")), wer).toMatch(/^42501 .*Wochenkontingent überschreiten freigeben/);
    }
    expect(await karte()).toEqual(v);
  });

  it("② l'Einsatzleitung écrit h/Woche ohne Vertrag (chantier et bureau) ; GF toujours", async () => {
    await setzen(SD());
    const r1 = await aendern("einsatzleiter", mitH("ma-emil", 12));
    expect(r1, r1.message).toMatchObject({ ok: true });
    expect((await ma("ma-emil")).planKontingentH).toBe(12);
    const r2 = await aendern("einsatzleiter", mitH("ma-bea", 6.5));
    expect(r2, r2.message).toMatchObject({ ok: true });
    expect((await ma("ma-bea")).planKontingentH).toBe(6.5);
    const r3 = await aendern("chefin", mitH("ma-emil", 10));
    expect(r3, r3.message).toMatchObject({ ok: true });
    expect((await ma("ma-emil")).planKontingentH).toBe(10);
    const r4 = await aendern("einsatzleiter", mitH("ma-emil", null));
    expect(r4, r4.message).toMatchObject({ ok: true });
    expect((await ma("ma-emil")).planKontingentH).toBe(null);
  });

  it("② sans le droit : Kraftstoff n'écrit pas h/Woche d'un Mitarbeiter de chantier", async () => {
    await setzen(SD());
    const r = await aendern("kraftstoff", mitH("ma-emil", 12));
    if (!r.ok) expect(["42501", "0ROWS"]).toContain(r.code);
    expect((await ma("ma-emil")).planKontingentH).toBeUndefined();
  });

  it("② HF3c (ordre propriétaire 14:56Z « A, Lohn aussi chantier ») : la Lohnbuchhaltung écrit h/Woche au chantier et au bureau", async () => {
    await setzen(SD());
    const r1 = await aendern("lohn", mitH("ma-emil", 12));
    expect(r1, r1.message).toMatchObject({ ok: true });
    expect((await ma("ma-emil")).planKontingentH).toBe(12);
    const r2 = await aendern("lohn", mitH("ma-bea", 5));
    expect(r2, r2.message).toMatchObject({ ok: true });
    expect((await ma("ma-bea")).planKontingentH).toBe(5);
  });

  it("③ en prod l'Einsatzleitung tient aussi « mitarbeiter » (verwaltung) ; le banc le lui retire", async () => {
    expect(await halt("einsatzleiter")).toEqual(expect.arrayContaining(["mitarbeiter", "plan_kontingent"]));
    await q("delete from public.role_permissions where rolle = 'einsatzleiter' and permission = 'schreiben.verwaltung'");
    const h = await halt("einsatzleiter");
    expect(h).toContain("plan_kontingent");
    expect(h).not.toContain("mitarbeiter");
  });

  it("③ droit Freigabe seul : h/Woche oui ; nom seul → 42501 ; nom + h/Woche → h/Woche seul ; ajout → rien", async () => {
    await setzen(SD());
    const r0 = await aendern("einsatzleiter", mitH("ma-emil", 7));
    expect(r0, r0.message).toMatchObject({ ok: true });
    expect((await ma("ma-emil")).planKontingentH).toBe(7);
    const r1 = await aendern("einsatzleiter", mitName("ma-emil", "Emil Anders"));
    expect(r1.ok).toBe(false);
    expect(r1.code).toBe("42501");
    expect((await ma("ma-emil")).name).toBe("Emil Platzhalter");
    const r2 = await aendern("einsatzleiter", (s) => mitH("ma-emil", 8)(mitName("ma-emil", "Emil Anders")(s)));
    expect(r2, r2.message).toMatchObject({ ok: true });
    expect(await ma("ma-emil")).toMatchObject({ name: "Emil Platzhalter", planKontingentH: 8 });
    const r3 = await aendern("einsatzleiter", (s) => ({ ...s, mitarbeiter: [...s.mitarbeiter, { id: "ma-neu", name: "Neu Person", aktiv: true }] }));
    if (r3.ok) expect(await ma("ma-neu")).toBeUndefined();
    else expect(["42501", "0ROWS"]).toContain(r3.code);
    expect((await lesen()).value.mitarbeiter.map((m) => m.id)).toEqual(["ma-emil", "ma-bea"]);
  });

  it("④ qui gagne : seuls administrator (master), GF (chefin), Einsatzleitung tiennent plan_kontingent", async () => {
    const mit = [];
    for (const d of PROFILE) if ((await halt(d)).includes("plan_kontingent")) mit.push(d);
    expect(mit.sort()).toEqual(["chefin", "einsatzleiter", "master"]);
  });

  it("⑤ rejouable : ×2 → même forme, une seule ligne de groupe", async () => {
    const f = await form();
    await db.exec(ROH);
    expect(await form()).toEqual(f);
    expect((await q("select count(*)::int n from public.app_state_feldgruppe where gruppe = 'plan_kontingent'"))[0].n).toBe(1);
  });

  it("⑤ ROLLBACK de l'en-tête (②), droit Freigabe seul : l'Einsatzleitung n'écrit plus le champ (le rouge sans le correctif)", async () => {
    await setzen(SD());
    await db.exec(`update public.app_state_feldprojektion
        set form = form #- '{teile,mitarbeiter,element,dann,teile,planKontingentH}' #- '{teile,mitarbeiter,element,andernfalls,teile,planKontingentH}'
      where grundschluessel = 'app:stammdaten';
      update public.app_state_feldgruppe set rechte = '{}', oeffnet = false where grundschluessel = 'app:stammdaten' and gruppe = 'plan_kontingent';`);
    const r = await aendern("einsatzleiter", mitH("ma-emil", 12));
    if (!r.ok) expect(["42501", "0ROWS"]).toContain(r.code);
    expect((await ma("ma-emil")).planKontingentH).toBeUndefined();
    await db.exec(ROH);   // le correctif rejoué : la porte se rouvre
    await db.exec("update public.app_state_feldgruppe set rechte = '{sonder.vertrag_kontingent_freigabe}', oeffnet = true where grundschluessel = 'app:stammdaten' and gruppe = 'plan_kontingent'");
    const r2 = await aendern("einsatzleiter", mitH("ma-emil", 12));
    expect(r2, r2.message).toMatchObject({ ok: true });
  });

  it("⑥ le fichier : aucun DELETE, search_path fixé, REVOKE public/anon, garde T12 en tête", () => {
    const t = ROH.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
    expect(t).not.toMatch(/\bdelete\s+from\b|\bdrop\s/i);
    expect(t.match(/set search_path = public, pg_temp/g)).toHaveLength(1);
    expect(t).toMatch(/revoke all on function public\.vertrag_kontingent_regelung_setzen\(text, text\) from public, anon;/);
    expect(t).toMatch(/begin\s+if not coalesce\(\(select c\.value ->> 'planung:vertrag_kontingent_durchgehend_1120' = 'an' from public\.app_config c where c\.key = 'read_from'\), false\) then return null; end if;/);
  });
});
