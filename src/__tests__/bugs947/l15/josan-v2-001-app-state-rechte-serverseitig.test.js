// ============================================================
//  BUGS-947 · JOSAN-V2-001 (P1) — LES DROITS D'ECRITURE DE app_state SONT-ILS
//  APPLIQUES PAR LA BASE, OU SEULEMENT PAR L'ECRAN ?
//
//  Le banc joue TOUTES les migrations dans PGlite (en proces : aucune base
//  n'est touchee), s'arrete AVANT la migration neuve, et mesure d'abord le
//  ROUGE D'AVANT : un compte dont le profil Dispo est `kraftstoff` ECRIT
//  `state:material` par la porte REST, alors que la matrice
//  (roles.js, SCHREIB_BEREICHE.material = master, chefin, teamleiter,
//  einsatzleiter, material) ne lui donne pas ce droit. C'est le defaut :
//  `torwache.js:78` le refuserait, mais il ne vit que dans le navigateur.
//
//  Puis il pose la migration et mesure le refus de la BASE :
//   ① kraftstoff n'ecrit plus `state:material` — ni par UPDATE, ni par INSERT ;
//   ② `material` ecrit encore : la migration ne retire aucun droit legitime ;
//   ③ un Mitarbeiter ecrit encore : la matrice se tait devant un mot qui n'est
//      pas un profil Dispo (torwache.js:71-77) ;
//   ④ la surcharge des Stammdaten est lue par le serveur : une fois
//      `schreibrechte.material` elargi a kraftstoff, kraftstoff ecrit ;
//   ⑤ les cles de `legacy/App.jsx` restent au repli d'avant — la migration ne
//      casse pas l'ecran legacy ;
//   ⑥ LE SEMIS NE PEUT PAS DERIVER DU CODE : la matrice semee dans le SQL est
//      recalculee ici depuis roles.js et depuis les declarations de porte du
//      depot, puis comparee ligne a ligne.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SCHREIB_BEREICHE, ALLE_PROFILE } from "../../../lib/roles.js";
import { matrixAusDemCode, KASKADE_GEDECKT } from "./_matrix-aus-dem-code.js";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./_pglite-dekor.js";

const ROOT = process.cwd();
const NEU = "20261016090000_bugs947_001_app_state_rechte_serverseitig.sql";

const KRAFTSTOFF = "00000000-0000-4000-8000-000009470001";
const PM    = "00000000-0000-4000-8000-000009470002";
const MA          = "00000000-0000-4000-8000-000009470003";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

