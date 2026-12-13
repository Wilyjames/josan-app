// ============================================================
//  Q7c · CONTRE-AUDIT DES FONCTIONS SECURITY DEFINER DES BRANCHES DU 13.12 (PGlite, toutes les migrations présentes).
//  MESURE (z1/mesure-1213, 2026121363xxxx), HF2 (z1/hotfix-profil-1213, 2026121367xxxx), HF5 (z1/hotfix-konten-1213,
//  2026121368xxxx), N1 (2026121362/69xxxx), N3 (2026121366xxxx), HF4 (2026121369xxxx), F5b (2026121370/71xxxx) et toute
//  migration 2026121364xxxx présente — au fil de leur arrivée dans la
//  fusion. Les corrections : 20261213650200 (MESURE) et 20261213720000 (search_path de HF2 / HF5).
//   ① chaque fonction SECURITY DEFINER qu'elles créent : search_path VIDE, ni anon ni PUBLIC ; exécutable par
//     authenticated → garde de l'appelant ; aucune lecture de paie ni de santé hors des exceptions motivées ;
//     tables neuves sous RLS sans droit direct ; inverses sans effacement ;
//   ② matrice exécutée (18 comptes, clés allumées) : MA1, MA2 et le compte sans profil reçoivent 42501, sauf les portes
//     ouvertes par construction ;
//   ③ le Verbandbuch (art. 9 RGPD) ne sort pas vers le Fuhrpark : la part Arbeitsunfall de zwilling_messung_q_schaden ne
//     compte que pour qui porte lesen.verbandbuch ;
//   ④ les inverses de 650200 et 720000 rendent l'état des branches.
//  Branche absente (pas encore fusionnée) : chaque contrôle vérifie que les corrections conditionnelles n'ont rien posé.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { q7Welt, versuch, ALLE, U } from "./_q7.js";
import { MIG, objekteDerMigration, inverseDerMigration, funktionUrteil, tabelleUrteil } from "./_q7-migaudit.js";

const FIX = ["20261213650200_q7c_messung_haerten.sql", "20261213720000_q7c_search_path_hf2_hf5.sql", "20261213720100_q7d_fakt_stunden_verlauf.sql",
  "20261213720200_q7d_messung_stand_verbandbuch.sql", "20261213720300_q7e_vorhersage_garde_search_path.sql",
  "20261213720400_q7f_waechter_schutz_search_path.sql"];
const ZWEIGE = fs.readdirSync(MIG).filter((f) => /^20261213(6[2346789]|7[0134])\d{4}_.*\.sql$/.test(f)).sort();
const LISTE = [...ZWEIGE, ...FIX];
const MESURE = ZWEIGE.some((f) => f.startsWith("20261213630300_"));
const HF = ["glocke_empfaenger(text)", "eigene_meldungs_kanaele()", "konten_hotfix_akte_von(uuid)", "konten_hotfix_garde()",
  "konto_akte_verknuepfen(uuid,text)", "konto_zweitkonto_deaktivieren(uuid)"];
const KEYS = ["zwilling:ein_zustand_1213", "zwilling:katalog_verteilung_1213", "zwilling:regler_1213", "zwilling:alle_sinne_1213",
  "zwilling:leitstand_voll_1213", "josan:voll_handeln_1213", "fix:nur_hauptprofil_1213", "zwilling:messung_alles_1213",
  "verwaltung:konten_hotfix_1213", "diag:fehler_zaehler",
  "n3:q2_reste_1213", "zwilling:eine_verteilung_1213", "zwilling:q3_konzept_1213"];   // jamais les clés interdites (netz:testmodus_1201…)
/** Ouvertes à tout compte connecté, par construction (refus d'entrée vide vérifié pour les deux premières). */
const OFFEN_FUER_ALLE = ["client_fehler_zaehlen", "zwilling_josan_ja_messen",
  "eigene_meldungs_kanaele",    // les canaux de l'appelant lui-même ; la policy notifications_select l'appelle pour tout compte
  "n3_prognose_ist_darf"];      // « mon profil peut-il lire ? » (faux pour un Mitarbeiter) ; la policy de n3_prognose_ist l'appelle
