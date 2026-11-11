// Générateur de inventaire-1111.json (lecture du catalogue ; classement AUTOMATIQUE, pas une preuve par banc).
// Usage : node src/__tests__/m2-s-realtime/_inventaire.mjs <sortie.json> [préfixes de migrations à sauter, séparés par des virgules]
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
const OHNE = (process.argv[3] || "").split(",").filter(Boolean);   // migrations à ne pas jouer (ex. les miennes)
async function open() { const db = new PGlite({ extensions: { pgcrypto } }); await db.exec(DECOR); for (const f of migrationsListe()) if (!OHNE.some((o) => f.startsWith(o))) await spielen(db, f); return db; }
import fs from "node:fs";
const db = await open();
const f = (await db.query(`
 select p.proname n, pg_get_function_identity_arguments(p.oid) a, p.prosecdef def, p.prorettype = 'trigger'::regtype trg,
        has_function_privilege('authenticated', p.oid, 'execute') ex, l.lanname lang, p.prosrc s
   from pg_proc p join pg_language l on l.oid = p.prolang
  where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' order by 1, 2`)).rows;
const ziel = (s, re) => [...new Set([...s.matchAll(re)].map((m) => m[1].toLowerCase()))].sort();
const aus = [];
for (const x of f) {
  const s = x.s.replace(/--[^\n]*/g, "");
  const ins = ziel(s, /insert\s+into\s+(?:public\.)?([a-z_0-9]+)/gi);
  const upd = ziel(s, /update\s+(?:only\s+)?(?:public\.)?([a-z_0-9]+)\s+(?:as\s+)?(?:[a-z_0-9]+\s+)?set\b/gi);
  const del = ziel(s, /delete\s+from\s+(?:public\.)?([a-z_0-9]+)/gi);
  if (!ins.length && !upd.length && !del.length) continue;
  const sperre = /for\s+update|for\s+no\s+key\s+update|advisory/i.test(s);
  const cas = /version\s*(=|is\s+(not\s+)?distinct\s+from)\s*\(?\s*(p_|v_|coalesce)/i.test(s) || /erwartet|p_gelesen|p_basis|p_stand/i.test(s);
  const oc = /on\s+conflict/i.test(s);
  const liest = /\bselect\b[\s\S]*\binto\b/i.test(s);
  // idempotence, lue : pas d'insert nu (insert sans on conflict), ou CAS
  const insNackt = ins.length > 0 && !oc;
  aus.push({ n: x.n, a: x.a, art: x.trg ? "trigger" : "rpc", definer: x.def, auth: x.ex, ins, upd, del, sperre, cas, oc, liest,
    idem: cas || !insNackt ? "oui (lecture)" : "à prouver", schutz: !liest ? "n/a" : sperre || cas ? "oui" : "non" });
}
fs.writeFileSync(process.argv[2], JSON.stringify(aus, null, 1));
const rpc = aus.filter((x) => x.art === "rpc"), tr = aus.filter((x) => x.art === "trigger");
const c = (l, p) => l.filter(p).length;
console.log("fonctions public:", f.length, "écrivent:", aus.length, "rpc:", rpc.length, "fct trigger:", tr.length);
console.log("rpc ouvertes à authenticated:", c(rpc, (x) => x.auth), "dont à prouver idem:", c(rpc, (x) => x.auth && x.idem !== "oui (lecture)"), "dont lit-puis-écrit sans verrou ni CAS:", c(rpc, (x) => x.auth && x.schutz === "non"));
console.log("rpc fermées:", c(rpc, (x) => !x.auth));
console.log("A PROUVER (auth):", rpc.filter((x) => x.auth && x.idem !== "oui (lecture)").map((x) => x.n + "→" + x.ins.join("+")).join(" ; "));
console.log("SANS VERROU (auth):", rpc.filter((x) => x.auth && x.schutz === "non").map((x) => x.n).join(" ; "));
const t = (await db.query(`select c.relname t, count(*)::int n from pg_trigger g join pg_class c on c.oid = g.tgrelid where c.relnamespace = 'public'::regnamespace and not g.tgisinternal group by 1 order by 2 desc, 1`)).rows;
console.log("déclencheurs:", t.reduce((a, x) => a + x.n, 0), "sur", t.length, "tables");
fs.writeFileSync(process.argv[2].replace(".json", "-trg.json"), JSON.stringify(t));
process.exit(0);
