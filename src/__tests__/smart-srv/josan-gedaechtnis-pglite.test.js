// ============================================================
//  12.11.2026 · SUITE JOSAN G8 — 20261112431320 : l'historique (questions seules), les favoris
//  et les veilles de Josan sur le COMPTE, sous un vrai Postgres (PGlite), monde team-t2k
//  (comptes INVENTÉS), avec le vrai client (`gedaechtnisRepository.js`) et les vraies
//  règles de `lib/assistent/gedaechtnis.js` et `veille.js`.
//  ① AUS (défaut) : refus du serveur (42501), rien n'est rangé ;
//  ② EIN : une question posée sur l'appareil A se lit sur l'appareil B du même compte,
//     sans les phrases de la réponse ; un autre compte ne lit rien ; anon et un compte
//     inactif sont refusés ; la table est illisible en direct ; aucun droit DELETE ;
//  ③ plafonds et formes refusés (22023), `saetze` refusé ; `stand` périmé → PT409 (40001 avant 432560) ;
//  ④ fusion de deux appareils : une étoile ôtée reste ôtée ; une veille annoncée le reste ;
//  ⑤ « Verlauf leeren » pose geleert_am, rien n'est effacé ; 90 jours ;
//  ⑥ la migration : additive, rejouable, droits.
//  Rouge sans 431320 (M_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import { gedaechtnisSpeicher } from "../../modules/smart/gedaechtnisRepository.js";
import { verlaufMerken, verlaufLesen, verlaufEintrag, verlaufLeeren, favoritUmschalten, favoritenLesen } from "../../lib/assistent/gedaechtnis.js";
import { wacheNeu, wacheMerken, wachenLesen, wachenGemeldet } from "../../lib/assistent/veille.js";

export const GEDAECHTNIS = "20261112431320_josan_gedaechtnis.sql";
const ROT = process.env.M_ROT === "1";
let db;

const schalter = (wert) => db.query(
  "insert into public.app_config (key, value) values ('read_from', jsonb_build_object('josan.gedaechtnis', $1::text)) "
  + "on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object('josan.gedaechtnis', $1::text)", [wert]);

function geraet(wer) {
  const m = new Map();
  const lokal = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, _m: m };
  const rpc = (name, args) => als(db, wer, () => db.query(`select public.${name}(${Object.keys(args).map((k, i) => `${k} => $${i + 1}`).join(", ")}) r`,
    Object.values(args).map((v) => (v !== null && typeof v === "object" ? JSON.stringify(v) : v)))).then((x) => x.rows[0].r, (e) => { const f = new Error(e.message); f.code = e.code; throw f; });
  const sp = gedaechtnisSpeicher({ lokal, rpc, konto: async () => (wer ? KONTEN[wer].sub : null) });
  return { sp, lokal, rpc };
}
const code = (p) => p.then(() => "ok", (e) => e.code);
const JETZT = new Date().toISOString();
const frage = (text, zeit = JETZT) => verlaufEintrag({ text, saetze: ["Anna Muster arbeitet 8 h in Kandel."], zeit });

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(GEDAECHTNIS);
  db = await weltAufbauen({ ohne: ROT ? [GEDAECHTNIS] : [] });
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① AUS par défaut", () => {
  it("les deux portes refusent 42501 ; rien n'est rangé", async () => {
    const { rpc } = geraet("tom");
    expect(await code(rpc("josan_gedaechtnis_lesen", { p_art: "verlauf" }))).toBe("42501");
    expect(await code(rpc("josan_gedaechtnis_schreiben", { p_art: "verlauf", p_wert: [], p_stand: 0, p_leeren: false }))).toBe("42501");
    expect((await db.query("select count(*)::int n from public.josan_gedaechtnis")).rows[0].n).toBe(0);
  });
});