/** Lecture de santé motivée : le Verbandbuch, pour qui le tient. */
const SANTE_MOTIVEE = {
  "20261213630310_zwilling_messung_unfall_verwaltung.sql": "Verwaltung, qui tient le Verbandbuch ; nombre et date seulement",
  "20261213630300_zwilling_messung_schaden.sql": "corps remplacé par 20261213650200 (part Arbeitsunfall sous lesen.verbandbuch) — ③ l'exécute",
  "20261213650200_q7c_messung_haerten.sql": "la part Arbeitsunfall sous hat_recht_fuer(…, 'lesen.verbandbuch') — ③ l'exécute",
  "20261213631100_zwilling_messung_stand.sql": "corps remplacé par 20261213720200 (date du Verbandbuch sous lesen.verbandbuch pour « schaden ») — ③ l'exécute",
  "20261213720200_q7d_messung_stand_verbandbuch.sql": "« unfall » (Verwaltung) ; « schaden » sous hat_recht_fuer(…, 'lesen.verbandbuch') — ③ l'exécute",
};
const PAIE_SANTE_TAB = /(from|join|update|into)\s+public\.(lohn_abrechnungen|lohn_abrechnungsstand|lohn_exporte|lohn_freigaben|lohn_klaerungsfaelle|lohn_nachweis_azk|lohn_stundensaetze|lohnsatz_kv_eintraege|lohn_kv_eintraege|lohnkosten_kv_perioden|medizinisch_zugriffe|personalakte_dokumente|personalakte_kv_dokumente|arbeitsunfaelle|ma_dokumente)\b/i;
const PAIE_KV = /'state:(lohn|lohnsaetze|lohnkosten|lohnmonat|lohnexporte|lohnfreigabe|gesundheit|medizin)\w*'/i;

