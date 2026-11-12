// ============================================================
//  BUGS-947 · T2 / X7① (routage L16) — LA LECTURE DE app_state FINIT PAR
//  « else true ».
//
//  Le banc joue TOUTES les migrations dans PGlite (en proces : aucune base
//  n'est touchee), s'arrete AVANT la migration neuve, et mesure d'abord le
//  ROUGE D'AVANT : un compte Mitarbeiter LIT `app:stammdaten` — les pin, les
//  tel, les notfall de toute la maison — et `state:finanzen`, parce que
//  `app_state_lesbar` ne nomme que quatre cas et rend `else true` pour le
//  reste.
//
//  Puis il pose la migration et mesure :
//   ① DESARMEE, elle ne change RIEN : c'est voulu, et le banc l'exige. Une
//     lecture refusee ne leve pas — la policy rend zero ligne et le client
//     retombe sur sa valeur par defaut — donc un verrou pose sans mesure vide
//     un ecran EN SILENCE. La migration arrive donc desarmee, cle par cle.
//   ② ARMEE (ce que le propriétaire fera apres avoir mesure ses ecrans), la BASE
//     refuse : le Mitarbeiter ne lit plus `state:finanzen`, et celui qui
//     porte la permission le lit encore.
//   ③ les quatre branches nommees du 09.10 gardent leur mot : la paie, les
//     taux, les couts et la personalakte jugent comme avant.
//   ④ la table qui PORTE la matrice n'est pas lisible par la porte REST.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./_pglite-dekor.js";

const NEU = "20261016091000_bugs947_t2_app_state_lesen_sensible_schluessel.sql";

const MA      = "00000000-0000-4000-8000-0000009470a1";
const STATIST = "00000000-0000-4000-8000-0000009470a2";
const LOHN    = "00000000-0000-4000-8000-0000009470a3";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

