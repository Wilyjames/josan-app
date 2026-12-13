// ============================================================
//  Q7b · CONTRE-AUDIT SÉCURITÉ DES MIGRATIONS DU 13.12 ARRIVÉES APRÈS Q7 (PGlite, toutes les migrations).
//  Liste : 120000, 121300, 121310, 140000, 153000, 170000, 600400, 610000 — plus, d'office, toute migration de MESURE
//  (2026121363xxxx) et de HF3 (2026121364xxxx) présente dans le dépôt, au fil de leur arrivée.
//   ① chaque fonction SECURITY DEFINER qu'elles créent : search_path VIDE, jamais exécutable par anon ni par PUBLIC ;
//     exécutable par authenticated → le corps vérifie l'appelant ; aucun corps ne lit une table de paie individuelle
//     ni de santé ; chaque table neuve : RLS, aucun droit direct pour anon/authenticated ; chaque inverse : existe et
//     n'efface rien ;
//   ② la matrice EXÉCUTÉE, clés du jour allumées : pour les 18 comptes (15 profils, 2 Mitarbeiter, 1 sans profil),
//     aucun Mitarbeiter ni compte sans profil n'obtient de réponse des fonctions du bureau ; les fonctions de la
//     Leitung ne répondent qu'à master et chefin ;
//   ③ client_fehler (600400) : le message gardé passe par la liste blanche — ni e-mail, ni texte cité, ni nombre, ni
//     nom ; la lecture reste à master et chefin ; et ce, avec le search_path vide de 20261213650000.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { q7Welt, versuch, ALLE, PROFILE, U } from "./_q7.js";
import { MIG, objekteDerMigration, inverseDerMigration, funktionUrteil, tabelleUrteil, SANTE_MOTIVEE } from "./_q7-migaudit.js";

const FEST = ["20261213120000_zwilling_alle_sinne.sql", "20261213121300_zwilling_nur_hauptprofil.sql", "20261213121310_zwilling_traeger_klassen_nachtrag.sql",
  "20261213140000_zwilling_leitstand_voll.sql", "20261213153000_josan_voll_messung_baustelle.sql", "20261213170000_zwilling_concept_reste.sql",
  "20261213600400_n1_client_fehler_meldung.sql", "20261213610000_zwilling_nur_hauptprofil_ueberall.sql", "20261213650000_q7b_client_fehler_search_path.sql",
  "20261213650100_q7b_messung_nur_server_leitung.sql",
  "20261213650300_zwilling_kette_woche_mahnen.sql"];
const LISTE = [...FEST, ...fs.readdirSync(MIG).filter((f) => /^202612136[34]\d{4}_.*\.sql$/.test(f)).sort()];
const KEYS = ["zwilling:ein_zustand_1213", "zwilling:katalog_verteilung_1213", "zwilling:regler_1213", "zwilling:schliessen_katalog_1213",
  "zwilling:alle_sinne_1213", "zwilling:leitstand_voll_1213", "zwilling:fristen_wirken_1213", "zwilling:concept_reste_1213",
  "josan:voll_handeln_1213", "fix:nur_hauptprofil_1213", "diag:fehler_zaehler",
  "zwilling:messung_alles_1213"];   // Z1 fusion (13.12) : la clé de MESURE, clé du jour (comme Q7c) — sans elle, les RPC de mesure rendent 55000 avant la garde de l'appelant
/** Ouvertes à tout compte connecté, par construction : le compteur d'erreurs du client ; deux lignes Josan du Mitarbeiter. */
const OFFEN_FUER_ALLE = ["client_fehler_zaehlen", "zwilling_josan_ja_messen"];
/** Réservées à la Leitung (Geschäftsführung, Administrator). */
const NUR_LEITUNG = ["zwilling_dossier_lesen", "zwilling_regler_titulare", "zwilling_profil_traeger_setzen", "zwilling_leitstand_soll_setzen", "client_fehler_meldungen",
  // 20261213650100 : les écritures de mesure (le serveur ou la Leitung)
  "zwilling_kette_woche_schreiben", "zwilling_autonomie_melden", "zwilling_eine_hand_messen", "zwilling_kette_woche_korrigieren"];
const LEITUNG = ["master", "chefin"];
const PAIE_SANTE_TAB = /(from|join|update|into)\s+public\.(lohn_abrechnungen|lohn_abrechnungsstand|lohn_exporte|lohn_freigaben|lohn_klaerungsfaelle|lohn_nachweis_azk|lohn_stundensaetze|lohnsatz_kv_eintraege|lohn_kv_eintraege|lohnkosten_kv_perioden|medizinisch_zugriffe|personalakte_dokumente|personalakte_kv_dokumente|arbeitsunfaelle|ma_dokumente)\b/i;