let db;
const funktionen = new Set();
beforeAll(async () => {
  db = await q7Welt();
  for (const m of LISTE) for (const f of objekteDerMigration(m).funktionen) funktionen.add(f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Q7c ① — les objets des branches, sur le catalogue", () => {
  it("chaque fonction SECURITY DEFINER : search_path vide, ni anon ni PUBLIC ; exécutable par authenticated → garde de l'appelant", async () => {
    const fehler = [];
    let n = 0;
    for (const f of funktionen) {
      for (const u of await funktionUrteil(db, f)) {
        if (!u.sd) continue;
        n += 1;
        if (u.searchPath !== '""') fehler.push(`${u.sig} : search_path ${u.searchPath}`);
        if (u.anon) fehler.push(`${u.sig} : exécutable par anon`);
        if (u.oeffentlich) fehler.push(`${u.sig} : exécutable par PUBLIC`);
        if (u.auth && !u.prueftAufrufer) fehler.push(`${u.sig} : authenticated sans garde visible`);
      }
    }
    expect(fehler).toEqual([]);
    if (MESURE) expect(n).toBeGreaterThan(20);
  });

  it("720000 : les six fonctions de HF2 / HF5 présentes tournent avec search_path vide ; absentes : rien n'est créé", async () => {
    for (const sig of HF) {
      const r = (await db.query(`select p.proconfig from pg_proc p where p.oid = to_regprocedure($1)`, [`public.${sig}`])).rows[0];
      const branche = HF.indexOf(sig) < 2 ? ZWEIGE.some((f) => f.startsWith("2026121367")) : ZWEIGE.some((f) => f.startsWith("2026121368"));
      if (branche) expect(r && r.proconfig, sig).toEqual(['search_path=""']);
      else if (!["glocke_empfaenger(text)", "eigene_meldungs_kanaele()"].includes(sig)) expect(r, sig).toBeUndefined();
    }
  });

  it("aucun corps ne lit une table ni une clé de paie ou de santé, hors des exceptions motivées", () => {
    const fehler = [];
    for (const m of LISTE) {
      const code = fs.readFileSync(`${MIG}/${m}`, "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
      const t = code.match(PAIE_SANTE_TAB);
      if (t && !SANTE_MOTIVEE[m]) fehler.push(`${m} : ${t[0]}`);
      const k = code.match(PAIE_KV);
      if (k) fehler.push(`${m} : ${k[0]}`);
    }
    expect(fehler).toEqual([]);
  });

  it("chaque table neuve : RLS, aucun droit direct pour anon ni authenticated", async () => {
    const fehler = [];
    for (const m of LISTE) {
      for (const t of objekteDerMigration(m).tabellen) {
        const u = await tabelleUrteil(db, t);
        if (!u) { fehler.push(`${t} : absente`); continue; }
        if (!u.rls) fehler.push(`${t} : sans RLS`);
        if (u.anon_sel) fehler.push(`${t} : anon lit`);
        if ((u.auth_sel || u.auth_schreib) && !u.pol) fehler.push(`${t} : droit direct pour authenticated sans policy`);
      }
    }
    expect(fehler).toEqual([]);
  });

  it("chaque table neuve dit sa classe (tabellen_klassen) — sinon werksreset() refuse (23514) pour tout profil", async () => {
    const ohne = [];
    for (const m of LISTE) {
      for (const t of objekteDerMigration(m).tabellen) {
        const k = (await db.query(`select klasse from public.tabellen_klassen where tabelle = $1`, [t])).rows[0];
        if (!k) ohne.push(`${m} : ${t}`);
      }
    }
    expect(ohne).toEqual([]);
  });

  it("chaque inverse existe et n'efface rien", () => {
    const fehler = [];
    for (const m of LISTE) {
      const inv = inverseDerMigration(m);
      if (!inv.da) fehler.push(`${m} : pas d'inverse`);
      else if (inv.loescht.length) fehler.push(`${m} : ${inv.loescht.join(", ")}`);
    }
    expect(fehler).toEqual([]);
  });
});

describe("Q7c ② — la matrice exécutée, clés allumées (18 comptes)", () => {
  const ergebnis = {};
  beforeAll(async () => {
    await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || $1::jsonb where key = 'read_from'`,
      [JSON.stringify(Object.fromEntries(KEYS.map((k) => [k, "an"])))]);
    const fs_ = (await db.query(`select p.proname n, p.proretset rs, array(select format_type(t, null) from unnest(p.proargtypes::oid[]) t) typen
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

  it("MA1, MA2 et le compte sans profil : 42501 partout, sauf les portes ouvertes par construction", () => {
    const fehler = [];
    for (const [f, z] of Object.entries(ergebnis)) {
      for (const w of ["ma1", "ma2", "leer"]) {
        if (OFFEN_FUER_ALLE.includes(f)) continue;
        if (z[w] !== "42501") fehler.push(`${f} · ${w} : ${z[w]}`);
      }
    }
    expect(fehler).toEqual([]);
  });

  it("650200 : zwilling_messung_an n'est plus exécutable par authenticated (absente : rien n'est créé)", async () => {
    const r = (await db.query(`select to_regprocedure('public.zwilling_messung_an()') is not null da,
      coalesce(has_function_privilege('authenticated', to_regprocedure('public.zwilling_messung_an()'), 'execute'), false) a`)).rows[0];
    expect(r).toEqual({ da: MESURE, a: false });
  });

  it("aucune réponse brute : chaque refus est un SQLSTATE propre", () => {
    for (const z of Object.values(ergebnis)) for (const v of Object.values(z)) expect(v).toMatch(/^(ok|[0-9A-Z]{5})$/);
  });
});

describe("Q7c ③ — le Verbandbuch ne sort pas vers le Fuhrpark", () => {
  /** Joue `sql` comme le compte `wer` (son uid porté dans le jeton) — la fonction est réservée au serveur, on l'appelle en postgres. */
  async function alsUid(wer, sql, p, vorher = null) {
    await db.exec("begin");
    try {
      if (vorher) await db.exec(vorher);
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
      return (await db.query(sql, p)).rows[0];
    } finally { await db.exec("rollback"); }
  }

  it("le corps en place : part Arbeitsunfall sous lesen.verbandbuch (absente : rien n'est créé)", async () => {
    const r = (await db.query(`select pg_get_functiondef(to_regprocedure('public.zwilling_messung_q_schaden(text)')) d`)).rows[0].d;
    if (!MESURE) { expect(r).toBeNull(); return; }
    expect(r).toMatch(/hat_recht_fuer\(auth\.uid\(\), 'lesen\.verbandbuch'\)[\s\S]*from public\.arbeitsunfaelle/);
    expect(r).toMatch(/set search_path to ''/i);
  });

  it("le Träger du Fuhrpark, sans lesen.verbandbuch : aucun cas Arbeitsunfall ; avec le droit (accordé dans le banc) : la part revient", async () => {
    if (!MESURE) { expect((await db.query(`select to_regprocedure('public.zwilling_messung_q_schaden(text)') f`)).rows[0].f).toBeNull(); return; }
    const unfall = `insert into public.arbeitsunfaelle (id, profil, ma_id, unfall_am, baustelle, hergang, koerperteil, erste_hilfe, arbeitsunfaehig)
      values (gen_random_uuid(), '${U.ma1}', 'q7-ma-eins', now(), 'Q7c Baustelle', 'erfunden', 'erfunden', false, false);
      insert into public.app_state (key, value) values ('state:fuhrpark', '{"ereignisse": [{"id": "q7c-s1", "panneStatus": "gemeldet", "createdAt": "2026-12-01"}]}')
      on conflict (key) do update set value = excluded.value`;
    expect((await db.query(`select public.hat_recht_fuer($1, 'lesen.verbandbuch') h`, [U.fuhrpark])).rows[0].h).toBe(false);
    const lauf = async (vorher) => {
      try { return (await alsUid("fuhrpark", `select public.zwilling_messung_q_schaden('fuhrpark') r`, [], vorher)).r; }
      catch (e) { return { code: e.code }; }
    };
    const ohne = await lauf(unfall);
    expect(ohne && ohne.code, "le compte du banc est Träger « fuhrpark »").toBeUndefined();
    expect(ohne).toMatchObject({ basis: 1 });                       // la part Schaden reste : un cas
    expect(JSON.stringify(ohne)).toContain("schaden:");
    expect(JSON.stringify(ohne)).not.toContain("unfall:");
    const recht = `insert into public.role_permissions (rolle, permission)
      select r::public.rolle, 'lesen.verbandbuch' from unnest(public.rollen_von('${U.fuhrpark}')) r on conflict do nothing`;
    const mit = await lauf(`${unfall}; ${recht}`);
    expect(JSON.stringify(mit)).toContain("unfall:");
    expect(mit.basis).toBe(ohne.basis + 1);
  });
  it("la fraîcheur de « schaden » (631100) ne bouge pas avec le Verbandbuch pour le Fuhrpark ; avec le droit, si (absente : rien)", async () => {
    const da = (await db.query(`select to_regprocedure('public.zwilling_messung_stand(text)') is not null d`)).rows[0].d;
    if (!da) { expect(ZWEIGE.some((f) => f.startsWith("20261213631100_"))).toBe(false); return; }
    const vorher = `insert into public.app_state (key, value, updated_at) values ('state:fuhrpark', '{"ereignisse": []}', '2026-12-01T08:00:00Z')
        on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at;
      insert into public.arbeitsunfaelle (id, profil, ma_id, unfall_am, gemeldet_am, baustelle, hergang, koerperteil, erste_hilfe, arbeitsunfaehig)
        values (gen_random_uuid(), '${U.ma1}', 'q7-ma-eins', '2026-12-10T09:00:00Z', '2026-12-10T10:00:00Z', 'Q7d', 'erfunden', 'erfunden', false, false)`;
    const stand = async (extra = "") => new Date((await alsUid("fuhrpark", `select public.zwilling_messung_stand('schaden') r`, [], vorher + extra)).r).toISOString();
    expect(await stand()).toBe("2026-12-01T08:00:00.000Z");      // la date du magasin du Fuhrpark, pas celle de l'accident
    const recht = `; insert into public.role_permissions (rolle, permission)
      select r::public.rolle, 'lesen.verbandbuch' from unnest(public.rollen_von('${U.fuhrpark}')) r on conflict do nothing`;
    expect(await stand(recht)).toBe("2026-12-10T10:00:00.000Z"); // avec le droit (accordé dans le banc) : la date revient
  });
});

describe("Q7e — la garde de F5b (710000) tourne avec search_path vide (720300)", () => {
  it("une semaine figée de state:zwilling-vorhersage ne change pas (42501), ajouter passe ; absente : rien n'est créé", async () => {
    const r = (await db.query(`select p.proconfig c from pg_proc p where p.oid = to_regprocedure('public.app_state_zwilling_vorhersage_garde()')`)).rows[0];
    if (!r) { expect(ZWEIGE.some((f) => f.startsWith("20261213710000_"))).toBe(false); return; }
    expect(r.c).toEqual(['search_path=""']);
    const alt = { v: 1, wochen: [{ montag: "2026-11-30", stunden: 100, schichten: 12, am: "2026-11-30T08:00:00Z", wer: "Banc" }] };
    await db.query(`insert into public.app_state (key, value) values ('state:zwilling-vorhersage', $1)
      on conflict (key) do update set value = excluded.value`, [JSON.stringify(alt)]);
    const versuchen = async (neu) => {
      await db.exec("begin");
      try {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: U.master, role: "authenticated" })]);
        await db.query(`update public.app_state set value = $1 where key = 'state:zwilling-vorhersage'`, [JSON.stringify(neu)]);
        return "ok";
      } catch (e) { return e.code; } finally { await db.exec("rollback"); }
    };
    expect(await versuchen({ v: 1, wochen: [{ ...alt.wochen[0], stunden: 1 }] })).toBe("42501");          // réécrire : refusé
    expect(await versuchen({ v: 1, wochen: [...alt.wochen, { montag: "2026-12-07", stunden: 90, schichten: 11, am: "2026-12-07T08:00:00Z", wer: "Banc" }] })).toBe("ok");
  });
});

