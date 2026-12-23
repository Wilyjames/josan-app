// SRV2-SCHNELL (23.12.2026) — le grand monde inventé, construit UNE fois puis rechargé en quelques secondes (PGlite, aucun réseau).
//   node scripts/srv2-schnell/monde.mjs --aus <fichier.tar> --cles <CLES-PROD-….tsv>
// Le monde : scripts/r33/boot-bank/welt.mjs (toutes les migrations, 25 semaines, 16 comptes) + scripts/c2-vitesse/gross.mjs,
// toutes les clés de read_from de la production, les portes de lecture (kvs:… = tables) avec leurs miroirs. DONNÉES INVENTÉES.
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { weltBauen, KONTEN } from "../r33/boot-bank/welt.mjs";
import { weltGross } from "../c2-vitesse/gross.mjs";

export async function mondeBauen({ aus, cles, log = console.error }) {
  const karte = {};
  for (const z of fs.readFileSync(cles, "utf8").split("\n")) { const [k, v] = z.split("\t"); if (k && v !== undefined && v !== "autre") karte[k.trim()] = v.trim(); }
  const dom = Object.keys(karte).filter((k) => /^kvs:[^:]+$/.test(k) && karte[k] === "tables").map((k) => k.slice(4));
  const { db } = await weltBauen({ ma: 120, lesetuer: dom, log });
  await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);
  log(`[clés] ${Object.keys(karte).length}`);
  log("[gross] " + JSON.stringify(await weltGross(db, 1)));
  // les lignes de kv_zeilen (la lecture par ligne est allumée partout en production) : rattrapage par les fonctions du dépôt
  let zeilen = 0, formen = 0; const fehler = [];
  for (const { domaene } of (await db.query("select domaene from public.kv_zeilen_domaenen order by domaene")).rows) {
    try {
      zeilen += Number((await db.query("select public.kv_zeilen_rueckfuellen($1, true) r", [domaene])).rows[0].r.neu);
      formen += Number((await db.query("select public.kv_zeilen_form_rueckfuellen($1) r", [domaene])).rows[0].r.form);
    } catch (e) { fehler.push(domaene + ": " + String(e.message).slice(0, 80)); }
  }
  log(`[kv_zeilen] ${zeilen} lignes, ${formen} formes` + (fehler.length ? " — " + fehler.slice(0, 5).join(" | ") : ""));
  // des semaines pleines : chaque bloc de la semaine modèle en huit exemplaires, par la vraie porte d'écriture
  const master = KONTEN.find((k) => k.drole === "master");
  let wochen = 0;
  for (const { key, value, tag } of (await db.query("select a.key, a.value, w.tag from public.app_state a join public.plan_wochen w on a.key = 'plan:week:' || w.tag where w.deleted_at is null")).rows) {
    const w = JSON.parse(value); w.blocks = Array.from({ length: 4 }, () => w.blocks).flat().map((b, i) => ({ ...b, t: (b.t || []).map((x) => (x ? `${x} ${i}` : x)) }));
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
    try { const r = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, (public.plan_wochen_lesen(array[$1]) -> $1 -> 'gelesen')::jsonb) r", [tag, JSON.stringify(w)])).rows[0].r; if (r?.ok) wochen++; else fehler.push(tag + JSON.stringify(r).slice(0, 200)); }
    catch (e) { fehler.push(tag + ": " + String(e.message).slice(0, 160)); }
  }
  log(`[plan] ${wochen} semaines pleines` + (fehler.length ? " — " + fehler.slice(-2).join(" | ") : ""));
  await db.exec("vacuum analyze");
  fs.writeFileSync(aus, Buffer.from(await (await db.dumpDataDir("none")).arrayBuffer()));
  await db.close();
}
export const mondeLaden = (datei) => PGlite.create({ loadDataDir: new Blob([fs.readFileSync(datei)]), extensions: { pgcrypto } });

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : process.argv[i + 1]; };
  await mondeBauen({ aus: arg("aus"), cles: arg("cles") });
  process.exit(0);
}