/** Sous l'identite d'un compte : son role serveur dans le JWT, son id en `sub`. */
async function als(rolle, sub, fn) {
  const claims = JSON.stringify({ sub, user_role: rolle, user_roles: [rolle], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
/** Rend le message d'erreur, ou null si le geste a passe. */
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

/** Une ECRITURE par la porte REST : exactement ce que fait `sSet` en mode equipe. */
const schreibenAls = (rolle, sub, key, wert) => als(rolle, sub, () =>
  q("update public.app_state set value = $2, updated_at = now() where key = $1 returning key", [key, wert]));
const einfuegenAls = (rolle, sub, key, wert) => als(rolle, sub, () =>
  q("insert into public.app_state (key, value) values ($1, $2) returning key", [key, wert]));

/** Une ligne changee = l'ecriture a passe ; zero ligne = la policy l'a filtree. */
const geschrieben = (zeilen) => Array.isArray(zeilen) && zeilen.length > 0;

const vorher = {};
/** La matrice derivee du code. 06.11.2026 (lot rouges-charge) : elle est
 *  CALCULEE UNE FOIS, dans le beforeAll, et lue par les trois bancs qui
 *  l'interrogent. Avant, chacun la recalculait (≈ 7 s seul : lecture et
 *  balayage de src/), et sous la charge de la suite entiere chacun depassait
 *  les 20 s du testTimeout par defaut. La fonction est pure sur un depot fige :
 *  la calculer trois fois ne verifiait rien de plus. Aucune borne n'a bouge. */
let AUS;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  expect(dateien.includes(NEU), "la migration neuve est dans le dossier").toBe(true);
  // 18.10.2026 (train 4) — SEULES LES MIGRATIONS ANTERIEURES jouent avant la
  // mesure du « rouge d'avant » : une migration POSTERIEURE a NEU (le semis
  // sakra/lnb du 18.10) touche les tables que NEU cree, et la jouer d'abord
  // cassait le decor. Les posterieures jouent apres NEU, comme en production.
  for (const f of dateien.filter((x) => x < NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  // Les droits de table que Supabase pose par defaut : la porte REST est
  // grande ouverte, seule la policy juge. Les reproduire rend la mesure
  // honnete — et prouve que le `revoke` de la migration tient malgre eux.
  await supabaseTischrechte(db);

  await db.exec(`
    insert into auth.users (id, email) values
      ('${KRAFTSTOFF}', 'kraftstoff947@test'), ('${PM}', 'pm947@test'), ('${MA}', 'ma947@test');
    insert into public.profiles (id, email, role, drole) values
      ('${KRAFTSTOFF}', 'kraftstoff947@test', 'dispo', 'kraftstoff'),
      ('${PM}',   'pm947@test',   'dispo', 'projektmanager'),
      ('${MA}',         'ma947@test',         'mitarbeiter', null);
    insert into public.app_state (key, value) values
      ('state:projekte', '{"projekte":[]}'),
      ('state:unterkunft_zuordnungen', '{"zuordnungen":[]}'),
      ('state:anwesen', '{}'),
      ('app:stammdaten', '{"funktionen":[]}')
    on conflict (key) do nothing;
  `);

  // ---- LE ROUGE D'AVANT, mesure sur le code d'avant la migration ----
  vorher.kraftstoffSchreibtProjekte =
    geschrieben(await schreibenAls("kraftstoff", KRAFTSTOFF, "state:projekte", '{"projekte":["vorher"]}'));
  vorher.kraftstoffSchreibtZuordnungen =
    geschrieben(await schreibenAls("kraftstoff", KRAFTSTOFF, "state:unterkunft_zuordnungen", '{"zuordnungen":["vorher"]}'));

  await spielen(db, NEU);
  for (const f of dateien.filter((x) => x > NEU)) await spielen(db, f);
  AUS = matrixAusDemCode(ROOT);
  // 04.11.2026 (train 5) : le décor rejoue TOUTES les migrations (≈ 40 s seul,
  // davantage sous la suite) — le délai de 20 s de vite.config ne suffit plus.
  // Même délai que les autres décors PGlite de la maison ; aucune clause changée.
}, 300000);

describe("JOSAN-V2-001 — la matrice des droits d'ecriture, cote serveur", () => {
  it("AVANT la migration, un profil kraftstoff ecrivait le materiel et les logements", () => {
    // Le defaut lui-meme : la RLS ne nommait pas ces cles, donc
    // app_state_schreibbar retombait sur app_state_lesbar -> « else true ».
    expect(vorher.kraftstoffSchreibtProjekte).toBe(true);
    expect(vorher.kraftstoffSchreibtZuordnungen).toBe(true);
  });

  it("① APRES, la BASE refuse l'ecriture sans droit — par UPDATE comme par INSERT", async () => {
    const u = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:projekte", '{"projekte":["nachher"]}');
    expect(geschrieben(u), "l'UPDATE ne touche plus aucune ligne").toBe(false);

    const i = await fehler(einfuegenAls("kraftstoff", KRAFTSTOFF, "state:qm_freigaben", '{}'));
    expect(i, "l'INSERT est leve par la policy, pas par l'ecran").toMatch(/row-level security|violates/i);

    // et la valeur n'a pas bouge
    const [{ value }] = await q("select value from public.app_state where key = 'state:projekte'");
    expect(JSON.parse(value).projekte).not.toContain("nachher");
  });

  it("② le profil du domaine ecrit encore : aucun droit legitime n'est retire", async () => {
    const u = await schreibenAls("projektmanager", PM, "state:projekte", '{"projekte":["projektmanager"]}');
    expect(geschrieben(u)).toBe(true);
    const [{ value }] = await q("select value from public.app_state where key = 'state:projekte'");
    expect(JSON.parse(value).projekte).toContain("projektmanager");
  });

  it("③ devant un mot qui n'est pas un profil Dispo, la matrice se tait (torwache.js:71-77)", async () => {
    // Un Mitarbeiter n'a pas de drole : le juger reviendrait a lui refuser son
    // propre Nachweis. La base doit se taire exactement comme la porte.
    const d = await als("mitarbeiter", MA, () => q("select public.app_state_drole() as d"));
    expect(d[0].d).toBe(null);
    const urteil = await als("mitarbeiter", MA, () =>
      q("select public.app_state_matrix_urteil('state:projekte') as u"));
    expect(urteil[0].u, "la matrice ne se prononce pas").toBe(null);
  });

  it("④ la surcharge des Stammdaten est lue par le serveur, pas seulement par l'ecran", async () => {
    // schreibRollen (roles.js:1784) : une surcharge exploitable REMPLACE le
    // standard, master toujours dedans. Le serveur doit suivre, sinon il
    // refuserait un role que l'ecran autorise.
    await db.query("update public.app_state set value = $1 where key = 'app:stammdaten'",
      ['{"funktionen":[],"schreibrechte":{"projekte":["kraftstoff"]}}']);
    const roh = await q("select droles from public.app_state_bereich_override where bereich = 'projekte'");
    expect(roh[0].droles.sort()).toEqual(["kraftstoff"]);
    const liste = await q("select public.app_state_bereich_droles('projekte') as l");
    expect(liste[0].l.sort(), "master est toujours ajoute").toEqual(["kraftstoff", "master"]);

    const u = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:projekte", '{"projekte":["surcharge"]}');
    expect(geschrieben(u), "la surcharge ouvre la porte cote serveur aussi").toBe(true);

    // une surcharge inexploitable retombe sur le standard — jamais sur personne
    await db.query("update public.app_state set value = $1 where key = 'app:stammdaten'",
      ['{"funktionen":[],"schreibrechte":{"projekte":[]}}']);
    const zurueck = await q("select public.app_state_bereich_droles('projekte') as l");
    expect(zurueck[0].l.sort()).toEqual([...SCHREIB_BEREICHE.projekte.standard].sort());
    const n = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:projekte", '{"projekte":["wieder-nein"]}');
    expect(geschrieben(n)).toBe(false);
  });

  it("⑤ les cles qu'un chemin sans porte ecrit restent au repli : l'ecran legacy ne casse pas", async () => {
    // state:anwesen est ecrit par legacy/App.jsx, qui n'a pas de porte. La
    // mettre dans la matrice aurait refuse l'ecran au lieu de le garder.
    const dans = await q("select 1 from public.app_state_schreibmatrix where grundschluessel = 'state:anwesen'");
    expect(dans.length, "state:anwesen reste hors matrice").toBe(0);
    const u = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:anwesen", '{"tag":"x"}');
    expect(geschrieben(u)).toBe(true);
  });

  it("le levier desarme rend EXACTEMENT le comportement d'avant", async () => {
    await db.exec("update public.app_state_matrix_schalter set scharf = false");
    const u = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:projekte", '{"projekte":["desarme"]}');
    expect(geschrieben(u)).toBe(true);
    await db.exec("update public.app_state_matrix_schalter set scharf = true");
    const v = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:projekte", '{"projekte":["rearme"]}');
    expect(geschrieben(v)).toBe(false);
  });

  it("les quatre branches nommees du 07.10 gardent leur mot : rien n'est elargi", async () => {
    const [{ src }] = await q(
      "select pg_get_functiondef(p.oid) as src from pg_proc p join pg_namespace n on n.oid = p.pronamespace"
      + " where n.nspname = 'public' and p.proname = 'app_state_schreibbar'");
    const ordre = ["= 'app:ui'", "= 'state:verwaltung'", "= 'state:lohnklaerung'",
                   "= 'state:woerterbuch'", "app_state_ist_lohn", "app_state_matrix_urteil", "app_state_lesbar"];
    let pos = -1;
    for (const marke of ordre) {
      const i = src.indexOf(marke);
      expect(i, `la branche ${marke} existe`).toBeGreaterThan(-1);
      expect(i, `la branche ${marke} vient apres la precedente`).toBeGreaterThan(pos);
      pos = i;
    }
  });

  it("les tables qui PORTENT la matrice ne sont ni lisibles ni ecrivables par la porte REST", async () => {
    for (const t of ["app_state_schreibmatrix", "app_state_bereich_standard",
                     "app_state_dispo_profil", "app_state_bereich_override", "app_state_matrix_schalter"]) {
      const [{ rls }] = await q("select relrowsecurity as rls from pg_class where relname = $1", [t]);
      expect(rls, `${t} porte RLS`).toBe(true);
      const e = await fehler(als("kraftstoff", KRAFTSTOFF, () => q(`select * from public.${t}`)));
      expect(e, `${t} est hors de portee d'un compte connecte`).toMatch(/permission denied/i);
    }
  });

  it("⑥ le semis du SQL ne peut pas deriver du code : il est recalcule et compare", async () => {
    const aus = AUS;

    const semeeM = await q("select grundschluessel, bereich from public.app_state_schreibmatrix");
    const istM = semeeM.map((r) => `${r.grundschluessel}|${r.bereich}`).sort();
    const sollM = aus.paare.map(([k, b]) => `${k}|${b}`).sort();
    expect(istM, "la matrice cle -> domaine est celle du code").toEqual(sollM);

    const semeeS = await q("select bereich, drole from public.app_state_bereich_standard");
    const istS = semeeS.map((r) => `${r.bereich}|${r.drole}`).sort();
    const sollS = [...new Set(aus.paare.map(([, b]) => b))]
      .flatMap((b) => (SCHREIB_BEREICHE[b].standard || []).map((d) => `${b}|${d}`)).sort();
    expect(istS, "le standard de chaque domaine est celui de roles.js").toEqual(sollS);

    const semeeP = (await q("select drole from public.app_state_dispo_profil")).map((r) => r.drole).sort();
    expect(semeeP, "les quinze profils sont ceux de DISPO_ALLOW").toEqual([...ALLE_PROFILE].sort());

    // chaque domaine seme existe vraiment dans la matrice du code
    for (const [, b] of aus.paare) expect(SCHREIB_BEREICHE[b], `domaine ${b} connu`).toBeTruthy();
  });

  it("aucune cle de la matrice n'est ecrite par un chemin sans porte", () => {
    // L'invariant de construction : le serveur ne refuse JAMAIS plus que la
    // porte. S'il se casse, une cle gardee est ecrite par un chemin que la
    // matrice ne connait pas, et cet ecran se met a echouer en production.
    const aus = AUS;
    const gardee = new Set(aus.paare.map(([k]) => k));
    const verletzt = [...aus.offen.entries()].filter(([k]) => gardee.has(k));
    expect(verletzt.map(([k, f]) => `${k} <- ${[...f].join(" ")}`)).toEqual([]);
  });

  // ============================================================
  //  16.10.2026 — LA MEME REGLE, POUR LE CHEMIN QUE J'AVAIS MANQUE : UNE
  //  METHODE EXCLUE DE SA PORTE.
  //
  //  Ce banc etait VERT avec `state:material` dans la matrice, et il avait
  //  tort. `seriellesRepository` accepte deux listes d'exclusion (`nurLesen`,
  //  `ohneWache`) ; une methode qui y figure n'est pas gardee. Vingt-trois
  //  methodes exclues ECRIVENT, sur onze cles — et la pire n'est pas une
  //  cascade : `materialRepository.uebersicht`, declaree LECTURE PURE, appelle
  //  `sSet(MATERIAL_KEY, …)` pour completer l'inventaire depuis les
  //  Stammdaten. Elle tourne a la simple ouverture de l'ecran. Or le profil
  //  `qm` OUVRE « material » (DISPO_ALLOW) sans etre dans sa liste
  //  d'ecriture : matrice armee, la base lui aurait refuse une ecriture que
  //  l'ecran ne lui demandait pas — un ecran casse par la garde.
  //
  //  Les onze cles sortent donc de la matrice, et ce banc le PROUVE sur la
  //  base : le profil sans droit ecrit encore `state:material`, exactement
  //  comme avant. C'est un trou qui reste ouvert, nomme, et dont la
  //  fermeture demande d'abord que `uebersicht` cesse d'ecrire.
  // ============================================================
  it("une cle dont une methode HORS PORTE ecrit reste hors matrice, et la base le montre", async () => {
    const aus = AUS;
    const gardee = new Set(aus.paare.map(([k]) => k));
    const verletzt = [...aus.ausnahmen.keys()].filter((k) => gardee.has(k));
    expect(verletzt, `cles gardees malgre une methode hors porte : ${verletzt.join(", ")}`).toEqual([]);

    // R33 · 27.10.2026 : `uebersicht` n'ecrit plus (catalogue derive dans
    // `norm`). La cascade de l'Austritt (`mitarbeiterEntfernt`, ohneWache) est
    // COUVERTE par la porte de son seul appelant, `torWache("verwaltung")` :
    // declaree (KASKADE_GEDECKT, coordination variante A, 27.10.2026) et
    // verifiee a la source. state:material entre donc dans la matrice
    // (20261029120200) avec material ∪ verwaltung ∪ plan.
    expect(aus.ausnahmen.has("state:material"), "plus aucune methode hors porte non couverte").toBe(false);
    const g = KASKADE_GEDECKT.find((x) => x.schluessel === "state:material");
    expect(g && g.seit, "la couverture est datee").toMatch(/27\.10\.2026/);
    const dans = (await q("select bereich from public.app_state_schreibmatrix where grundschluessel = 'state:material' order by 1"))
      .map((r) => r.bereich);
    expect(dans).toEqual(["material", "plan", "verwaltung"]);
    // 27.10.2026 (Release 3.1, Befund A1) — le trou est FERME hors matrice :
    // uebersicht ne persiste plus que sous darfSchreiben("material"), et
    // app_state_luecken_urteil (20261027110000) couvre la porte ET les
    // chemins hors porte. kraftstoff n'a aucun de ces domaines.
    await db.exec("insert into public.app_state (key, value) values ('state:material', '{}') on conflict (key) do nothing");
    const u = await schreibenAls("kraftstoff", KRAFTSTOFF, "state:material", '{"artikel":["trou-ouvert"]}');
    expect(geschrieben(u), "le trou de state:material est ferme par la table des lacunes").toBe(false);
  });
});
