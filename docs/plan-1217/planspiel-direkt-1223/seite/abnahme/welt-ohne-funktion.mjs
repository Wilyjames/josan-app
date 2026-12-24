// Für gleiche-zahlen-lage.mjs: WELT=abnahme/welt-ohne-funktion.mjs JOSAN_APP=<ordner der app>. Alles erfunden, nur in der Datenbank der Probe.
// monde inventé : la semaine commune + un chantier « Leerstadt Rbf » : des Schichten sans personne et sans fonction (vendredi, samedi, dimanche), et une annulée (jeudi)
import { pathToFileURL } from "node:url"; import path from "node:path";
const APP = path.resolve(process.env.JOSAN_APP || "."), aus = (d) => import(pathToFileURL(path.join(APP, d)).href), { MONTAG } = await aus("scripts/planspiel-abnahme-1222/woche.mjs"), { emptyBlock, packWeek, unpackWeek } = await aus("src/lib/woche.js");
export const weltOhneFn = (tage = [4, 5, 6], storno = 3) => async (db) => {
  await db.query("select set_config('request.jwt.claims', '', false)");
  for (const r of (await db.query("select key, value from public.app_state where key like 'plan:week:%'")).rows) {
    const w = unpackWeek(typeof r.value === "string" ? JSON.parse(r.value) : r.value), iso = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date(w.monday)); if (iso !== MONTAG) continue;
    const k = emptyBlock(); k.addr = "Erfundener Weg 9, Leerstadt";
    for (const d of [storno, ...tage]) { k.titles[d] = "Leerstadt Rbf"; Object.assign(k.days[d], { uhrzeit: "08:00-18:00", kunde: "Kunde Vier", anr: "A-9009", sid: `leer-${d}`, tp: "", ap: "", status: d === storno ? "Storniert" : "Beauftragt" }); }
    w.blocks.push(k); const roh = packWeek(w), tag = r.key.slice(10);
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [r.key, JSON.stringify(roh)]);
    const m = (await db.query("select id from public.profiles where drole = 'master' or role = 'master' limit 1")).rows[0];
    await db.query("delete from public.plan_wochen where tag = $1", [tag]).catch((e) => console.log("del", e.message));
    await db.query("select set_config('request.jwt.claims', $1, false), set_config('request.jwt.claim.sub', $2, false)", [JSON.stringify({ sub: m && m.id, role: "authenticated" }), m && m.id]); await db.exec("set role authenticated");
    const a = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(roh)])).rows[0].r;
    await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false), set_config('request.jwt.claim.sub', '', false)");
    return "welt-ohnefn " + tag + " Kasten " + (w.blocks.length - 1) + " " + JSON.stringify(a).slice(0, 200);
  }
  return "welt-ohnefn: Woche nicht gefunden";
};
export default weltOhneFn();
