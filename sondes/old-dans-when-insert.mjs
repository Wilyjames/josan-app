import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
await db.exec("create table t(key text primary key); create function f() returns trigger language plpgsql as $$begin return new; end$$;");
try { await db.exec("create trigger x before insert or update on t for each row when (new.key = 'a' or old.key = 'a') execute function f()"); console.log("ACCEPTÉ"); } catch (e) { console.log("REFUS:", e.message); }
