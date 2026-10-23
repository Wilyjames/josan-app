import { PGlite } from "@electric-sql/pglite";
const db = await new PGlite();
await db.exec(`
  create table public.baustellen (id uuid primary key, name text not null);
  create table public.baustellen_loeschlaeufe (id uuid primary key, am timestamptz not null default now());
  -- LA TABLE TELLE QUE LA MAISON LA DECLARE (j1_journale_und_audits.sql)
  create table public.baustellen_loeschungen (
    id uuid primary key,
    lauf_id uuid not null references public.baustellen_loeschlaeufe (id) on delete cascade,
    baustelle_name text not null,
    baustelle_id uuid references public.baustellen (id) on delete set null,
    am timestamptz not null default now(),
    created_at timestamptz not null default now(),
    unique (lauf_id, baustelle_name)
  );
`);
const uuid = () => crypto.randomUUID();
const vId = uuid(), lauf = uuid();
await db.query(`insert into public.baustellen (id, name) values ('${vId}', 'P-FK-BAU')`);
await db.query(`insert into public.baustellen_loeschlaeufe (id) values ('${lauf}')`);

// L ORDRE DE LA MAISON, mot pour mot (k6b:158 puis :161)
console.log("--- 1. l ordre actuel : on supprime, PUIS on journalise ---");
await db.exec(`delete from public.baustellen where id = '${vId}'`);
try {
  await db.query(`insert into public.baustellen_loeschungen (id, lauf_id, baustelle_name, baustelle_id, am)
                  values ('${uuid()}', '${lauf}', 'P-FK-BAU', '${vId}', now())`);
  console.log("    le journal est passe  <-- inattendu");
} catch (e) {
  console.log("    REFUS :", String(e.message).split("\n")[0]);
}
const n1 = await db.query(`select count(*)::int c from public.baustellen_loeschungen`);
console.log("    lignes de journal ecrites :", n1.rows[0].c, "  (la suppression n a laisse AUCUNE trace)");

// LE CAS QUI PASSE AUJOURD HUI : un nom qui ne resout aucune ligne -> v_id NULL
console.log("--- 2. le meme geste quand la Baustelle n existe pas (v_id NULL) ---");
await db.query(`insert into public.baustellen_loeschungen (id, lauf_id, baustelle_name, baustelle_id, am)
                values ('${uuid()}', '${lauf}', 'P-FK-INTROUVABLE', null, now())`);
const n2 = await db.query(`select count(*)::int c from public.baustellen_loeschungen`);
console.log("    lignes de journal :", n2.rows[0].c, "  -> NULL passe la contrainte : seul le cas REEL echoue");

// LE CORRECTIF (b) : le journal d une suppression ne refere pas la table vivante
console.log("--- 3. correctif : la contrainte retiree, l id reste une MEMOIRE ---");
await db.exec(`alter table public.baustellen_loeschungen
                 drop constraint baustellen_loeschungen_baustelle_id_fkey`);
const v2 = uuid();
await db.query(`insert into public.baustellen (id, name) values ('${v2}', 'P-FK-BAU-2')`);
await db.exec(`delete from public.baustellen where id = '${v2}'`);
await db.query(`insert into public.baustellen_loeschungen (id, lauf_id, baustelle_name, baustelle_id, am)
                values ('${uuid()}', '${lauf}', 'P-FK-BAU-2', '${v2}', now())`);
const j = await db.query(`select baustelle_name, baustelle_id from public.baustellen_loeschungen order by baustelle_name`);
console.log("    journal apres correctif :");
for (const row of j.rows) console.log("      ", row.baustelle_name, "|", row.baustelle_id ?? "NULL");
console.log("    -> la suppression REELLE laisse sa trace, AVEC son id, et sans violer quoi que ce soit.");
await db.close();