async function als(rolle, sub, fn) {
  const claims = JSON.stringify({ sub, user_role: rolle, user_roles: [rolle], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
/** Ce qu'un compte VOIT de cette cle : sa valeur, ou rien du tout. */
const liestAls = (rolle, sub, key) => als(rolle, sub, () =>
  q("select key, value from public.app_state where key = $1", [key]));

const vorher = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  expect(dateien.includes(NEU), "la migration neuve est dans le dossier").toBe(true);
  // 18.10.2026 (train 4) — seules les ANTERIEURES jouent avant la mesure ;
  // les posterieures (semis sakra/lnb du 18.10) jouent apres NEU, comme en
  // production : jouees d'abord, elles touchaient des tables pas encore nees.
  for (const f of dateien.filter((x) => x < NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);

  await db.exec(`
    insert into auth.users (id, email) values
      ('${MA}', 'ma-t2@test'), ('${STATIST}', 'stat-t2@test'), ('${LOHN}', 'lohn-t2@test');
    insert into public.profiles (id, email, role, drole) values
      ('${MA}',      'ma-t2@test',   'mitarbeiter', null),
      ('${STATIST}', 'stat-t2@test', 'dispo', 'statistiker'),
      ('${LOHN}',    'lohn-t2@test', 'dispo', 'lohn');
    insert into public.app_state (key, value) values
      ('app:stammdaten', '{"mitarbeiter":[{"name":"Anna Muster","pin":"4711","tel":"+49 170 1","notfallTel":"+49 170 2"}]}'),
      ('state:finanzen', '{"einnahmen":[{"baustelle":"A-1","betrag":120000}]}'),
      ('state:lohnsaetze', '{"saetze":[]}'),
      ('state:personalakte', '{"akten":[]}')
    on conflict (key) do nothing;
  `);

  // ---- LE ROUGE D'AVANT ----
  vorher.maLiestStammdaten = (await liestAls("mitarbeiter", MA, "app:stammdaten")).length;
  vorher.maLiestFinanzen   = (await liestAls("mitarbeiter", MA, "state:finanzen")).length;

  await spielen(db, NEU);
  for (const f of dateien.filter((x) => x > NEU)) await spielen(db, f);
}, 300000);   // ZUG5 (04.11.2026) : toutes les migrations (+ 9 lots) dépassent les 20 s du hookTimeout du projet — même borne de mise en place que les autres bancs PGlite

describe("T2 — la lecture des cles sensibles de app_state", () => {
  it("AVANT la migration, un Mitarbeiter lisait les pin, les tel et les recettes", () => {
    // Le defaut lui-meme : `app_state_lesbar` rend « else true ».
    expect(vorher.maLiestStammdaten, "app:stammdaten etait lisible").toBe(1);
    expect(vorher.maLiestFinanzen, "state:finanzen etait lisible").toBe(1);
  });

  it("① DESARMEE, la migration ne changeait rien — et c'etait VOULU ; la cle s'arme apres mesure", async () => {
    // Une lecture refusee ne leve pas : elle rend zero ligne. Armer sans avoir
    // mesure quels profils ouvrent les ecrans qui lisent la cle viderait donc
    // un ecran en silence. T2 posait ses deux cles desarmees.
    // 27.10.2026 (W4 RLS-Lesen 040770/040780) — state:finanzen est armee apres
    // mesure de ses lecteurs : finanzen.daten_lesen (tous les profils Dispo :
    // postfach, dokumentation, LN, finanzen) ; le monde MA ne l'affiche pas.
    const etat = await q(`select grundschluessel, permission, scharf from public.app_state_lesematrix
                           where grundschluessel = 'state:finanzen'`);
    expect(etat).toEqual([{ grundschluessel: "state:finanzen", permission: "finanzen.daten_lesen", scharf: true }]);
    expect((await liestAls("mitarbeiter", MA, "state:finanzen")).length).toBe(0);
    // desarmer rend exactement l'etat d'avant, et le verdict se tait
    await db.exec("update public.app_state_lesematrix set scharf = false where grundschluessel = 'state:finanzen'");
    try {
      // ZUG5 (04.11.2026) : S1 EIN (20261103180000 + 180290, C1) — derrière la Lesematrix, la liste blanche du
      // Mitarbeiter juge encore : state:finanzen n'y est pas. Désarmer la ligne T2 ne la lui rouvre donc plus ;
      // le verdict de la Lesematrix, lui, se tait (ci-dessous).
      expect((await liestAls("mitarbeiter", MA, "state:finanzen")).length).toBe(0);
      const u = await als("mitarbeiter", MA, () => q("select public.app_state_lese_urteil('state:finanzen') as u"));
      expect(u[0].u).toBe(null);
    } finally {
      await db.exec("update public.app_state_lesematrix set scharf = true where grundschluessel = 'state:finanzen'");
    }
  });

  it("② ARMEE, la BASE refuse la lecture — et la rend a qui porte la permission", async () => {
    expect((await liestAls("mitarbeiter", MA, "state:finanzen")).length,
      "le Mitarbeiter ne voit plus les recettes").toBe(0);

    const traeger = await q(
      "select rolle from public.role_permissions where permission = 'finanzen.daten_lesen' order by 1");
    expect(traeger.length, "la permission exigee est bien attribuee a quelqu'un").toBeGreaterThan(0);
    expect(traeger.map((r) => r.rolle)).toContain("lohn");
    expect(traeger.map((r) => r.rolle)).not.toContain("mitarbeiter");
    expect((await liestAls("lohn", LOHN, "state:finanzen")).length,
      "celui qui porte la permission lit encore").toBe(1);
    expect((await liestAls("statistiker", STATIST, "state:finanzen")).length).toBe(1);
  });

  it("③ les quatre branches nommees du 09.10 jugent comme avant", async () => {
    // Les taux horaires exigent lohnsatz.select — le statisticien ne l'a pas.
    expect((await liestAls("statistiker", STATIST, "state:lohnsaetze")).length).toBe(0);
    expect((await liestAls("lohn", LOHN, "state:lohnsaetze")).length).toBe(1);
    // La personalakte exige personal.select.
    expect((await liestAls("mitarbeiter", MA, "state:personalakte")).length).toBe(0);
    // L'ordre du CASE est la regle : les branches nommees restent PREMIERES.
    const [{ src }] = await q(
      "select pg_get_functiondef(p.oid) as src from pg_proc p join pg_namespace n on n.oid = p.pronamespace"
      + " where n.nspname = 'public' and p.proname = 'app_state_lesbar'");
    // 31.10.2026 (r363.6, K1-BAU-3636-A) — C15 E20 (merge 27e9d894d, GRÜN
    // #43 6542418657) pose DEVANT une branche à clé propre, `state:finanzen`,
    // derrière son schalter (AUS par défaut), qui appelle `app_state_lese_urteil`
    // à l'intérieur. Le marqueur nu tombait donc sur elle. On mesure la branche
    // GÉNÉRIQUE elle-même (`when … app_state_lese_urteil(p_key) is not null`),
    // et on exige en plus que TOUT ce qui précède les branches nommées soit une
    // branche à clé propre qui n'est ni paie, ni taux, ni coûts, ni personal.
    // 03.11.2026 (PERF RLS, 20261103120000) : la branche générique devient
    // « else coalesce(ma_lese_urteil, lese_urteil, true) » — même verdict, chaque
    // urteil calculé une fois ; elle reste DERNIÈRE, après les branches nommées.
    const generisch = src.includes("when public.app_state_lese_urteil(p_key) is not null")
      ? "when public.app_state_lese_urteil(p_key) is not null"
      : "else coalesce(public.app_state_ma_lese_urteil(p_key),";
    const ordre = ["= 'state:lohnsaetze'", "= 'state:lohnkosten'", "app_state_ist_lohn",
                   "app_state_ist_personal", generisch];
    let pos = -1;
    for (const marke of ordre) {
      const i = src.indexOf(marke);
      expect(i, `la branche ${marke} existe`).toBeGreaterThan(-1);
      expect(i, `la branche ${marke} vient apres la precedente`).toBeGreaterThan(pos);
      pos = i;
    }
    const kopf = src.slice(src.indexOf("select case"), src.indexOf("= 'state:lohnsaetze'"));
    expect(kopf.length, "le CASE est lisible").toBeGreaterThan(0);
    for (const w of kopf.split(/\bwhen\b/).slice(1, -1)) {
      const m = /app_state_grundschluessel\(p_key\) = '([^']+)'/.exec(w);
      expect(m, `branche avant les nommees sans cle propre : ${w}`).toBeTruthy();
      // DELTA (R47 A1) : la condition, jusqu'a `then`, ne s'elargit par aucun `or`.
      const bedingung = w.split(/\bthen\b/)[0];
      expect(/\bor\b/i.test(bedingung), `branche avant les nommees elargie par « or » : ${bedingung}`).toBe(false);
      expect(["state:lohnsaetze", "state:lohnkosten"]).not.toContain(m[1]);
      const [{ lohn, personal }] = await q(
        "select public.app_state_ist_lohn($1) as lohn, public.app_state_ist_personal($1) as personal", [m[1]]);
      expect(lohn, `${m[1]} est une cle de paie : elle passerait avant sa branche nommee`).toBe(false);
      expect(personal, `${m[1]} est une cle personal : elle passerait avant sa branche nommee`).toBe(false);
    }
  });

  it("④ la table qui porte la matrice de lecture est hors de portee de la porte REST", async () => {
    const [{ rls }] = await q("select relrowsecurity as rls from pg_class where relname = 'app_state_lesematrix'");
    expect(rls).toBe(true);
    const e = await fehler(als("mitarbeiter", MA, () => q("select * from public.app_state_lesematrix")));
    expect(e).toMatch(/permission denied/i);
  });

  it("app:stammdaten : armee apres sa SCISSION par champ — la ligne a config.write, les autres leur projection", async () => {
    // La cle MELANGE la fiche personnelle (pin, tel, notfall) et la
    // configuration de la maison (funktionen, schreibrechte, kunden, preis).
    // La RLS juge la LIGNE, pas le champ. 27.10.2026 (W4 RLS-Lesen) — la
    // scission est faite par champ : app_state_eigen_lesen rend a chacun la
    // cle sans PIN et sans la part personnelle des autres ; la ligne entiere
    // reste a config.write (20261027040750, armee en 040760).
    const [{ scharf, permission, notiz }] = await q(
      "select scharf, permission, notiz from public.app_state_lesematrix where grundschluessel = 'app:stammdaten'");
    expect(scharf).toBe(true);
    expect(permission).toBe("config.write");
    expect(notiz).toMatch(/app_state_eigen_lesen/);
    expect((await liestAls("mitarbeiter", MA, "app:stammdaten")).length, "la ligne entiere est cachee").toBe(0);
    const [{ r }] = await als("mitarbeiter", MA, () => q("select public.app_state_eigen_lesen('app:stammdaten') r"));
    const [fiche] = JSON.parse(r.value).mitarbeiter;
    // r35 (27.10.2026, Entscheid E8, 20261029180600) : la session Mitarbeiter lit
    // sa part « ma » — sa fiche entiere, ses collegues {id, name, tel, funktionen},
    // les autres {id, name}. Ce compte n'est relie a aucune fiche (ni
    // mitarbeiter_id ni email) : Anna est une AUTRE, elle perd aussi le tel.
    expect(fiche).toEqual({ name: "Anna Muster" });
    expect(r.value).not.toMatch(/4711|\+49 170/);
  });
});
