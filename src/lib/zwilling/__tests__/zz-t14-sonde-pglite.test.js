import fs from "node:fs"; import path from "node:path"; import process from "node:process";
import { it, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
const J = (x) => JSON.stringify(x);
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const PS = (a) => a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 }));
const LOG = "/tmp/claude-0/s/978880248723/scratchpad/t14/sonde.txt"; fs.writeFileSync(LOG, ""); console.log = (...a) => fs.appendFileSync(LOG, a.join(" ") + "\n");
let db; const q = async (sql, p) => (await db.query(sql, p)).rows;
beforeAll(async () => {
  const t = Date.now(); db = await weltAufbauen(); console.log("welt ms", Date.now() - t);
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [J({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an", "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" })]);
  for (const a of PROD) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, J(PS(a))]);
}, 600000);
afterAll(async () => { await db?.close?.(); });
it("sonde", async () => {
  console.log("echt", J((await q("select public.netz_echt_anwenden() r"))[0].r).slice(0, 80));
  await q(`update public.app_config set value = value || '{"netz:echt_alles_1202":"an"}' where key='read_from'`);
  console.log("alles", J((await q("select public.netz_echt_alles_anwenden() r"))[0].r).slice(0, 80));
  console.log("klassen", J(await q("select art, kategorie, count(*)::int n from public.netz_schutz_klassen group by 1,2 order by 1,2")));
  const les = async () => (await q(`select a.id, coalesce(public.netz_motor_schutz(a.id, null, null),'-') ab, string_agg((s->>'nr') || ':' || coalesce(public.netz_motor_schutz(a.id, (s->>'nr')::int, null),'-') || '/' || (public.netz_motor_stufe('weitergeben', a.id, (s->>'nr')::int, null, false)->>'stufe'), ' ' order by (s->>'nr')::int) st
     from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.archiviert_am is null group by a.id, a.schritte order by a.id`));
  const aus = await les();
  await q(`update public.app_config set value = value || '{"netz:paie_schritt_1204":"an"}' where key='read_from'`);
  const an = await les();
  for (let i = 0; i < aus.length; i++) if (aus[i].st !== an[i].st || aus[i].ab !== an[i].ab) console.log(aus[i].id, "| AUS", aus[i].ab, aus[i].st, "| AN ", an[i].ab, an[i].st);
  console.log("paie AUS Abläufe", aus.filter((x) => x.ab === "paie").map((x) => x.id).join(","));
  console.log("ident", aus.filter((x, i) => x.st === an[i].st).length, "von", aus.length);
}, 600000);