describe("② EIN : le même compte sur deux appareils, et lui seul", () => {
  it("une question posée sur A se lit sur B, SANS les phrases de la réponse", async () => {
    await schalter("ein");
    const a = geraet("tom"), b = geraet("tom");
    expect(await a.sp.laden()).toBe(true);
    expect(verlaufMerken(a.sp, frage("Wer arbeitet heute in Kandel?"))).toHaveLength(1);
    await a.sp.warten();
    const roh = (await db.query("select wert from public.josan_gedaechtnis where art = 'verlauf'")).rows[0].wert;
    expect(roh).toHaveLength(1);
    expect(roh[0].saetze).toBeUndefined();
    expect(JSON.stringify(roh)).not.toContain("Anna Muster");
    expect(await b.sp.laden()).toBe(true);
    expect(verlaufLesen(b.sp).map((x) => x.text)).toEqual(["Wer arbeitet heute in Kandel?"]);
    expect(verlaufLesen(a.sp)[0].saetze).toEqual(["Anna Muster arbeitet 8 h in Kandel."]);   // A garde sa réponse
  });
  it("un autre compte (Eva) ne lit rien ; anon et un compte inactif sont refusés ; liste inconnue 22023", async () => {
    const e = geraet("eva");
    expect(await e.sp.laden()).toBe(true);
    expect(verlaufLesen(e.sp)).toEqual([]);
    expect(await code(geraet(null).rpc("josan_gedaechtnis_lesen", { p_art: "verlauf" }))).toBe("42501");
    expect(await code(geraet("alt").rpc("josan_gedaechtnis_lesen", { p_art: "verlauf" }))).toBe("42501");
    expect(await code(geraet("tom").rpc("josan_gedaechtnis_lesen", { p_art: "auftraege" }))).toBe("22023");
  });
  it("la table est illisible en direct ; un DELETE direct n'efface rien ; anon sans porte", async () => {
    expect(["42501", 0]).toContain(await als(db, "eva", () => db.query("select count(*)::int r from public.josan_gedaechtnis")).then((x) => x.rows[0].r, (er) => er.code));
    // Le monde redonne les droits de table que Supabase pose par défaut (supabaseTischrechte) : la RLS juge seule.
    const vor = (await db.query("select count(*)::int n from public.josan_gedaechtnis")).rows[0].n;
    expect(["42501", 0]).toContain(await als(db, "tom", () => db.query("delete from public.josan_gedaechtnis")).then((x) => x.affectedRows || 0, (er) => er.code));
    expect((await db.query("select count(*)::int n from public.josan_gedaechtnis")).rows[0].n).toBe(vor);
    const r = (await db.query(`select
      has_table_privilege('anon', 'public.josan_gedaechtnis', 'SELECT') s_anon,
      has_function_privilege('anon', 'public.josan_gedaechtnis_lesen(text)', 'EXECUTE') l_anon,
      has_function_privilege('anon', 'public.josan_gedaechtnis_schreiben(text, jsonb, integer, boolean)', 'EXECUTE') s_anon_f,
      has_function_privilege('authenticated', 'public.josan_gedaechtnis_lesen(text)', 'EXECUTE') l_auth,
      has_function_privilege('authenticated', 'public.josan_gedaechtnis_garde(text)', 'EXECUTE') g_auth`)).rows[0];
    expect(r).toEqual({ s_anon: false, l_anon: false, s_anon_f: false, l_auth: true, g_auth: false });
  });
});

describe("③ formes, plafonds, stand", () => {
  const ecrire = (wert, stand) => geraet("eva").rpc("josan_gedaechtnis_schreiben", { p_art: "favoriten", p_wert: wert, p_stand: stand, p_leeren: false });
  it("plafonds et formes refusés ; `saetze` refusé dans l'historique", async () => {
    expect(await code(ecrire(Array.from({ length: 21 }, (_, i) => "F" + i), 0))).toBe("22023");
    expect(await code(ecrire([{ text: "x" }], 0))).toBe("22023");
    expect(await code(geraet("eva").rpc("josan_gedaechtnis_schreiben", { p_art: "verlauf", p_wert: [{ text: "x", zeit: JETZT, saetze: ["y"] }], p_stand: 0, p_leeren: false }))).toBe("22023");
    expect(await code(geraet("eva").rpc("josan_gedaechtnis_schreiben", { p_art: "wachen", p_wert: [{ id: "w", art: "ln", stand: "erfunden" }], p_stand: 0, p_leeren: false }))).toBe("22023");
  });
  it("une écriture d'après un stand périmé : PT409 (et non 40001, que PostgREST 14 rejoue sans fin)", async () => {
    expect(await code(ecrire(["Was fehlt?"], 0))).toBe("ok");
    expect(await code(ecrire(["Was fehlt?", "Wer kann?"], 0))).toBe("PT409");
  });
});

