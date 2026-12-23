// SRV2-SCHNELL — l'ouverture de la Lage : les lectures d'aujourd'hui une par une, ou la lecture groupée (20261223632000), dans un vrai PostgreSQL 17.6.
//   PG_MODUL=<…> node scripts/srv2-schnell/oeffnung17.mjs --db neu2 [--leute 8,40] [--becken 10] [--sekunden 20] [--weg 60] [--wie dauernd,morgens] [--fenster 10]
// « weg » : le temps d'aller-retour d'une demande (ms), ajouté à chacune. Bassin de connexions comme l'API. Chaque réponse est comparée au caractère.
import { KONTEN } from "../r33/boot-bank/welt.mjs";
const pg = (await import(process.env.PG_MODUL || "pg")).default;
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const S = (t) => t.split(" ").map((x) => "state:" + x);
/** Les lectures de l'ouverture que la lecture groupée remplace, par vague, relevées dans l'app montée (base inventée) ; dans une vague elles partent ensemble. */
export const WELLEN = [
  [{ f: "app_state", k: ["app:demoglobal", "plan:index"] }, { f: "plan_wochen" }],
  [{ f: "app_state", wochen: 1 }, { f: "plan_wochen_lesen", wochen: 1 }, { f: "app_state", k: ["app:ui", "app:stammdaten", ...S("lohnkonfig lohnkonditionen lohnsaetze")] },
    { f: "kv_tabellen_lesen", k: S("antraege hinweise wa msgs fuelwk qualis rechnreg ln ist verf psaq dispoprofiles dispomsgs") }],
  [{ f: "app_state", k: S("conf conf2 lohn finanzen lohnabschluss abschluss brett brettack anwesen showroom durchfuehrung zeitbefunde") }],
  [{ f: "app_state_eigen_viele_lesen", k: S("zeitbefunde") }, { f: "app_state", k: S("brett brettack anschlaege anschlag_lesungen") }, { f: "zwilling_ablauf_stufen_lesen" }, { f: "zwilling_schutz_regler_lesen" }, { f: "app_state", k: S("verwaltung") }],
  [{ f: "app_state", k: S("nichtkonformitaeten") }, { f: "zwilling_fristen_wirksam" }],
  [{ f: "kv_tabellen_lesen", k: S("sonstige_antraege warueck erinner dokumentregister dokumentregister_zeiger dossiers rechnungzuordnung koordination notifstatus dokumentationen personalakte") }],
  [{ f: "tagesbericht_vorrat_ruhe" }, { f: "netz_signal_regler_waechter_tage" }, { f: "audit_probe_lage" }, { f: "zwilling_katalog_stand" }, { f: "n3_traeger_ohne_recht" }, { f: "verbandbuch_lesen" }],
  [{ f: "app_state", k: S("unterkunft unterkunft_zuordnungen unterkunft_entscheidung_regeln unterkunft_vertraege unterkunft_regeln fahrgemeinschaft_vorschlaege projektierung_index kaskade_journal planungsfaelle distanzmatrix fahrgemeinschaften woerterbuch lehren projekte ln_postfach nachtraege smart-bilanz lohnexporte dateien_archiv notifv2 baustellenfotos lohneinstellungen ketten") }],
  [{ f: "app_state_eigen_viele_lesen", k: S("notation lnklaerung chatindex material fuhrpark fuelreq") }],
];
const von = new Date(Date.now() - 240 * 864e5).toISOString().slice(0, 10), bis = new Date(Date.now() + 420 * 864e5).toISOString().slice(0, 10);
const GRUPPE = [...WELLEN.flat().filter((r) => !r.wochen), { f: "wochen", von, bis }];
const LEISE = "select coalesce(json_agg(t), '[]'::json)::text v from ";
const einzelnSql = (r, tags) => {
  const k = r.wochen ? (r.f === "app_state" ? tags.map((t) => "plan:week:" + t) : tags) : r.k;
  if (r.f === "app_state") return [LEISE + "(select key, value, version, updated_at from public.app_state where key = any ($1)) t", [k]];
  if (r.f === "kv_tabellen_lesen") return [LEISE + "public.kv_tabellen_lesen($1) t", [k]];
  if (r.f === "plan_wochen") return [LEISE + "(select tag, monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday) t", []];
  return [`select to_json(public.${r.f}(${k ? "$1" : ""}))::text v`, k ? [k] : []];
};
const quant = (t, p) => (t.length ? t.sort((a, b) => a - b)[Math.min(t.length - 1, Math.floor(t.length * p))] : NaN);
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const buero = KONTEN.filter((x) => x.drole !== "mitarbeiter");
for (const db of arg("db", "neu2").split(",")) {
  const pool = new pg.Pool({ host: "127.0.0.1", port: Number(process.env.PGPORT || 5499), user: "postgres", database: db, max: Number(arg("becken", 10)) });
  const WEG = Number(arg("weg", 60));
  async function ruf(sub, [sql, p], mass) {
    const a = performance.now(); const c = await pool.connect();
    try { await c.query("begin"); await c.query("select set_config('role','authenticated',true), set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub, role: "authenticated" })]);
      const r = await c.query(sql, p); await c.query("commit"); if (mass) mass.push(performance.now() - a); return r.rows[0].v;
    } catch (e) { await c.query("rollback"); if (mass) mass.push(performance.now() - a); return { code: e.code, message: e.message }; } finally { c.release(); }
  }
  // 1. gleich, Zeichen für Zeichen, für jedes Profil
  let geprueft = 0, anders = 0, absagen = 0;
  // une seule transaction par profil : l'heure de lecture que certaines réponses portent (now()) est alors la même des deux côtés
  for (const k of buero) {
    const c = await pool.connect(); await c.query("begin");
    await c.query("select set_config('role','authenticated',true), set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]);
    const lies = async ([sql, p]) => { await c.query("savepoint s"); try { return (await c.query(sql, p)).rows[0].v; } catch (e) { await c.query("rollback to s"); return { code: e.code, message: e.message }; } };
    const g = JSON.parse(await lies(["select public.oeffnung_buendel_lesen($1)::text v", [JSON.stringify(GRUPPE)]])), w = g.at(-1).d;
    for (const r of WELLEN.flat()) {
      const einzeln = await lies(einzelnSql(r, w.tags)), teil = r.wochen ? { ok: true, d: r.f === "app_state" ? w.kv : w.plan } : g[GRUPPE.indexOf(r)]; geprueft++;
      if (typeof einzeln !== "string") { absagen++; if (teil.ok || teil.code !== einzeln.code || teil.message !== einzeln.message) { anders++; console.log("ANDERS", k.drole, r.f, einzeln.code, JSON.stringify(teil).slice(0, 120)); } }
      else { const ord = (d) => JSON.stringify(r.f === "plan_wochen_lesen" ? Object.entries(d).sort(([x], [y]) => (x < y ? -1 : 1)) : d);   // l'ordre des semaines n'est pas fixé par la fonction d'aujourd'hui : il change d'un appel à l'autre
        const a = teil.ok && ord(teil.d), b = ord(JSON.parse(einzeln)); if (!teil.ok || a !== b) { anders++; let n = 0; while (a && a[n] === b[n]) n++; console.log("ANDERS", k.drole, r.f, n, String(a).slice(n - 40, n + 60), "|", b.slice(n - 40, n + 60)); } }
    }
    await c.query("rollback"); c.release();
  }
  console.log(`== ${db} · ${buero.length} Profile · ${geprueft} Antworten verglichen, ${anders} anders (${absagen} Absagen, gleich)`);
  // 2. unter Last. « dauernd » : chacun rouvre sans cesse. « morgens » : chacun ouvre UNE fois, tous dans la même minute (--fenster s), pendant qu'une petite lecture étrangère part toutes les 50 ms.
  const oeffnen = async (art, sub, mass, z) => {
    if (art === "gruppe") { await warte(WEG); z.n++; await ruf(sub, ["select public.oeffnung_buendel_lesen($1)::text v", [JSON.stringify(GRUPPE)]], mass); return; }
    let tags = []; for (const [n, welle] of WELLEN.entries()) { const x = await Promise.all(welle.map(async (r) => { await warte(WEG); z.n++; return ruf(sub, einzelnSql(r, tags), mass); })); if (n === 0) tags = JSON.parse(x[1]).map((y) => y.tag); }
  };
  const zeile = (wie, leute, art, ganz, mass, z, fremd) => console.log(`${wie} ${String(leute).padStart(3)} personnes · ${art.padEnd(7)} ${String(ganz.length).padStart(4)} ouvertures, ${(z.n / ganz.length).toFixed(0)} demandes · ouverture : moitié ${quant(ganz, 0.5).toFixed(0)} ms, 95 % ${quant(ganz, 0.95).toFixed(0)}, pire ${quant(ganz, 1).toFixed(0)} · une demande : 95 % ${quant(mass, 0.95).toFixed(0)}, pire ${quant(mass, 1).toFixed(0)}${fremd ? ` · lecture étrangère : moitié ${quant(fremd, 0.5).toFixed(0)}, 95 % ${quant(fremd, 0.95).toFixed(0)}, pire ${quant(fremd, 1).toFixed(0)}` : ""}`);
  const wie = arg("wie", "dauernd,morgens").split(","), arten = ["einzeln", "gruppe"], LEUTE = arg("leute", "8,40").split(",").map(Number);
  if (wie.includes("dauernd")) for (const leute of LEUTE) for (const art of arten) {
    const mass = [], ganz = [], z = { n: 0 }, ende = performance.now() + Number(arg("sekunden", 20)) * 1000;
    await Promise.all(Array.from({ length: leute }, async (_, i) => { await warte(Math.random() * 1000); while (performance.now() < ende) { const a = performance.now(); await oeffnen(art, buero[i % buero.length].id, mass, z); ganz.push(performance.now() - a); } }));
    zeile("dauernd", leute, art, ganz, mass, z);
  }
  if (wie.includes("morgens")) for (const leute of LEUTE) for (const art of arten) {
    const mass = [], ganz = [], fremd = [], z = { n: 0 }, F = Number(arg("fenster", 10)) * 1000; let laeuft = true;
    const neben = (async () => { const l = []; while (laeuft) { l.push(ruf(buero[l.length % buero.length].id, einzelnSql({ f: "app_state", k: ["app:ui"] }), fremd)); await warte(50); } await Promise.all(l); })();
    await Promise.all(Array.from({ length: leute }, async (_, i) => { await warte((F * i) / leute); const a = performance.now(); await oeffnen(art, buero[i % buero.length].id, mass, z); ganz.push(performance.now() - a); }));
    laeuft = false; await neben; zeile("morgens", leute, art, ganz, mass, z, fremd);
  }
  await pool.end();
}
process.exit(0);
