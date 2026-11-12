// ============================================================
//  03.09.2026 — NACHSPIEL (rejeu) · « L'ecran cache les taux horaires, le
//  reseau les donne : Q23 ouvre state:lohnsaetze a l'Einsatzleitung »
//  (cluster DB).
//
//  POURQUOI CE BANC EXISTE. Le 02.09 le cas a ete rendu en « nicht » avec ce
//  motif : « Q23 est la decision de le propriétaire, ne pas toucher ». Personne ne l'a
//  REJOUE. Or entre-temps la migration Q15 (20260903091000_q15_lohnsatz_select)
//  a coupe la paie en deux etages — et la seule preuve de ce decoupage vit
//  dans `scripts/db-test.mjs`, que `npx vitest run` (la commande de reference
//  du verdict de deploiement, vite.config.js l.40) N'EXECUTE JAMAIS. La
//  garantie existait donc sans garde dans le verdict.
//
//  CE QUE FAIT CE BANC. Il monte un VRAI Postgres (PGlite, en memoire), y pose
//  la table `role_permissions` et les stubs de JWT, puis APPLIQUE, telles
//  quelles et dans l'ordre du depot, les quatre migrations qui ecrivent la
//  serrure de la paie. Rien n'est recopie : les corps SQL sont lus dans
//  `supabase/migrations/`, donc si quelqu'un les change, ce banc suit.
//  Ensuite on INTERROGE la base, role par role, cle par cle.
//
//  L'ETAT DENONCE : `einsatzleiter` obtient `true` sur
//  `app_state_lesbar('state:lohnsaetze')`. On le TENTE ; la base repond.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const lies = (n) => fs.readFileSync(path.join(MIG, n), "utf8");

// L'ordre du depot est la migration : Q15 doit passer APRES Q23, sans quoi sa
// branche de tete serait ecrasee. On les nomme donc dans cet ordre exact.
const KETTE = [
  "20260813120000_app_state_lohn_rollen.sql",   // la serrure d'origine
  "20260902140000_n403_personalakte.sql",  // app_state_schreibbar nait
  "20260902190000_q23_lohn_lesen_einsatzleitung.sql", // Q23 : l'EL lit la paie
  "20260903091000_q15_lohnsatz_select.sql",     // Q15 : … mais pas les taux
];

/** Ne garde d'un fichier de migration que ce que ce banc peut porter :
 *  les insert dans role_permissions et les fonctions du predicat. Les policies
 *  et les grants s'appuient sur des objets Supabase absents d'un PGlite nu. */
function nurPraedikat(sql) {
  const stuecke = [];
  const insert = sql.match(/insert into public\.role_permissions[\s\S]*?;/g) || [];
  stuecke.push(...insert);
  const fn = sql.match(/create or replace function public\.app_state_[a-z_]+\(p_key text\)[\s\S]*?\$\$;/g) || [];
  stuecke.push(...fn);
  return stuecke;
}

let db;
/** La question, posee comme la posent les policies `app_state_lesen/_aendern`. */
const darfLesen = async (rolle, key) => {
  const r = await db.query(`select public.app_state_lesbar($1) as ok`, [key], { paramTypes: [] })
    .catch(async () => db.query(`select public.app_state_lesbar('${key}') as ok`));
  return r.rows[0].ok;
};