describe("④ fusion de deux appareils", () => {
  it("une étoile ôtée sur A reste ôtée, même si B ne l'a pas encore vu", async () => {
    const a = geraet("tom"), b = geraet("tom");
    await a.sp.laden(); await b.sp.laden();
    favoritUmschalten(a.sp, "Was fehlt?"); favoritUmschalten(a.sp, "Wer kann morgen?");
    await a.sp.warten(); await b.sp.laden();
    expect(favoritenLesen(b.sp).sort()).toEqual(["Was fehlt?", "Wer kann morgen?"]);
    favoritUmschalten(a.sp, "Was fehlt?");                      // A l'ôte
    favoritUmschalten(b.sp, "Tageslage");                        // B en ajoute une autre, sans avoir relu
    await a.sp.warten(); await b.sp.warten(); await a.sp.laden();
    expect(favoritenLesen(a.sp).sort()).toEqual(["Tageslage", "Wer kann morgen?"]);
  });
  it("une veille annoncée sur A n'est plus « à annoncer » sur B : la cloche ne sonne qu'une fois", async () => {
    const a = geraet("tom"), b = geraet("tom");
    await a.sp.laden(); await b.sp.laden();
    const w = wacheNeu({ text: "LN Hanau", art: "ln", ziel: "Hanau", jetzt: "2026-11-12T08:00:00.000Z" });
    wacheMerken(a.sp, w);
    await a.sp.warten(); await b.sp.laden();
    expect(wachenLesen(b.sp).map((x) => [x.id, x.gemeldet])).toEqual([[w.id, false]]);
    wachenGemeldet(a.sp, [w.id]);
    await a.sp.warten(); await b.sp.laden();
    expect(wachenLesen(b.sp).find((x) => x.id === w.id).gemeldet).toBe(true);
  });
});

describe("⑤ vider, 90 jours", () => {
  it("« Verlauf leeren » pose geleert_am : rien n'est effacé, rien ne revient d'un autre appareil", async () => {
    const a = geraet("tom"), b = geraet("tom");
    await a.sp.laden(); await b.sp.laden();
    expect(verlaufLesen(b.sp).length).toBeGreaterThan(0);
    verlaufLeeren(a.sp);
    await a.sp.warten();
    const z = (await db.query("select geleert_am, jsonb_array_length(wert) n from public.josan_gedaechtnis where art = 'verlauf' and konto = $1", [KONTEN.tom.sub])).rows[0];
    expect(z.geleert_am).not.toBeNull();
    expect(z.n).toBe(0);
    await b.sp.laden();
    expect(verlaufLesen(b.sp)).toEqual([]);
  });
  it("une question de plus de 90 jours tombe", async () => {
    const a = geraet("tom");
    await a.sp.laden();
    verlaufMerken(a.sp, frage("Uralt?", new Date(Date.now() - 100 * 86400000).toISOString()));
    verlaufMerken(a.sp, frage("Heute?", new Date().toISOString()));
    await a.sp.warten();
    const roh = (await db.query("select wert from public.josan_gedaechtnis where art = 'verlauf' and konto = $1", [KONTEN.tom.sub])).rows[0].wert;
    expect(roh.map((x) => x.text)).toEqual(["Heute?"]);
  });
});

describe("⑥ la migration", () => {
  const sql = readFileSync(new URL(`../../../supabase/migrations/${GEDAECHTNIS}`, import.meta.url), "utf8");
  it("additive : aucun DELETE, aucun DROP, aucune autre table touchée ; rejouable", async () => {
    const code0 = sql.replace(/--.*$/gm, "");
    expect(/\bdelete\s+from\b/i.test(code0)).toBe(false);
    expect(/\bdrop\s+(table|function|policy)\b/i.test(code0)).toBe(false);
    expect(/smart_konto_ablage/.test(code0)).toBe(false);
    await db.exec(sql);                                          // rejouée : pas d'erreur
  });
});
