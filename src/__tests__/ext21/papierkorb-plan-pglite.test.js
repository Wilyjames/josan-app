// ============================================================
//  EXT-21 · 28.10.2026 — 3.5.5 · LE PAPIERKORB DU WOCHENPLAN
//  (20261030340000_ext21_papierkorb_plan.sql).
//
//  Koordinator #30 6477569800 (F2–F5), #20 6477804166 (F1 : Kasten, Tag/Schicht,
//  Personenzeile, plus la suppression totale).
//  ① Kasten : B retiré de A/B/C par plan_woche_schreiben → au Papierkorb, à
//    l'identique de ce que plan_woche_lesen rendait ; restaurer (chefin) → un
//    Kasten en fin de semaine, ses sid d'origine ; une seconde fois refusé.
//  ② Tag/Schicht : un jour planifié vidé (sid gardée) → teil tag ; restaurer
//    → le jour revient sur sa sid ; jour occupé entre-temps → tag_belegt.
//  ③ Personenzeile : une ligne `p` retirée → teil person ; restaurer → en fin.
//  ④ Ganz-Löschung : semaine écrite vide → chaque Kasten ; DELETE plan_wochen
//    et DELETE plan_bloecke hors écriture → chaque Kasten (zeile_geloescht).
//  ⑤ rien ne se perd → rien au Papierkorb ; l'enveloppe garde signature,
//    droits, erreurs ; le noyau n'a plus d'EXECUTE client.
//  ⑥ rôles : restaurer master/chefin seuls ; lire « plan » Admin/GF seuls.
//  ⑦ sid_vorhanden, woche_fehlt ; ⑧ rejouable ; ⑨ coût ≤ 10 ms (médiane).
//  ⑪ Altbestand sans sid : reconnu à son empreinte (kasten:<hash>), restaurable ;
//  ⑫ le Grund d'une Personenzeile vient du Verlauf, dans les deux ordres ;
//  ⑩ F4 A : le LN « <semaine>|<bi> » du Kasten attend le Kasten (kasten_zuerst),
//    puis revient sous le NOUVEL bi ; seule la clef change dans son texte.
//  ROUGE SANS LE FIX : EXT21_PLAN_OHNE=1 (la base sans 340000).
//  29.10.2026 · K3-D2 — ⑨ ROUGE SOUS CHARGE (Train r357, 10,01 ms ; seul vert). Mesuré N=4 (quatre
//  `vitest run` de ce fichier, 4 CPU), ancienne méthode (mur, lecture et JSON dans la fenêtre, 9 essais
//  par côté) : écarts −1,0 / +2,1 / +12,4 / +5,6 ms — 1 sur 4 rouge. Nouvelle méthode (borne 10 ms
//  inchangée), comme ext19 ④ : CPU du fil de PGlite, 17 paires verschränkt, fenêtre = l'appel SQL seul,
//  verrou fichier `../_zeitbank-schloss.js`. PREUVE 10 × N=4 : 40/40 verts, surcoût CPU 0,0…4,0 ms
//  (le CPU du fil avance par pas de 4 ms, tick 250 Hz) ; mur 1,5…4,1 ms. CONTRE-ÉPREUVE : enveloppe
//  plus chère (pg_sleep 15 ms en tête) → CPU 18,8 ms, rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { setzen } from "../w4/_ma-schreiben.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { unterZeitbankSchloss } from "../_zeitbank-schloss.js";