describe("Q7k — F2b 700000 (le geste des greffes) et MESURE 631500 (étapes du LN), exécutés", () => {
  const KOERPER = "select md5(string_agg(pg_get_functiondef(p.oid), '|' order by p.oid)) h from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'";
  it("zwilling_f2b_anwenden / _zurueck : la Geschäftsführung seule passe la garde ; tout autre compte 42501 et aucun corps ne change (absentes : rien)", async () => {
    const da = (await db.query(`select to_regprocedure('public.zwilling_f2b_anwenden()') is not null a`)).rows[0].a;
    if (!da) return void expect(ZWEIGE.some((f) => f.startsWith("20261213700000_"))).toBe(false);
    const vorher = (await db.query(KOERPER)).rows[0].h;
    for (const fn of ["zwilling_f2b_anwenden", "zwilling_f2b_zurueck"]) {
      for (const w of ALLE) {
        const r = await versuch(db, w, `select public.${fn}()::text r`);
        if (w === "chefin") expect(r.ok || r.code === "55000", `${fn} · chefin : ${r.code}`).toBe(true);
        else expect(r.code, `${fn} · ${w}`).toBe("42501");
      }
    }
    expect((await db.query(KOERPER)).rows[0].h).toBe(vorher);   // versuch() annule : et rien n'a fui hors de la transaction
  });
  it("zwilling_messung_ln_stufen : ouverte exactement à dateien.select (la RLS du Postfach) ; des étapes seulement, aucun nom (absente : rien)", async () => {
    const da = (await db.query(`select to_regprocedure('public.zwilling_messung_ln_stufen(date,date)') is not null a`)).rows[0].a;
    if (!da) return void expect(ZWEIGE.some((f) => f.startsWith("20261213631500_"))).toBe(false);
    {   // une ligne de banc, laissée en place (aucun autre test ne lit ausgangsdokumente)
      await db.query(`insert into public.ausgangsdokumente (id, wurzel, version, vorlage, sids, zeitraum, zustand, daten)
        values ('dok-q7k', 'dok-q7k', 1, 'LNW-FWD', '{s-q7k}', jsonb_build_object('von', current_date::text, 'bis', current_date::text),
          'gesendet', '{"unterschriften": [{"zone": "auftraggeber", "name": "Q7GEHEIM"}], "entscheidungen": []}')`);
      for (const w of ALLE) {
        const r = await versuch(db, w, `select public.zwilling_messung_ln_stufen(current_date - 7, current_date) r`);
        const recht = (await versuch(db, w, `select coalesce(public.authorize('dateien.select'), false) r`)).rows?.[0]?.r === true;
        if (!recht) { expect(r.code, w).toBe("42501"); continue; }
        expect(r.ok, `${w} : ${r.code}`).toBe(true);
        expect(r.rows[0].r.sids).toEqual({ "s-q7k": "unterschrieben" });
        expect(JSON.stringify(r.rows[0].r)).not.toMatch(/Q7GEHEIM/);
        expect(r.schrieb).toBe(false);
      }
      for (const w of ["ma1", "ma2", "leer"]) expect((await versuch(db, w, `select 1 from public.zwilling_messung_ln_stufen(current_date, current_date) r`)).code).toBe("42501");
    }
  });
});

