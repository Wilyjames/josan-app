// C2-STUFE4 (23.12.2026) — le monde des bancs : tout le schéma (weltBauen, migrations appliquées sans être lues), une semaine
//  future inventée. STUFE4_ABBILD=<fichier> garde l'image de la base entre deux essais (jamais au dépôt). DONNÉES INVENTÉES.
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

export { KONTEN };
export const lies = (f) => fs.readFileSync(new URL(`../../../${f}`, import.meta.url), "utf8");
export async function welt() {
  const bild = process.env.STUFE4_ABBILD;
  if (bild && fs.existsSync(bild)) return new PGlite({ extensions: { pgcrypto }, loadDataDir: new Blob([fs.readFileSync(bild)]) });
  const { db } = await weltBauen({ log: () => {} });
  if (bild) fs.writeFileSync(bild, Buffer.from(await (await db.dumpDataDir("none")).arrayBuffer()));
  return db;
}
export const hilfen = (db) => {
  const q = async (s, p) => (await db.query(s, p)).rows;
  return {
    q,
    /** le serveur (cron) : aucune session, aucun compte */
    server: async () => { await db.exec("reset role; select set_config('request.jwt.claims', '', false)"); },
    als: async (drole) => { const k = KONTEN.find((x) => x.drole === drole);
      await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set role authenticated"); },
    schalter: (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]),
    kvSetzen: (k, w) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(w)]),
    kv: async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r[0] ? JSON.parse(r[0].value) : null; },
  };
};