const MIGRATION = "20261030340000_ext21_papierkorb_plan.sql";
const OHNE = process.env.EXT21_PLAN_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e34${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

// Une semaine synthétique, forme compacte (packWeek) : jour = 14 cases, sid en 13.
const tag = (p, d, voll = true) => [voll ? "07:00-16:00" : "", voll ? `Kunde ${p}` : "", voll ? `A-${p}${d}` : "",
  "", "", "", "", "", "", "", "", "", "", `sid-${p}-${d}`];
const zeile = (fn, name) => Array.from({ length: 7 }, () => [fn, name, ""]);
const kasten = (p) => ({ t: Array.from({ length: 7 }, () => `Baustelle ${p}`), a: `Teststraße ${p}`,
  d: Array.from({ length: 7 }, (_, d) => tag(p, d, d < 5)),
  p: [zeile("Vorarbeiter", `Person ${p}1`), zeile("Helfer", `Person ${p}2`)],
  m: [[2, `Bagger ${p}`, "1", "", ""], [3, `Kran ${p}`, "1", "", ""]] });
const MONDAY = "2026-11-02";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const lesenAls = async (rolle, t) => als(rolle, async () => (await q("select public.plan_woche_lesen($1) r", [t]))[0].r);
const schreibenAls = async (rolle, t, woche, gelesen) => als(rolle, async () =>
  (await q("select public.plan_woche_schreiben($1, $2, $3) r", [t, JSON.stringify(woche), gelesen ? JSON.stringify(gelesen) : null]))[0].r);
/** Lit la semaine (admin), applique fn sur les Kästen, écrit. */
async function aendern(t, fn, rolle = "administrator") {
  const l = await lesenAls(rolle, t);
  const woche = structuredClone(l.woche);
  woche.blocks = fn(woche.blocks);
  return schreibenAls(rolle, t, woche, l.gelesen);
}
async function neueWoche(t, n = 3) {
  const P = ["A", "B", "C", "D"].slice(0, n).map((x) => t + x);
  const r = await schreibenAls("administrator", t, { monday: MONDAY, blocks: P.map(kasten) }, null);
  expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  return P;
}
const korb = (t) => q("select * from public.papierkorb where schluessel = $1 order by entfernt_am, teil, eintrag_id", ["plan:week:" + t]);
const zurueckAls = async (rolle, id) => als(rolle, async () => (await q("select public.papierkorb_wiederherstellen($1) r", [id]))[0].r);

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.ext21p@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.ext21p@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① Kasten", () => {
  it("B retiré de A/B/C : au Papierkorb tel que lu ; restaurer → en fin de semaine, ses sid ; deux fois refusé", async () => {
    const T = "2026-W45k";
    const [, B] = await neueWoche(T);
    const vorher = (await lesenAls("administrator", T)).woche.blocks[1];
    expect((await aendern(T, (b) => [b[0], b[2]])).ok).toBe(true);
    const k = await korb(T);
    expect(k.length, JSON.stringify(k.map((z) => z.teil))).toBe(1);
    expect(k[0]).toMatchObject({ domaene: "plan", teil: "kasten", eintrag_id: `sid-${B}-0`, quelle: "plan_schreiben",
      entfernt_von: SUB.administrator });
    expect(k[0].daten).toEqual(vorher);
    expect(k[0].bezeichnung).toContain(`Baustelle ${B}`);
    const r = await zurueckAls("geschaeftsfuehrung", k[0].id);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true, teil: "kasten" });
    const nach = (await lesenAls("administrator", T)).woche.blocks;
    expect(nach.length).toBe(3);
    expect(nach[2]).toEqual(vorher);
    expect((await zurueckAls("geschaeftsfuehrung", k[0].id)).grund).toBe("schon_wiederhergestellt");
    // FRAGE C (#20 6478885382) : une ligne au Verlauf, une seule
    const ev = await q("select * from public.event_log where ref_id = $1", [k[0].id]);
    expect(ev.map((e) => [e.domaene, e.aktion, e.akteur])).toEqual([["plan", "papierkorb_wiederhergestellt", SUB.geschaeftsfuehrung]]);
    expect((await korb(T)).length, "restaurer ne dépose rien").toBe(1);
  }, 120000);

  it("Zeile löschen (le dernier Kasten) : déposé aussi", async () => {
    const T = "2026-W45z";
    const [, , C] = await neueWoche(T);
    expect((await aendern(T, (b) => b.slice(0, 2))).ok).toBe(true);
    expect((await korb(T)).map((z) => [z.teil, z.eintrag_id])).toEqual([["kasten", `sid-${C}-0`]]);
  }, 120000);
});

