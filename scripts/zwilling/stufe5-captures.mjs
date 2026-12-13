// Z1 · A5 (13.12.2026) — captures de Stufe 5 sur le banc local (scripts/zero-pr-1111/gf-l-lib.mjs : build de prod,
// monde PGlite, double PostgREST), clés de PRODUCTION (travail/Z1/prodkeys-an-1213.txt, origin/coord/bus-1111) + les clés
// zwilling:regler_1213 et zwilling:stufe5_1213. DONNÉES INVENTÉES.
// Usage : node scripts/zwilling/stufe5-captures.mjs [--erkunden]
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { banc, flag, warten } from "../zero-pr-1111/gf-l-lib.mjs";

const OUT = path.resolve("docs/z1-rapports/captures-a5-stufe5-1213");
fs.mkdirSync(OUT, { recursive: true });
const PROD = execSync("git show origin/coord/bus-1111:travail/Z1/prodkeys-an-1213.txt", { encoding: "utf8" }).split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
const VERBOTEN = ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "tagesbericht:aufbewahrung_loeschen", "netz:testmodus_1201", "netz:qe_saisie_1202",
  "planung:arbzg_streng", "planung:woche_archivieren", "plan:treffpunkt_nur_uk_kraft", "josan.arbzg_tor", "ui:responsive_gesamt", "gf:profil_v2", "auth:ma_sitzung_id",
  "zeit:zf_mineurs", "rechte:gesundheit_lesen_katalog_1122", "kvs:lohnsaetze"];
const KEYS = [...new Set([...PROD.filter((k) => !VERBOTEN.includes(k)), "zwilling:regler_1213", ...(flag("aus") ? [] : ["zwilling:stufe5_1213"])])];
const AUFGABE = "d7cfba763f";
const NACHWEIS = "32071d350b";

async function vorDemStart(db) {
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
    [JSON.stringify(Object.fromEntries(KEYS.map((k) => [k, "an"])))]);
  const chefin = (await db.query("select p.id from public.profiles p where p.drole = 'chefin' limit 1")).rows[0]?.id || null;
  for (const id of [AUFGABE, NACHWEIS]) {
    await db.query("insert into public.zwilling_autonomie_messung (katalog_id, ergebnis, am) select $1, 'ausgefuehrt', now() - interval '2 days' from generate_series(1, 32)", [id]);
    await db.query("insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_von) values ($1, 4, $2) on conflict (katalog_id) do update set stufe = 4", [id, chefin]);
  }
  if (flag("aus")) return;
  await db.query("update public.zwilling_autonomie set stufe = 5 where katalog_id = $1", [AUFGABE]);
  await db.query(`insert into public.zwilling_stufe5 (katalog_id, art, element, einheit, minimum, maximum, gesetzt_von, geprueft_am)
    values ($1, 'relance', 'aufgabe_eskalation', 'stunden', 12, 20, $2, now())`, [AUFGABE, chefin]);
  await db.query("insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit, herkunft) values ('relance', 'aufgabe_eskalation', 'firma', '', 14, 'stunden', 'abgeleitet')");
  await db.query(`insert into public.zwilling_stufe5_anpassung (katalog_id, art, element, einheit, vorher, nachher, grund, basis, am)
    values ($1, 'relance', 'aufgabe_eskalation', 'stunden', null, 14, 'Zwilling, Stufe 5: Median der letzten 4 Wochen 14 Stunden (7 Fälle)', '{"anzahl":7,"median":14,"vorschlag":14,"min":12,"max":20,"alt":24}'::jsonb, now() - interval '3 hours')`, [AUFGABE]);
  for (let i = 1; i <= 7; i++) {
    await db.query(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, offen, erste_am, letzte_am, geschlossen_am)
      values ($1, 'kompass', 'banc_s5', 'aufgabe_ueberfaellig', 'Banc', false, now() - interval '5 days', now() - interval '4 days', now() - interval '5 days' + make_interval(hours => $2))`, [`banc_s5:c:${i}`, 10 + i]);
  }
}

const B = await banc({ vorDemStart });
const bericht = [];
try {
  for (const [w, h] of [[390, 844], [1440, 1080], [2560, 1080]]) {
    const S = await B.sitzung("chefin", { viewport: { width: w, height: h }, mobil: w < 600 });
    const { page } = S;
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
    if (flag("erkunden")) {
      const views = await page.evaluate(() => [...document.querySelectorAll("[data-view]")].map((b) => b.getAttribute("data-view") + "=" + (b.textContent || "").trim().slice(0, 30)));
      console.log(JSON.stringify(views));
    }
    // le Regler, onglet Selbstständigkeit : par la carte « Regler öffnen » du Zwilling
    const wege = ["zwilling", "mein_zwilling", "tagesbericht", "cockpit"];
    let offen = false;
    for (const v of wege) {
      await S.oeffnen(v); await S.ruhe(15000);
      const b = page.getByRole("button", { name: /Regler öffnen/ }).first();
      if (await b.count()) { await b.click(); offen = true; break; }
    }
    if (!offen) { console.error("Regler introuvable à " + w); await S.ctx.close(); continue; }
    await S.ruhe(15000);
    await page.getByRole("tab", { name: "Selbstständigkeit" }).first().click().catch(async () => { await page.getByText("Selbstständigkeit", { exact: true }).first().click(); });
    await S.ruhe(15000); await warten(800);
    const legende = page.locator('[data-stufe="5"]').first();
    if (await legende.count()) { await legende.scrollIntoViewIfNeeded(); await warten(300); }
    await page.screenshot({ path: `${OUT}/stufe5-legende-${flag("aus") ? "aus" : "an"}-${w}.png` });
    const legendeText = (await legende.count()) ? (await legende.innerText()).replace(/\s+/g, " ") : "";
    const such = page.locator('input[placeholder^="Suchen: Eintrag"]').first();
    await such.fill("Aufgabe überfällig"); await warten(600);
    const ziel = page.locator(`[data-autonomie="${AUFGABE}"]`).first();
    if (await ziel.count()) await ziel.scrollIntoViewIfNeeded();
    await warten(400);
    const tag = flag("aus") ? "aus" : "an";
    await page.screenshot({ path: `${OUT}/stufe5-${tag}-${w}.png` });
    const m = await page.evaluate(() => {
      const d = document.documentElement;
      return { hscroll: d.scrollWidth > d.clientWidth + 1, selects: document.querySelectorAll("select").length, dates: document.querySelectorAll('input[type="date"]').length,
        bloecke: document.querySelectorAll("[data-stufe5]").length, marke: document.body.innerText.includes("Stufe 5 · passt eigene Schwellen an"),
        roh: /\b(undefined|NaN|TypeError|\[object)\b/.test(document.body.innerText) };
    });
    if (!flag("aus")) {
      await such.fill("Nachweis läuft"); await warten(600);
      const n = page.locator(`[data-autonomie="${NACHWEIS}"]`).first();
      if (await n.count()) await n.scrollIntoViewIfNeeded();
      await warten(300);
      await page.screenshot({ path: `${OUT}/stufe5-moeglich-${w}.png` });
    }
    bericht.push({ w, legende: legendeText, ...m, fehler: fehler.slice(0, 5) });
    await S.ctx.close();
  }
} finally { await B.zu(); }
fs.writeFileSync(`${OUT}/bericht-${flag("aus") ? "aus" : "an"}.json`, JSON.stringify({ keys: KEYS.length, bericht }, null, 1));
console.log(JSON.stringify({ keys: KEYS.length, bericht }, null, 1));
