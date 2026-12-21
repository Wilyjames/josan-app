// ============================================================
//  N1 (13.12.2026, lot réseau) — LES PARCOURS PERMIS DU NETZ DONNENT LE BON RÉSULTAT (monde m2-s-droits : toutes les
//  migrations, droits de production, 15 profils Büro, 2 Mitarbeiter ; chaque appel dans la session REST du compte).
//  Le balayage (n1-netz-balayage-pglite) prouve les refus et l'absence d'erreur brute ; ici, avec des données :
//  ① Glocke : la GF sonne un profil (dispo:qm) → la ligne arrive chez QM, pas chez LN-Management ; un Mitarbeiter
//     qui sonne un autre Mitarbeiter n'écrit rien ; la GF retire sa cloche → zurueckgezogen_am posé ; le doublon (même
//     id, même contenu) ne fait pas deux lignes ;
//  ② Abläufe : la GF écrit un modèle → tagesbericht_ablaeufe_lesen le rend (GF, Administrator) ; Teamleiter et
//     Mitarbeiter refusés (42501) ; un modèle invalide → 22023 nommé ;
//  ③ Leitstand : Administrator, GF, Einsatzleitung lisent un objet (profil, netz, ablaeufe) ; Mitarbeiter 42501 ;
//     dates limites (1900-01-01, 2999-12-31) : réponse ou refus nommé, jamais une erreur brute ;
//  ④ Wächter et tâches planifiées : les 40 tâches cron du dépôt jouées en `postgres`, clés éteintes PUIS allumées
//     (sauf clés interdites) : aucune erreur, chacune sous 8 s ; waechter_uhr_stand lisible par un Büro ;
//  ⑤ 20261213600100 : les quatre entrées limites donnent un refus nommé, et l'appel permis garde son résultat
//     (app_state_eigen_id, kv_zeilen_liste_text, tagesbericht_faden_gelesen, zwilling_vertretung_setzen).
//  DONNÉES INVENTÉES.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import { alleSchalter } from "./_sweep-run.mjs";

const J = (x) => JSON.stringify(x);
const MIG = path.join(process.cwd(), "supabase/migrations");
let db; let SCHALTER;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0];
    await db.exec("commit");
    return r ? r.r : null;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const NATIF = /violates|invalid input syntax|cannot extract|does not exist|null value in column|out of range/;

/** Les tâches planifiées du dépôt (la dernière définition de chaque nom), lues dans les migrations. */
function cronJobs() {
  const jobs = {};
  for (const f of migrationsListe()) {
    const t = fs.readFileSync(path.join(MIG, f), "utf8");
    for (const m of t.matchAll(/cron\.schedule\(\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*(\$[a-z_]*\$)([\s\S]*?)\3\s*\)/g)) jobs[m[1]] = m[4].trim();
    for (const m of t.matchAll(/cron\.schedule\(\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'((?:[^']|'')*)'\s*\)/g)) jobs[m[1]] = m[3].replace(/''/g, "'").trim();
  }
  return jobs;
}