describe("② Tag/Schicht", () => {
  it("un jour planifié vidé (sid gardée) → teil tag ; restaurer → il revient ; occupé → tag_belegt", async () => {
    const T = "2026-W45t";
    const [A] = await neueWoche(T);
    const vorher = (await lesenAls("administrator", T)).woche.blocks[0];
    // comme delSchichtAusfuehren : champs vidés, titre vidé, matériel du jour retiré
    const leer = (b) => { b[0].d[2] = ["", "", "", "", "", "", "", "", "", "", "", "", "", `sid-${A}-2`]; b[0].t[2] = "";
      b[0].m = b[0].m.filter((x) => Number(x[0]) !== 2); return b; };
    expect((await aendern(T, leer)).ok).toBe(true);
    const k = await korb(T);
    expect(k.map((z) => [z.teil, z.eintrag_id])).toEqual([["tag", `sid-${A}-2`]]);
    expect(k[0].daten.tag).toEqual(vorher.d[2]);
    expect(k[0].daten.t).toBe(vorher.t[2]);
    expect(k[0].daten.p).toEqual(vorher.p.map((z) => z[2]));
    expect(k[0].daten.m, "le matériel du jour suit le jour").toEqual([[2, `Bagger ${A}`, "1", "", ""]]);
    expect(await zurueckAls("administrator", k[0].id)).toMatchObject({ ok: true });
    const zurueck = (await lesenAls("administrator", T)).woche.blocks[0];
    const sortiert = (m) => [...m].sort((a, b) => Number(a[0]) - Number(b[0]));
    expect({ ...zurueck, m: sortiert(zurueck.m) }).toEqual({ ...vorher, m: sortiert(vorher.m) });
    expect(zurueck.m.length, "pas de doublon").toBe(vorher.m.length);
    // à nouveau vidé, puis réoccupé : la restauration n'écrase pas
    expect((await aendern(T, leer)).ok).toBe(true);
    expect((await aendern(T, (b) => { b[0].d[2][0] = "08:00-12:00"; return b; })).ok).toBe(true);
    const z2 = (await korb(T)).find((z) => !z.wiederhergestellt_am);
    expect((await zurueckAls("administrator", z2.id)).grund).toBe("tag_belegt");
  }, 120000);
});

describe("③ Personenzeile", () => {
  it("une ligne retirée → teil person ; restaurer → en fin du Kasten", async () => {
    const T = "2026-W45p";
    const [A] = await neueWoche(T);
    const vorher = (await lesenAls("administrator", T)).woche.blocks[0];
    expect((await aendern(T, (b) => { b[0].p = [b[0].p[1]]; return b; })).ok).toBe(true);
    const k = await korb(T);
    expect(k.map((z) => [z.teil, z.eintrag_id])).toEqual([["person", `sid-${A}-0`]]);
    expect(k[0].daten).toEqual({ zeile: vorher.p[0], index: 0 });
    expect(k[0].bezeichnung).toContain(`Person ${A}1`);
    expect(await zurueckAls("geschaeftsfuehrung", k[0].id)).toMatchObject({ ok: true });
    expect((await lesenAls("administrator", T)).woche.blocks[0].p).toEqual([vorher.p[1], vorher.p[0]]);
  }, 120000);

  it("un nom changé dans une ligne (même nombre de lignes) : rien au Papierkorb", async () => {
    const T = "2026-W45n";
    await neueWoche(T);
    expect((await aendern(T, (b) => { b[0].p[0][1][1] = "Jemand Anders"; return b; })).ok).toBe(true);
    expect(await korb(T)).toEqual([]);
  }, 120000);
});

