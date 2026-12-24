import fs from 'node:fs'; import { createRequire } from 'node:module'; const S='/tmp/claude-0/s/431028195639/scratchpad', rq = createRequire(S + '/wt-echt/package.json');
const { PGlite } = await import(rq.resolve('@electric-sql/pglite')), { pgcrypto } = await import(rq.resolve('@electric-sql/pglite/contrib/pgcrypto'));
const db = new PGlite({ extensions: { pgcrypto }, loadDataDir: new Blob([fs.readFileSync(process.argv[2])]) }); await db.waitReady; const r = await db.query(process.argv[3]); console.log(JSON.stringify(r.rows)); await db.close();