beforeAll(async () => {
  SCHALTER = alleSchalter(migrationsListe().map((f) => fs.readFileSync(path.join(MIG, f), "utf8")));
  db = await weltAufbauen({});
  await schalter(SCHALTER);
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2)
    on conflict (id) do nothing`);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("N1 · parcours permis du Netz", () => {
  it("① Glocke : arrive chez le bon profil, MA → MA refusé, retrait, pas de doublon", async () => {
    const g = { id: "n1:glocke:1", an: "dispo:qm", typ: "nachricht", titel: "Bitte prüfen", text: "Testtext" };
    const r = await als("chefin", "select public.glocke_senden($1::jsonb) r", [J([g])]);
    expect(typeof r, String(r)).toBe("object");
    await als("chefin", "select public.glocke_senden($1::jsonb) r", [J([g])]);   // doublon
    // une ligne par destinataire (QM, et l'Administrator qui reçoit tous les profils) ; le doublon n'en ajoute aucune
    const beiQm = await als("qm", "select coalesce(jsonb_agg(n.quelle_id), '[]'::jsonb) r from public.notifications n where n.quelle_id = 'n1:glocke:1' and n.zurueckgezogen_am is null and n.empfaenger_id = $1::uuid", [KONTEN.qm.sub]);
    expect(beiQm).toEqual(["n1:glocke:1"]);
    expect((await q("select count(*)::int n from public.notifications where quelle_id = 'n1:glocke:1'"))[0].n).toBe(2);
    const beiLnb = await als("lnb", "select count(*)::int r from public.notifications n where n.quelle_id = 'n1:glocke:1'");
    expect(beiLnb).toBe(0);
    await als("ma", "select public.glocke_senden($1::jsonb) r", [J([{ id: "n1:glocke:ma", an: "ma:bernd-b", typ: "nachricht", titel: "Hallo" }])]);
    expect((await q("select count(*)::int n from public.notifications where quelle_id = 'n1:glocke:ma'"))[0].n).toBe(0);
    const zurueck = await als("chefin", "select public.glocke_zurueckziehen($1::text[]) r", [["n1:glocke:1"]]);
    expect(String(zurueck)).not.toMatch(NATIF);
    expect((await q("select count(*)::int n from public.notifications where quelle_id = 'n1:glocke:1' and zurueckgezogen_am is null"))[0].n).toBe(0);
  });

  it("② Abläufe : la GF écrit, GF et Administrator lisent ; Teamleiter et MA refusés ; modèle invalide nommé", async () => {
    const modell = { id: "n1_lauf", name: "N1 Lauf", schritte: [
      { nr: 1, funktion_id: "verwaltung", titel: "Antrag prüfen", frist_werktage: 1 },
      { nr: 2, funktion_id: "einsatzleitung", titel: "Einsatz planen", frist_werktage: 2 }] };
    const w = await als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J(modell)]);
    expect(typeof w, String(w)).toBe("object");
    for (const k of ["chefin", "master"]) {
      const l = await als(k, "select public.tagesbericht_ablaeufe_lesen() r");
      expect(J(l), k).toContain("n1_lauf");
    }
    for (const k of ["teamleiter", "ma"]) expect(String(await als(k, "select public.tagesbericht_ablaeufe_lesen() r")), k).toMatch(/^42501 /);
    const kaputt = await als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [J({ id: "N1 ungültig!", name: "x", schritte: [] })]);
    expect(String(kaputt)).toMatch(/^22023 Ablauf ungültig/);
  });

  it("③ Leitstand : GF, Administrator, Einsatzleitung lisent ; MA refusé ; dates limites propres", async () => {
    for (const k of ["chefin", "master", "einsatzleiter"]) {
      const r = await als(k, "select public.netz_leitstand(null) r");
      expect(r && typeof r === "object", `${k} ${r}`).toBe(true);
      expect(Object.keys(r)).toEqual(expect.arrayContaining(["profil"]));
    }
    expect(String(await als("ma", "select public.netz_leitstand(null) r"))).toMatch(/^42501 /);
    for (const d of ["1900-01-01", "2999-12-31"]) {
      const r = await als("chefin", "select public.netz_leitstand($1::date) r", [d]);
      expect(typeof r === "object" || /^(22023|55000) /.test(String(r)), `${d} ${r}`).toBe(true);
      expect(String(r)).not.toMatch(NATIF);
    }
  });

  it("④ les 40 tâches planifiées : aucune erreur, clés éteintes puis allumées, chacune sous 8 s", async () => {
    const jobs = cronJobs();
    expect(Object.keys(jobs).length).toBeGreaterThanOrEqual(35);
    expect(Object.keys(jobs)).toEqual(expect.arrayContaining(["waechter-uhr", "netz-perf-weiter", "push-uhr", "erinnerungen-verarbeiten"]));
    const fehler = [];
    for (const [modus, sch] of [["aus", null], ["an", SCHALTER]]) {
      if (!sch) await q("update public.app_config set value = '{}'::jsonb where key = 'read_from'"); else await schalter(sch);
      for (const [name, cmd] of Object.entries(jobs)) {
        if (/cron\.job_run_details/.test(cmd)) continue;   // le schéma cron n'existe pas dans PGlite (ménage du journal de pg_cron)
        const t0 = performance.now();
        await db.exec("begin");
        try { await db.exec("set local statement_timeout = '8s'"); await db.exec(cmd); }
        catch (e) { fehler.push(`${modus} ${name}: ${e.code} ${String(e.message).slice(0, 120)}`); }
        try { await db.exec("rollback"); } catch { /* */ }
        if (performance.now() - t0 > 8000) fehler.push(`${modus} ${name}: ${Math.round(performance.now() - t0)} ms`);
      }
    }
    await schalter(SCHALTER);
    expect(fehler).toEqual([]);
    const st = await als("qm", "select public.waechter_uhr_stand() r");
    expect(String(st)).not.toMatch(/^(42|22|23)/);
  });

  it("⑤ 20261213600100 : entrées limites nommées, appel permis inchangé", async () => {
    // app_state_eigen_id : spécification objet = défaut ; liste valide : le même rendu qu'avant
    expect(await als("ma", "select public.app_state_eigen_id($1::jsonb, $2::jsonb) r", [J({ id: "x1" }), J({})])).toBe("x1");
    expect(await als("ma", "select public.app_state_eigen_id($1::jsonb, $2::jsonb) r", [J({ id: "x1", b: "y" }), J([["id", "b"]])])).toBe("x1|y");
    expect(await als("ma", "select public.app_state_eigen_id($1::jsonb, $2::jsonb) r", [J({ id: "x1" }), J(["kaputt", ["id"]])])).toBe("x1");
    // kv_zeilen_liste_text : vide = liste vide ; illisible = 22023 nommé ; valide : remplacement en place
    expect(await als("lohn", "select public.kv_zeilen_liste_text('', '[[\"id\"]]'::jsonb, 'a', '{\"id\":\"a\"}') r")).toBe("[{\"id\":\"a\"}]");
    expect(String(await als("lohn", "select public.kv_zeilen_liste_text('{kaputt', '[[\"id\"]]'::jsonb, 'a', null) r"))).toBe("22023 kv_zeilen: Liste unlesbar");
    expect(String(await als("lohn", "select public.kv_zeilen_liste_text('{}', '[[\"id\"]]'::jsonb, 'a', null) r"))).toBe("22023 kv_zeilen: Liste unlesbar");
    // tagesbericht_faden_gelesen : profil inconnu → 22023 ; le sien → gemerkt
    expect(String(await als("chefin", "select public.tagesbericht_faden_gelesen($1::uuid, '2026-12-01'::date) r", ["00000000-0000-4000-8000-00000000abcd"]))).toMatch(/^(22023 Person unbekannt|42501 )/);
    const heute = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
    const eigen = await als("chefin", "select public.tagesbericht_faden_gelesen(null, $1::date) r", [heute]);
    expect(eigen, String(eigen)).toEqual({ gemerkt: true });
    // zwilling_vertretung_setzen : profil nul ou vide → 22023 ; valide → enregistré
    for (const p of [null, "", "  "]) expect(String(await als("chefin", "select public.zwilling_vertretung_setzen($1, 'qm') r", [p]))).toBe("22023 Unbekanntes Profil");
    const ok = await als("chefin", "select public.zwilling_vertretung_setzen('lnb', 'qm') r");
    expect(ok).toMatchObject({ profil: "lnb", vertretung: "qm" });
  });
});