describe("④ Ganz-Löschung", () => {
  it("Gesamte Einsatzplanung (semaine écrite vide) : chaque Kasten", async () => {
    const T = "2026-W46g";
    const P = await neueWoche(T);
    expect((await aendern(T, () => [])).ok).toBe(true);
    expect((await korb(T)).map((z) => z.eintrag_id).sort()).toEqual(P.map((p) => `sid-${p}-0`));
  }, 120000);

  it("DELETE de plan_wochen / plan_bloecke hors écriture : chaque Kasten, zeile_geloescht, une fois", async () => {
    const T = "2026-W46d", T2 = "2026-W46e";
    const P = await neueWoche(T);
    const vorher = (await lesenAls("administrator", T)).woche.blocks;
    await db.query("delete from public.plan_wochen where tag = $1", [T]);
    const k = await korb(T);
    expect(k.map((z) => z.eintrag_id).sort()).toEqual(P.map((p) => `sid-${p}-0`));
    expect(k.every((z) => z.quelle === "zeile_geloescht")).toBe(true);
    expect(k.find((z) => z.eintrag_id === `sid-${P[1]}-0`).daten).toEqual(vorher[1]);
    // la cascade (baustelle_tabellen_loeschen) efface schichten puis plan_bloecke,
    // dans une transaction, puis (cas 2) dans deux
    const P2 = await neueWoche(T2, 3);
    await db.exec("begin");
    await db.query("delete from public.schichten where block_id in (select b.id from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 and b.block_index = 2)", [T2]);
    await db.query("delete from public.plan_bloecke b using public.plan_wochen w where w.id = b.woche_id and w.tag = $1 and b.block_index = 2", [T2]);
    await db.exec("commit");
    await db.query("delete from public.schichten where block_id in (select b.id from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 and b.block_index = 0)", [T2]);
    await db.query("delete from public.plan_bloecke b using public.plan_wochen w where w.id = b.woche_id and w.tag = $1 and b.block_index = 0", [T2]);
    const k2 = await korb(T2);
    expect(k2.map((z) => z.eintrag_id).sort()).toEqual([`sid-${P2[0]}-0`, `sid-${P2[2]}-0`]);
    expect(k2.every((z) => z.daten.d.length === 7), "les jours, lus avant la première suppression").toBe(true);
  }, 120000);
});

describe("⑤ l'enveloppe", () => {
  it("rien ne se perd → rien au Papierkorb", async () => {
    const T = "2026-W47r";
    await neueWoche(T);
    expect((await aendern(T, (b) => { b[1].d[0][1] = "Kunde neu"; b.push(kasten(T + "X")); return b; })).ok).toBe(true);
    expect(await korb(T)).toEqual([]);
  }, 120000);
  it("signature, droits, erreurs : comme avant ; le noyau sans EXECUTE client", async () => {
    const f = await q(`select p.proname, pg_get_function_identity_arguments(p.oid) a, pg_get_function_result(p.oid) r,
      has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('anon', p.oid, 'execute') anon
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('plan_woche_schreiben', 'plan_woche_schreiben_kern')
      order by 1`);
    expect(f).toEqual([
      { proname: "plan_woche_schreiben", a: "p_tag text, p_woche jsonb, p_gelesen jsonb", r: "jsonb", auth: true, anon: false },
      { proname: "plan_woche_schreiben_kern", a: "p_tag text, p_woche jsonb, p_gelesen jsonb", r: "jsonb", auth: false, anon: false },
    ]);
    const e = await als("mitarbeiter", () => fehler(q("select public.plan_woche_schreiben('2026-W47x', '{\"monday\":\"2026-11-16\",\"blocks\":[]}'::jsonb, null)")));
    expect(e && e.code).toBe("42501");
    const e2 = await als("administrator", () => fehler(q("select public.plan_woche_schreiben('2026-W47x', '[]'::jsonb, null)")));
    expect(e2 && e2.code).toBe("22023");
    const T = "2026-W47e";
    await neueWoche(T);
    expect((await schreibenAls("administrator", T, { monday: MONDAY, blocks: [] }, null)).code).toBe("erst_lesen");
    expect(await korb(T)).toEqual([]);
  }, 120000);
});

