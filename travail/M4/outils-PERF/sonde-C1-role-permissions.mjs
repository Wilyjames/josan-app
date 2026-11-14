// SONDE C-1 (jetable, hors dépôt) : la forme « exists sans prédicat permission »
// balaye-t-elle, et la comparaison enum change-t-elle le plan ? 1 908 lignes, comme la prod.
import { PGlite } from "@electric-sql/pglite";
const db = await new PGlite();
await db.exec(`
  create type rolle as enum ('administrator','geschaeftsfuehrung','verwaltung','qualitaetsmanagement',
    'einsatzleiter','disponent','mitarbeiter','lohnbuero','materialverwaltung','kraftstoff');
  create table role_permissions (rolle rolle not null, permission text not null, darf_schreiben boolean default false, primary key (rolle, permission));
`);
// 1 908 lignes : 10 rôles × ~191 permissions
const perms = [];
for (let i = 0; i < 191; i++) perms.push("perm.nr" + i);
const roles = ['administrator','geschaeftsfuehrung','verwaltung','qualitaetsmanagement','einsatzleiter','disponent','mitarbeiter','lohnbuero','materialverwaltung','kraftstoff'];
const vals = [];
for (const r of roles) for (const p of perms) vals.push(`('${r}','${p}',false)`);
await db.exec(`insert into role_permissions values ${vals.join(",")};`);
await db.exec(`create index if not exists role_permissions_permission_rolle_idx on role_permissions (permission, rolle);`);
await db.exec(`analyze role_permissions;`);
const n = await db.query(`select count(*)::int as n from role_permissions`);
console.log("lignes :", n.rows[0].n);

const plan = async (titre, sql) => {
  const r = await db.query("explain (analyze, buffers) " + sql);
  const txt = r.rows.map((x) => Object.values(x)[0]).join("\n");
  const scan = /Seq Scan/.test(txt) ? "SEQ SCAN" : (/Index (Only )?Scan/.test(txt) ? "INDEX" : "?");
  const lu = (txt.match(/rows=(\d+) loops/) || [])[1];
  console.log(`\n--- ${titre} → ${scan}`);
  console.log(txt.split("\n").slice(0, 4).join("\n"));
};

// ① la forme trouvée en prod : exists SANS prédicat permission, rolle castée en texte
await plan("① exists, pas de permission, rolle::text = any (prod : u2_endliste:210, lotb:1012)",
  `select exists (select 1 from role_permissions rp where rp.rolle::text = any (array['mitarbeiter','disponent']))`);
// ② la même, comparée sur l'enum
await plan("② exists, pas de permission, rolle = any (enum)",
  `select exists (select 1 from role_permissions rp where rp.rolle = any (array['mitarbeiter','disponent']::rolle[]))`);
// ③ avec un index sur (rolle) en plus
await db.exec(`create index role_permissions_rolle_idx on role_permissions (rolle);`);
await db.exec(`analyze role_permissions;`);
await plan("③ ② + index (rolle)",
  `select exists (select 1 from role_permissions rp where rp.rolle = any (array['mitarbeiter','disponent']::rolle[]))`);
await plan("③bis ① + index (rolle) (le cast tient-il encore l'index ?)",
  `select exists (select 1 from role_permissions rp where rp.rolle::text = any (array['mitarbeiter','disponent']))`);
// ④ la forme avec permission (celle que l'index (permission, rolle) sert)
await plan("④ avec permission = $ et rolle::text = any (authorize)",
  `select exists (select 1 from role_permissions rp where rp.permission = 'perm.nr7' and rp.rolle::text = any (array['mitarbeiter','disponent']))`);
await db.close();
