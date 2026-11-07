import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { it } from "vitest";
import { baseAufbauen } from "../w4/_ma-schreiben.js";
const L = (...a) => fs.appendFileSync(process.env.OUT, a.join(" ") + "\n");
const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", f), "utf8");
it("sonde", async () => {
  const db = await baseAufbauen({ ohne: ["20261107100300_kv_paritaet_lesen_lese_quellen.sql"] });
  const r = (await db.query(`select d.domaene, s.paritaet, l.zeilen, l.spiegel, l.tabelle, l.spec, l.schluessel, l.praefix, p.prosrc
      from (select domaene from kv_spiegel_quellen union select domaene from kv_lese_quellen) d
      left join kv_spiegel_quellen s using (domaene) left join kv_lese_quellen l using (domaene)
      left join pg_proc p on p.proname = s.paritaet and p.pronamespace = 'public'::regnamespace order by 1`)).rows;
  L("total union (tous zeilen)", r.length, "spiegel", r.filter(x => x.paritaet).length, "kv4", r.filter(x => x.zeilen === "kv4").length,
    "eigen", r.filter(x => x.zeilen === "eigen").length, "kv4 sans spiegel", r.filter(x => x.zeilen === "kv4" && !x.paritaet).map(x => x.domaene).join(","));
  L("eigen hors spiegel (non rendus v1 ni v2):", r.filter(x => x.zeilen === "eigen" && !x.paritaet).map(x => x.domaene).join(","));
  L("kv4 avec spiegel :", r.filter(x => x.zeilen === "kv4" && x.paritaet).length);
  for (const x of r.filter(x => x.zeilen === "kv4" && x.paritaet)) {
    const src = x.prosrc || "";
    const kv4 = /kv4_paritaet\s*\(/.test(src);
    const args = [x.spiegel, x.tabelle, x.schluessel, x.praefix].filter(Boolean).every(a => src.includes(a));
    if (!kv4 || !args) L("CHANGE DE SOURCE", x.domaene, x.paritaet, "kv4_paritaet dans registre:", kv4, "mêmes args:", args, "| lese:", x.spiegel, x.tabelle, x.schluessel, x.praefix);
  }
  const v1 = (await db.query("select kv_paritaet_lesen() j")).rows[0].j;
  await db.exec(lies("20261107100300_kv_paritaet_lesen_lese_quellen.sql"));
  const v2 = (await db.query("select kv_paritaet_lesen() j")).rows[0].j;
  L("domaines v1", Object.keys(v1).length, "v2", Object.keys(v2).length, "perdus", Object.keys(v1).filter(k => !(k in v2)).join(","), "nouveaux", Object.keys(v2).filter(k => !(k in v1)).join(","));
  for (const k of Object.keys(v2)) if (JSON.stringify(v1[k]) !== JSON.stringify(v2[k])) L("ÉCART", k, JSON.stringify(v1[k]), "→", JSON.stringify(v2[k]));
  // grants
  const g = (await db.query(`select array_agg(grantee::regrole::text order by 1) from (select (aclexplode(proacl)).grantee from pg_proc where proname='kv_paritaet_lesen') a`)).rows[0];
  L("acl", JSON.stringify(g));
  await db.close();
}, 600000);
it("sonde f28 : écarts v1→v2 et collision de nom", async () => {
  const db = await baseAufbauen({ ohne: ["20261107100300_kv_paritaet_lesen_lese_quellen.sql"] });
  const coll = (await db.query("select count(*)::int n from kv_spiegel_quellen where domaene like '%\\_spiegel'")).rows[0].n;
  L("F28 domaines *_spiegel déjà au registre:", coll);
  await db.query(`insert into public.app_state (key, value) values ('state:conf2', '{"KW45_x": {"ts":1,"schichten":{"a":{"st":"ok"}}}}') on conflict (key) do update set value = excluded.value`);
  const v1 = (await db.query("select kv_paritaet_lesen() j")).rows[0].j;
  await db.exec(lies("20261107100300_kv_paritaet_lesen_lese_quellen.sql"));
  const v2 = (await db.query("select kv_paritaet_lesen() j")).rows[0].j;
  L("F28 v1", Object.keys(v1).length, "v2", Object.keys(v2).length, "perdus", Object.keys(v1).filter(k => !(k in v2)).join(","), "nouveaux", Object.keys(v2).filter(k => !(k in v1)).join(","));
  for (const k of Object.keys(v2)) if (JSON.stringify(v1[k]) !== JSON.stringify(v2[k])) L("F28 ÉCART", k, JSON.stringify(v1[k]), "→", JSON.stringify(v2[k]));
  L("F28 _spiegel = v1.bestaetigungen :", JSON.stringify(v2.bestaetigungen_spiegel) === JSON.stringify(v1.bestaetigungen));
  await db.close();
}, 600000);