describe("⑥ rôles", () => {
  it("restaurer « plan » : master/chefin seuls ; lire : Admin/GF seuls", async () => {
    const T = "2026-W48r";
    await neueWoche(T);
    expect((await aendern(T, (b) => b.slice(1))).ok).toBe(true);
    const [z] = await korb(T);
    for (const r of ROLLEN) {
      const soll = ["administrator", "geschaeftsfuehrung"].includes(r);
      const n = await als(r, async () => (await q("select count(*)::int n from public.papierkorb where id = $1", [z.id]))[0].n);
      expect(n, `${r} lit`).toBe(soll ? 1 : 0);
      if (soll) continue;
      const e = await als(r, () => fehler(q("select public.papierkorb_wiederherstellen($1)", [z.id])));
      expect(e && e.code, `${r} restaure`).toBe("42501");
    }
  }, 300000);
});

describe("⑦ refus nommés", () => {
  it("sid_vorhanden / woche_fehlt", async () => {
    const T = "2026-W48s";
    await neueWoche(T);
    expect((await aendern(T, (b) => b.slice(1))).ok).toBe(true);
    const [z] = await korb(T);
    // la sid revient par un autre chemin (Kasten recopié) : rien n'est écrasé
    expect((await aendern(T, (b) => [...b, z.daten])).ok).toBe(true);
    expect((await zurueckAls("administrator", z.id)).grund).toBe("sid_vorhanden");
    const T2 = "2026-W48w";
    await neueWoche(T2, 1);
    await db.query("delete from public.plan_wochen where tag = $1", [T2]);
    const [z2] = await korb(T2);
    expect((await zurueckAls("administrator", z2.id)).grund).toBe("woche_fehlt");
  }, 120000);
});

describe("⑩ F4 A : le LN du Kasten suit le Kasten", () => {
  it("kasten_zuerst, puis la clef <semaine>|<bi> devient le nouvel bi ; le reste à l'octet", async () => {
    const T = "2026-W50l";
    await neueWoche(T);
    const E = { baustelleKey: `${T}|1`, nr: "LN-0815", notiz: "Grüße ✓ |10 bleibt", kasten: `${T}|10` };
    await setzen(db, "state:ln", { [`${T}|0`]: { baustelleKey: `${T}|0`, nr: "LN-0001" }, [`${T}|1`]: E });
    const v = Number((await q("select version from public.app_state where key = 'state:ln'"))[0].version);
    const g = await als("administrator", async () => (await q("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4, $5) r",
      ["state:ln", JSON.stringify({ [`${T}|0`]: { baustelleKey: `${T}|0`, nr: "LN-0001" } }), v, [`${T}|1`], "Baustelle gelöscht"]))[0].r);
    expect(g).toMatchObject({ ok: true });
    expect((await aendern(T, (b) => [b[0], b[2]])).ok).toBe(true);
    const [ln] = await q("select * from public.papierkorb where domaene = 'ln' and eintrag_id = $1", [`${T}|1`]);
    const [ka] = await korb(T);
    expect(ka.herkunft).toEqual({ tag: T, bi: 1 });
    expect(await zurueckAls("geschaeftsfuehrung", ln.id)).toEqual({ ok: false, grund: "kasten_zuerst" });
    expect(await zurueckAls("geschaeftsfuehrung", ka.id)).toMatchObject({ ok: true, bi: 2 });
    const r = await zurueckAls("geschaeftsfuehrung", ln.id);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true, umgeschluesselt: { von: `${T}|1`, nach: `${T}|2` } });
    const wert = (await q("select value from public.app_state where key = 'state:ln'"))[0].value;
    expect(JSON.parse(wert)[`${T}|2`]).toEqual({ ...E, baustelleKey: `${T}|2` });
    expect(JSON.parse(wert)[`${T}|1`]).toBeUndefined();
    expect(wert).toContain(JSON.stringify({ ...E, baustelleKey: `${T}|2` }));
    const [ev] = await q("select * from public.event_log where ref_id = $1", [ln.id]);
    expect(ev).toMatchObject({ domaene: "ln", aktion: "papierkorb_wiederhergestellt", grund: "Baustelle gelöscht" });
    expect(ev.payload.umgeschluesselt).toEqual({ von: `${T}|1`, nach: `${T}|2` });
  }, 120000);
});