describe("Q7l — une fonction re-posée garde les lignes posées avant elle (corps de départ périmé)", () => {
  // Trois cas réels du 13.12 : HF3 640700 repartait de 090000 et perdait le PT409 de t7 627100 ; N1 696000 re-posait la
  // garde T16 sous sa propre clé ; t3 730000 repartait de 110500 et perdait le démarrage d'Ablauf de N3 661000.
  // Une ligne n'est exigée que si la migration qui l'a posée est dans l'arbre ; le corps jugé est celui du catalogue final.
  const ERHALTEN = [
    { fn: "zwilling_szenario_annehmen(uuid)", marke: "PT409", von: "20261213627100_" },
    { fn: "zwilling_ereignis_melden(text,text,text,text,date)", marke: "n3_ereignis_start(v_id)", von: "20261213661000_" },
    { fn: "netz_verteilung_an()", marke: "netz:verteilung_1204", von: "20261204200500_" },
  ];
  it("la contrainte des sortes de scénario garde chaque sorte qu'une migration de l'arbre a ajoutée (F2b, HF3, J3…)", async () => {
    const def = (await db.query(`select pg_get_constraintdef(oid) d from pg_constraint where conname = 'zwilling_szenario_art_check'`)).rows[0]?.d || "";
    const sorten = new Set();
    for (const f of fs.readdirSync(MIG).filter((x) => x.startsWith("20261213"))) {
      const t = fs.readFileSync(`${MIG}/${f}`, "utf8").replace(/--[^\n]*/g, "");
      for (const m of t.matchAll(/zwilling_szenario_art_check\s+check\s*\(\s*art\s+in\s*\(([^)]*)\)/gi)) for (const q of m[1].matchAll(/'([a-z_]+)'/g)) sorten.add(q[1]);
    }
    expect([...sorten].filter((x) => !def.includes(`'${x}'`)).sort(), def).toEqual([]);
  });
  it.each(ERHALTEN)("$fn garde « $marke » (posée par $von)", async ({ fn, marke, von }) => {
    if (!fs.readdirSync(MIG).some((f) => f.startsWith(von))) return;
    const r = (await db.query(`select pg_get_functiondef(to_regprocedure($1)) d`, [`public.${fn}`])).rows[0];
    expect(r?.d, `${fn} absente`).toBeTruthy();
    expect(r.d.includes(marke), `${fn} : « ${marke} » perdue`).toBe(true);
  });
});