let db;
const funktionen = new Set();
beforeAll(async () => {
  db = await q7Welt();
  for (const m of LISTE) for (const f of objekteDerMigration(m).funktionen) funktionen.add(f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Q7b ① — les objets des migrations du jour, sur le catalogue", () => {
  it("la liste est complète (8 migrations nommées + 650000/650100, plus MESURE/HF3 présentes)", () => {
    for (const m of FEST) expect(fs.existsSync(`${MIG}/${m}`), m).toBe(true);
    expect(funktionen.size).toBeGreaterThan(40);
  });

  it("chaque fonction SECURITY DEFINER : search_path vide, ni anon ni PUBLIC ; exécutable par authenticated → garde de l'appelant", async () => {
    const fehler = [];
    for (const f of funktionen) {
      for (const u of await funktionUrteil(db, f)) {
        if (!u.sd) continue;
        if (u.searchPath !== '""') fehler.push(`${u.sig} : search_path ${u.searchPath}`);
        if (u.anon) fehler.push(`${u.sig} : exécutable par anon`);
        if (u.oeffentlich) fehler.push(`${u.sig} : exécutable par PUBLIC`);
        if (u.auth && !u.prueftAufrufer) fehler.push(`${u.sig} : authenticated sans garde visible`);
      }
    }
    expect(fehler).toEqual([]);
  }, 120000);

  it("aucun corps ne lit une table de paie individuelle ni de santé", () => {
    const treffer = [];
    for (const m of LISTE) {
      const t = fs.readFileSync(`${MIG}/${m}`, "utf8").replace(/--[^\n]*/g, "");
      const x = t.match(PAIE_SANTE_TAB);
      if (x && !SANTE_MOTIVEE[m]) treffer.push(`${m} : ${x[0]}`);   // Z1 fusion (13.12, accord Z1) : les seules exceptions sont celles de Q7c, motivées et exécutées par son ③ — importées, aucune autre
    }
    expect(treffer).toEqual([]);
  });

  it("chaque table neuve : RLS, aucun droit direct pour anon ni authenticated", async () => {
    const fehler = [];
    for (const m of LISTE) {
      for (const t of objekteDerMigration(m).tabellen) {
        const u = await tabelleUrteil(db, t);
        if (!u) { fehler.push(`${t} : absente`); continue; }
        if (!u.rls) fehler.push(`${t} : sans RLS`);
        if (u.anon_sel) fehler.push(`${t} : anon lit`);
        if (u.auth_sel || u.auth_schreib) fehler.push(`${t} : droit direct pour authenticated`);
      }
    }
    expect(fehler).toEqual([]);
  }, 120000);

  it("chaque inverse existe et n'efface rien", () => {
    const fehler = [];
    for (const m of LISTE) {
      const i = inverseDerMigration(m);
      if (!i.da) fehler.push(`${m} : pas d'inverse`);
      else if (i.loescht.length) fehler.push(`${m} : ${i.loescht.join(", ")}`);
    }
    expect(fehler).toEqual([]);
  });
});

describe("Q7b ② — la matrice exécutée, clés du jour allumées (18 comptes)", () => {
  const ergebnis = {};
  beforeAll(async () => {
    await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || $1::jsonb where key = 'read_from'`,
      [JSON.stringify(Object.fromEntries(KEYS.map((k) => [k, "an"])))]);
    const fs_ = (await db.query(`select p.proname n, p.oid::regprocedure::text sig, p.proretset rs,
        array(select format_type(t, null) from unnest(p.proargtypes::oid[]) t) typen
      from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'public' and has_function_privilege('authenticated', p.oid, 'execute') and p.prorettype <> 'trigger'::regtype
        and p.proname = any($1)`, [[...funktionen]])).rows;
    for (const f of fs_) {
      const args = f.typen.map((t) => `null::${t}`).join(", ");
      const sql = f.rs ? `select count(*) from public."${f.n}"(${args})` : `select public."${f.n}"(${args})::text`;
      ergebnis[f.n] = ergebnis[f.n] || {};
      for (const w of ALLE) { const r = await versuch(db, w, sql); ergebnis[f.n][w] = r.ok ? "ok" : r.code; }
    }
  }, 600000);

  it("au moins 20 RPC du jour sondées", () => {
    expect(Object.keys(ergebnis).length).toBeGreaterThanOrEqual(20);
  });

  it("MA1, MA2 et le compte sans profil : 42501 partout, sauf les deux portes ouvertes par construction (refus d'entrée)", () => {
    const fehler = [];
    for (const [f, z] of Object.entries(ergebnis)) {
      for (const w of ["ma1", "ma2", "leer"]) {
        if (OFFEN_FUER_ALLE.includes(f)) { if (z[w] === "ok") fehler.push(`${f} · ${w} : ok avec des arguments vides`); }
        else if (z[w] !== "42501") fehler.push(`${f} · ${w} : ${z[w]}`);
      }
    }
    expect(fehler).toEqual([]);
  });

  it("les fonctions de la Leitung ne répondent qu'à master et chefin", () => {
    const fehler = [];
    for (const f of NUR_LEITUNG) {
      expect(ergebnis[f], f).toBeTruthy();
      for (const w of ALLE) {
        if (LEITUNG.includes(w)) { if (ergebnis[f][w] === "42501") fehler.push(`${f} · ${w} refusé`); }
        else if (ergebnis[f][w] !== "42501") fehler.push(`${f} · ${w} : ${ergebnis[f][w]}`);
      }
    }
    expect(fehler).toEqual([]);
  });

  it("aucune réponse brute : chaque refus est un SQLSTATE propre", () => {
    const kaputt = [];
    for (const [f, z] of Object.entries(ergebnis)) for (const w of ALLE) if (z[w] !== "ok" && !/^[0-9A-Z]{5}$/.test(z[w])) kaputt.push(`${f} · ${w} : ${z[w]}`);
    expect(kaputt).toEqual([]);
  });
});

describe("Q7b ③ — client_fehler : la liste blanche tient, la lecture reste à la Leitung (search_path vide)", () => {
  it("les deux fonctions SECURITY DEFINER tournent avec search_path vide", async () => {
    for (const s of ["client_fehler_zaehlen(jsonb)", "client_fehler_meldungen(integer)"]) {
      const r = (await db.query(`select array_to_string(proconfig, ';') c from pg_proc where oid = $1::regprocedure`, [`public.${s}`])).rows[0];
      expect(r.c, s).toBe('search_path=""');
    }
  });

  it("sans 20261213650000 (inverse rejoué) : les deux reviennent à « public, pg_temp » — le contrôle ① les nommerait", async () => {
    const lies = (f) => fs.readFileSync(f, "utf8");
    await db.exec(lies(`${MIG}/../rollback/20261213650000_q7b_client_fehler_search_path_inverse.sql`));
    try {
      const u = [...(await funktionUrteil(db, "client_fehler_zaehlen")), ...(await funktionUrteil(db, "client_fehler_meldungen"))];
      expect(u.map((x) => x.searchPath)).toEqual(["public, pg_temp", "public, pg_temp"]);
    } finally { await db.exec(lies(`${MIG}/20261213650000_q7b_client_fehler_search_path.sql`)); }
    const v = [...(await funktionUrteil(db, "client_fehler_zaehlen")), ...(await funktionUrteil(db, "client_fehler_meldungen"))];
    expect(v.map((x) => x.searchPath)).toEqual(['""', '""']);
  }, 120000);

  it("un Mitarbeiter compte un refus : le message gardé n'a ni e-mail, ni texte cité, ni nombre, ni nom", async () => {
    await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"diag:fehler_zaehler":"an"}'::jsonb where key = 'read_from'`);
    const roh = 'Keine Berechtigung für q7.person@example.test „Geheimer Text“ 4711,50 € Wagnerhausen abgelehnt';
    await db.exec("begin");
    try {
      const r = await (async () => {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: U.ma1, role: "authenticated", user_role: "mitarbeiter" })]);
        await db.exec("set local role authenticated");
        return (await db.query("select public.client_fehler_zaehlen($1::jsonb) r", [JSON.stringify([{ ziel: "state:antraege", sqlstate: "42501", k: 1, m: roh }])])).rows[0].r;
      })();
      expect(r.zaehler).toBe("an");
      expect(r.gezaehlt).toBe(1);
      await db.exec("reset role");
      const m = (await db.query("select meldung from public.client_fehler_zaehler where sqlstate = '42501' and meldung is not null order by tag desc limit 1")).rows[0].meldung;
      expect(m).toMatch(/^Keine Berechtigung für/);
      for (const geheim of ["q7.person", "example", "Geheimer", "4711", "Wagnerhausen", "€"]) expect(m, geheim).not.toContain(geheim);
      expect(m).toContain("abgelehnt");
    } finally { await db.exec("rollback"); }
  }, 120000);

  it("client_fehler_meldungen : master et chefin lisent ; les 13 autres profils, les Mitarbeiter et le compte sans profil reçoivent 42501", async () => {
    for (const w of ALLE) {
      const r = await versuch(db, w, "select count(*)::int n from public.client_fehler_meldungen(7)");
      if (LEITUNG.includes(w)) expect(r.ok, `${w} : ${r.message}`).toBe(true);
      else expect(r.code, w).toBe("42501");
    }
    expect(PROFILE.length + 3).toBe(ALLE.length);
  }, 120000);
});