describe("⑪ Altbestand sans sid", () => {
  it("B (sans sid) retiré de A/B/C : déposé (kasten:<hash>), restaurable ; un Kasten changé n'est pas pris pour retiré", async () => {
    const T = "2026-W51o";
    const ohneSid = (p) => { const k = kasten(p); k.d = k.d.map((t) => t.slice(0, 13)); return k; };
    const P = ["A", "B", "C"].map((x) => T + x);
    expect((await schreibenAls("administrator", T, { monday: MONDAY, blocks: P.map(ohneSid) }, null)).ok).toBe(true);
    const vorher = (await lesenAls("administrator", T)).woche.blocks[1];
    // un autre Kasten change en même temps : seul B manque
    expect((await aendern(T, (b) => { b[2].d[0][1] = "Kunde neu"; return [b[0], b[2]]; })).ok).toBe(true);
    const k = await korb(T);
    expect(k.length, JSON.stringify(k.map((z) => z.eintrag_id))).toBe(1);
    expect(k[0].eintrag_id).toMatch(/^kasten:/);
    expect(k[0].daten).toEqual(vorher);
    expect(await zurueckAls("geschaeftsfuehrung", k[0].id)).toMatchObject({ ok: true, bi: 2 });
    expect((await lesenAls("administrator", T)).woche.blocks[2]).toEqual(vorher);
  }, 120000);
});

describe("⑫ le Grund d'une Personenzeile (par le Verlauf)", () => {
  const verlauf = (T, grund) => db.query(`insert into public.event_log (am, typ, domaene, aktion, akteur, ref_text, payload)
    values (now(), 'plan.personenzeile_geloescht', 'plan', 'personenzeile_geloescht', $1, $2, $3)`,
    [SUB.administrator, T, JSON.stringify({ details: { bi: 0, pi: 0, grund } })]);
  it("le Verlauf d'abord, puis l'écriture", async () => {
    const T = "2026-W51g";
    await neueWoche(T);
    await verlauf(T, "krank gemeldet");
    expect((await aendern(T, (b) => { b[0].p = [b[0].p[1]]; return b; })).ok).toBe(true);
    expect((await korb(T)).map((z) => [z.teil, z.grund])).toEqual([["person", "krank gemeldet"]]);
  }, 120000);
  it("l'écriture d'abord, puis le Verlauf", async () => {
    const T = "2026-W51h";
    await neueWoche(T);
    expect((await aendern(T, (b) => { b[0].p = [b[0].p[1]]; return b; })).ok).toBe(true);
    expect((await korb(T))[0].grund).toBeNull();
    await verlauf(T, "Doppelt eingetragen");
    expect((await korb(T)).map((z) => [z.teil, z.grund])).toEqual([["person", "Doppelt eingetragen"]]);
  }, 120000);
  it("un Verlauf d'une autre semaine ne touche rien", async () => {
    const T = "2026-W51i";
    await neueWoche(T);
    expect((await aendern(T, (b) => { b[0].p = [b[0].p[1]]; return b; })).ok).toBe(true);
    await verlauf("2026-W51x", "fremd");
    expect((await korb(T))[0].grund).toBeNull();
  }, 120000);
});