describe("Q7c ④ — les inverses rendent l'état des branches", () => {
  it("720000 puis 650200 rejoués à l'envers, puis réappliqués", async () => {
    const lies = (d, f) => fs.readFileSync(`supabase/${d}/${f}`, "utf8");
    for (const f of [...FIX].reverse()) await db.exec(lies("rollback", f.replace(".sql", "_inverse.sql")));
    try {
      for (const sig of HF.slice(2)) {
        const r = (await db.query(`select p.proconfig from pg_proc p where p.oid = to_regprocedure($1)`, [`public.${sig}`])).rows[0];
        if (r) expect(r.proconfig, sig).toEqual(["search_path=public, pg_temp"]);
      }
      if (MESURE) {
        expect((await db.query(`select has_function_privilege('authenticated', 'public.zwilling_messung_an()', 'execute') a`)).rows[0].a).toBe(true);
        expect((await db.query(`select pg_get_functiondef('public.zwilling_messung_q_schaden(text)'::regprocedure) d`)).rows[0].d).not.toContain("lesen.verbandbuch");
      }
    } finally {
      for (const f of FIX) await db.exec(lies("migrations", f));
    }
    if (MESURE) expect((await db.query(`select has_function_privilege('authenticated', 'public.zwilling_messung_an()', 'execute') a`)).rows[0].a).toBe(false);
  });
});
