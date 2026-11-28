// ============================================================
//  AUDIT LOT C (28.11.2026) — 20261128120000 : la Rückgabe d'une fonction « geteilt » dont les DEUX titulaires sont
//  absents le même jour. Monde de la matrice RLS (toutes les migrations, droits de PRODUCTION), d'abord SANS 120000
//  (le bug), puis 120000 jouée (le correctif). Jour de Berlin fixé par le banc (tb.heute). DONNÉES INVENTÉES.
//   ① sans 120000 : la 2e carte « Rückgabe schreiben » (fenêtre de D) retombe sur la Rückgabe de A → PT409 ; D ne
//     reçoit rien ;
//   ② avec 120000 : la 2e saisie va à la fenêtre de D ; chacun lit la sienne ; rejeu et changement par id inchangés ;
//   ③ un seul titulaire absent : le même choix qu'hier ; droits de la fonction identiques ; rejouable.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261128120000_tagesbericht_rueckgabe_geteilt.sql";
const A = "verwaltung", B = "lnb", D = "material";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const code = async (p) => { try { await p; return "ok"; } catch (e) { return e.code || String(e.message || e); } };
const fenster = (wer, von, bis) => rpc(wer, "select public.tagesbericht_fenster_schreiben($1::jsonb, null) r", [JSON.stringify({ von, bis })]);
const rLesen = (wer) => rpc(wer, "select public.tagesbericht_rueckgabe_lesen() r");
const rSchreiben = (wer, r, v = null) => rpc(wer, "select public.tagesbericht_rueckgabe_schreiben($1::jsonb, $2) r", [JSON.stringify(r), v]);
const zuordnung = (i, wer, f, art, rang = null) => q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang)
  values ($1, $2, $3, $4, '2026-01-01', $5)`, [`00000000-0000-4000-8000-0000001281${String(i).padStart(2, "0")}`, KONTEN[wer].sub, f, art, rang]);

async function aufbauen(mitFix) {
  db = await weltAufbauen({ ohne: mitFix ? [] : [MIG] });
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({
    "tagesbericht:modul": "an", "tagesbericht:vertretung": "an", "tagesbericht:rueckgabe": "an" })]);
  await q("select set_config('tb.heute', '2026-12-21', false)");
  await q(`insert into public.tagesbericht_funktionen (id, name, position, geteilt) values ('fg', 'Geteilt G', 1, true), ('fa', 'Funktion A', 2, false)`);
  await zuordnung(1, A, "fg", "haupt"); await zuordnung(2, D, "fg", "haupt"); await zuordnung(3, B, "fg", "vertretung", 1);
  await zuordnung(4, A, "fa", "haupt"); await zuordnung(5, B, "fa", "vertretung", 1);
  await fenster(A, "2026-12-21", "2026-12-23");   // lundi – mercredi
  await fenster(D, "2026-12-22", "2026-12-23");   // mardi – mercredi : les deux absents mardi et mercredi
  await q("select set_config('tb.heute', '2026-12-23', false)");
}
const karten = async (f) => (await rLesen(B)).zu_schreiben.filter((x) => x.funktion_id === f);

describe("① sans 20261128120000 : le bug", () => {
  beforeAll(() => aufbauen(false), 900000);
  it("deux cartes fg ; la 2e saisie retombe sur la Rückgabe de A (PT409) ; D ne reçoit rien", async () => {
    const k = await karten("fg");
    expect(k).toHaveLength(2);
    expect(k.map((x) => x.tage)).toEqual([["2026-12-22", "2026-12-23"], ["2026-12-22", "2026-12-23"]]);
    expect((await rSchreiben(B, { funktion_id: "fg", tag: "2026-12-22", text: "Für die erste" })).version).toBe(1);
    expect(await code(rSchreiben(B, { funktion_id: "fg", tag: "2026-12-22", text: "Für die zweite" }))).toBe("PT409");
    expect((await rLesen(D)).an_mich).toEqual([]);
  });
});

describe("② ③ avec 20261128120000 : le correctif", () => {
  beforeAll(() => aufbauen(true), 900000);
  it("② la 2e saisie va à la 2e fenêtre ; chaque titulaire lit la sienne ; plus de carte vide", async () => {
    const r1 = await rSchreiben(B, { funktion_id: "fg", tag: "2026-12-22", text: "Für die erste" });
    const r2 = await rSchreiben(B, { funktion_id: "fg", tag: "2026-12-22", text: "Für die zweite" });
    expect(r2.id).not.toBe(r1.id);
    const an = async (wer) => (await rLesen(wer)).an_mich.map((x) => x.text);
    expect(await an(A)).toEqual(["Für die erste"]);
    expect(await an(D)).toEqual(["Für die zweite"]);
    const k = await karten("fg");
    expect(k.map((x) => x.rueckgabe && x.rueckgabe.text).sort()).toEqual(["Für die erste", "Für die zweite"]);
    // la non-fuite reste : ni fenêtre ni titulaire dans ce que lit le remplaçant
    expect(Object.keys(k[0]).sort()).toEqual(["funktion", "funktion_id", "rueckgabe", "tage"]);
    // changer par id : sa propre Rückgabe, version, PT409 inchangés
    expect((await rSchreiben(B, { id: r2.id, text: "Für die zweite, geändert" }, 1)).version).toBe(2);
    expect(await code(rSchreiben(B, { id: r2.id, text: "noch einmal" }, 1))).toBe("PT409");
    // une 3e saisie neuve (toutes les fenêtres ont la sienne) : la première, comme hier → PT409 sans version
    expect(await code(rSchreiben(B, { funktion_id: "fg", tag: "2026-12-22", text: "dritte" }))).toBe("PT409");
    expect((await q("select count(*)::int n from public.tagesbericht_rueckgaben where archiviert_am is null")).at(0).n).toBe(2);
  });
  it("③ un seul titulaire absent : le même choix qu'hier ; rejeu identique", async () => {
    const r = await rSchreiben(B, { funktion_id: "fa", tag: "2026-12-21", text: "fa zurück" });
    expect(await rSchreiben(B, { funktion_id: "fa", tag: "2026-12-22", text: "fa zurück" })).toEqual(r);
    expect((await rLesen(A)).an_mich.map((x) => x.text)).toContain("fa zurück");
  });
  it("③ droits identiques à 230000 ; rejouable", async () => {
    const d = (await q(`select has_function_privilege('anon', 'public.tagesbericht_rueckgabe_schreiben(jsonb,integer)', 'execute') anon,
      has_function_privilege('authenticated', 'public.tagesbericht_rueckgabe_schreiben(jsonb,integer)', 'execute') auth,
      has_function_privilege('service_role', 'public.tagesbericht_rueckgabe_schreiben(jsonb,integer)', 'execute') dienst,
      (select prosecdef from pg_proc where oid = to_regprocedure('public.tagesbericht_rueckgabe_schreiben(jsonb,integer)')) definer`))[0];
    expect(d).toEqual({ anon: false, auth: true, dienst: true, definer: true });
    await spielen(db, MIG);
    expect((await q("select count(*)::int n from pg_proc where proname = 'tagesbericht_rueckgabe_schreiben'"))[0].n).toBe(1);
  });
});