// en dernier : ⑧ rejoue le fichier (sans le fix, il l'installerait pour la suite)
describe("⑧ rejouable, ⑨ coût", () => {
  it("rejouer la migration ne change rien (le noyau reste le noyau)", async () => {
    await db.exec(readFileSync(`supabase/migrations/${MIGRATION}`, "utf8"));
    const n = await q("select count(*)::int n from pg_proc where proname in ('plan_woche_schreiben', 'plan_woche_schreiben_kern', 'papierkorb_wiederherstellen', 'papierkorb_wiederherstellen_listen')");
    expect(n[0].n).toBe(4);
    const T = "2026-W49x";
    await neueWoche(T);
    expect((await aendern(T, (b) => b.slice(1))).ok).toBe(true);
    expect((await korb(T)).length).toBe(1);
  }, 120000);

  it("plan_woche_schreiben sans perte : surcoût médian ≤ 10 ms (12 Kästen)", async () => {
    // 29.10.2026 · K3-D2 (Koordinator 6495596328) : ⑨ rougissait sous charge (10,01 ms, Train r357), vert seul.
    // Même méthode que ext19 ④ (K4-BANK-FLAKE dd097f0de) : CPU du FIL de PGlite (memory://, un fil, une
    // session — ni E/S ni attente de verrou), paires VERSCHRANKT, médiane des différences ; lecture, clone et
    // JSON.stringify AVANT la fenêtre ; rôle et claims posés AVANT : la fenêtre = l'appel SQL seul. Le verrou
    // fichier sérialise les fenêtres entre processus. La borne de 10 ms ne bouge pas ; le mur reste au rapport.
    expect(typeof process.threadCpuUsage, "Node sans threadCpuUsage : la mesure n'aurait pas d'horloge").toBe("function");
    const T = "2026-W49c";
    const P = Array.from({ length: 12 }, (_, i) => `${T}-${i}`);
    expect((await schreibenAls("administrator", T, { monday: MONDAY, blocks: P.map(kasten) }, null)).ok).toBe(true);
    const fadenMs = () => { const u = process.threadCpuUsage(); return (u.user + u.system) / 1000; };
    const median = (l) => { const t = [...l].sort((a, b) => a - b); return t.length % 2 ? t[(t.length - 1) / 2] : (t[t.length / 2 - 1] + t[t.length / 2]) / 2; };
    const SQL = { mit: "select public.plan_woche_schreiben($1, $2, $3) r", ohne: "select public.plan_woche_schreiben_kern($1, $2, $3) r" };
    const messen = async (weg, k) => {
      const l = await lesenAls("administrator", T);
      const w = structuredClone(l.woche); w.blocks[k % 12].d[0][1] = `K${weg}${k}`;
      const args = [T, JSON.stringify(w), JSON.stringify(l.gelesen)];
      await db.query("select set_config('request.jwt.claims', $1, false)",
        [JSON.stringify({ sub: SUB.administrator, user_role: "administrator", role: "authenticated" })]);
      if (weg === "mit") await db.exec("set role authenticated");   // le noyau n'a plus d'EXECUTE client : appelé en propriétaire, mêmes claims
      try {
        const w0 = performance.now(), c0 = fadenMs();
        const r = (await q(SQL[weg], args))[0].r;
        const m = { cpu: fadenMs() - c0, wand: performance.now() - w0 };
        expect(r.ok, JSON.stringify(r)).toBe(true);
        return m;
      } finally {
        await db.exec("reset role");
        await db.query("select set_config('request.jwt.claims', '', false)");
      }
    };
    const mehr = [], wand = [], ohneCpu = [];
    const { warteMs } = await unterZeitbankSchloss(async () => {
      await messen("mit", 0); await messen("ohne", 0);   // échauffement, hors compte
      for (let k = 1; k <= 17; k++) {
        let a, b;
        if (k % 2) { b = await messen("ohne", k); a = await messen("mit", k); }
        else { a = await messen("mit", k); b = await messen("ohne", k); }
        mehr.push(a.cpu - b.cpu); wand.push(a.wand - b.wand); ohneCpu.push(b.cpu);
      }
    });
    const bericht = median(mehr);
    process.stderr.write(`[ext21 plan] surcoût enveloppe CPU ${bericht.toFixed(1)} ms (médiane de 17 paires), noyau seul CPU ${median(ohneCpu).toFixed(1)} ms`
      + ` · Wanduhr ${median(wand).toFixed(1)} ms · Schloss ${Math.round(warteMs)} ms\n`);
    expect(median(ohneCpu), "horloge CPU muette").toBeGreaterThan(1);
    expect(bericht).toBeLessThanOrEqual(10);
  }, 300000);
});