async function alsRolle(rolle, fn) {
  await db.exec(`set local role none;`).catch(() => {});
  await db.exec(`select set_config('josan.rolle', ${quote(rolle)}, false);`);
  return fn();
}
const quote = (s) => "'" + String(s).replace(/'/g, "''") + "'";

beforeAll(async () => {
  db = new PGlite();
  // Le decor minimal : la table des permissions et les deux lecteurs de JWT
  // que `public.authorize` consulte (migration 20260724160000). Ici le « JWT »
  // est un reglage de session — c'est le seul point feint du banc.
  await db.exec(`
    create schema if not exists public;
    create table public.role_permissions (
      rolle text not null, permission text not null,
      primary key (rolle, permission));
    create or replace function public.jwt_rolle() returns text
      language sql stable as $$ select coalesce(current_setting('josan.rolle', true), '') $$;
    create or replace function public.jwt_rollen() returns text[]
      language sql stable as $$ select array[coalesce(current_setting('josan.rolle', true), '')] $$;
    create or replace function public.authorize(p_permission text) returns boolean
      language sql stable as $$
        select exists (select 1 from public.role_permissions rp
          where rp.permission = p_permission
            and (rp.rolle::text = public.jwt_rolle()
              or rp.rolle::text = any (public.jwt_rollen()))) $$;
  `);
  for (const datei of KETTE) {
    for (const stueck of nurPraedikat(lies(datei))) {
      // `security definer` / `set search_path` n'ont pas de sens sur un PGlite
      // nu (pas de role postgres separe) : on les retire, le CORPS reste.
      await db.exec(stueck.replace(/security definer set search_path = public, pg_temp/g, ""));
    }
  }
}, 60000);

afterAll(async () => { if (db) await db.close(); });

// Ce que la migration Q15 promet, role par role. La liste sort de son propre
// texte (« administrator, geschaeftsfuehrung, lohn »), pas d'une supposition.
const PAIE = ["administrator", "geschaeftsfuehrung", "lohn"];
const AUTRES = ["einsatzleiter", "teamleiter", "statistiker", "verwaltung", "mitarbeiter"];

describe("NACHSPIEL DB · on TENTE d'ouvrir state:lohnsaetze a l'Einsatzleitung", () => {
  it("l'etat denonce ne se produit PLUS : einsatzleiter recoit false sur les taux horaires", async () => {
    const ok = await alsRolle("einsatzleiter", () => darfLesen("einsatzleiter", "state:lohnsaetze"));
    expect(ok, "Q15 a coupe l'etage des baremes — c'etait la moitie manquante de Q23").toBe(false);
  });

  it("… et Q23 n'est pas renversee pour autant : le SUIVI lui reste ouvert", async () => {
    await alsRolle("einsatzleiter", async () => {
      expect(await darfLesen("einsatzleiter", "state:lohn"), "Bloc 15 : le suivi").toBe(true);
      expect(await darfLesen("einsatzleiter", "state:nachweis")).toBe(true);
      expect(await darfLesen("einsatzleiter", "state:buero")).toBe(true);
    });
  });

  it("… et elle n'ecrit toujours rien de la paie, taux compris", async () => {
    await alsRolle("einsatzleiter", async () => {
      for (const k of ["state:lohn", "state:lohnsaetze", "state:nachweis"]) {
        const r = await db.query(`select public.app_state_schreibbar('${k}') as ok`);
        expect(r.rows[0].ok, k).toBe(false);
      }
    });
  });
});

describe("NACHSPIEL DB · personne n'a rien perdu, et personne n'a rien gagne", () => {
  it("les trois metiers de la paie lisent ET ecrivent les taux, comme la veille", async () => {
    for (const r of PAIE) {
      await alsRolle(r, async () => {
        expect(await darfLesen(r, "state:lohnsaetze"), r + " lit les taux").toBe(true);
        const w = await db.query(`select public.app_state_schreibbar('state:lohnsaetze') as ok`);
        expect(w.rows[0].ok, r + " ecrit les taux").toBe(true);
      });
    }
  });

  it("aucun autre role ne lit les taux — la branche de tete de Q15 ne fuit nulle part", async () => {
    for (const r of AUTRES) {
      await alsRolle(r, async () => {
        expect(await darfLesen(r, "state:lohnsaetze"), r).toBe(false);
      });
    }
  });

  it("hors paie, la serrure ne bouge pas : une cle ordinaire reste lisible par tous", async () => {
    for (const r of [...PAIE, ...AUTRES]) {
      await alsRolle(r, async () => {
        expect(await darfLesen(r, "state:plan"), r).toBe(true);
      });
    }
  });
});

describe("NACHSPIEL DB · l'ORDRE des branches est la migration", () => {
  it("state:lohnsaetze satisfait AUSSI app_state_ist_lohn — d'ou la branche en tete", async () => {
    const r = await db.query(`select public.app_state_ist_lohn('state:lohnsaetze') as ok`);
    expect(r.rows[0].ok, "le LIKE state:lohn% l'attrape : sans branche en tete, Q15 serait morte").toBe(true);
  });
});
