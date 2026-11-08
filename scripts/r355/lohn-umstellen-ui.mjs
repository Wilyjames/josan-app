// ============================================================
//  R355 · 28.10.2026 — UI-BANK : lohn stellt Baustelle ↔ Büro um, ÜBER DEN
//  BILDSCHIRM (Koordinator-1 #25 6481659420 ; RETEST R1 : lohn hat keine
//  Ansicht `stamm`, die Umstellung und die Feldsperre waren für lohn nicht
//  erreichbar). Nur Klicks — kein Aufruf über die Türen der App ; der Server
//  wird in PGlite nachgelesen. LOKAL : vite + PGlite-Double
//  (scripts/r354/_harness.mjs, alle Migrationen, echte RLS), Chromium.
//  DONNÉES INVENTÉES, kein Netz, kein Staging.
//
//    node scripts/r355/lohn-umstellen-ui.mjs   → Tabelle, Exit 1 bei Rot
// ============================================================
import { weltBauen, viteStarten, anmelden } from "../r354/_harness.mjs";
import { chromium } from "playwright";

const KONTEN = [{ id: "00000000-0000-4000-8000-000003550112", email: "lohn-ui@r355.test", role: "disposition", drole: "lohn", maId: null, name: "Lohn UI" }];
const BERT = { id: "ui-bert", name: "UI Bert Bau", tel: "1", eintritt: "2024-01-01", funktionen: ["300"] };
const WERTE = {
  "app:stammdaten": { mitarbeiter: [BERT], baustellen: [{ id: "bs1", name: "UI Baustelle" }] },
  "state:lohnsaetze": { loehne: {}, zuschlaege: { feiertage: [] } },
};
const BP = "[data-anker='lohn.buero-personal']", FORM = "[data-anker='lohn.buero-personal.form']";
const UM = "[data-anker='lohn.buero-personal.umstellen']", SPERRE = "[data-anker='lohn.buero-personal.umstellen.feldsperre']";

const tabelle = [];
const schritt = (nr, was, ok, beleg) => { tabelle.push({ nr, was, ok: !!ok, beleg: String(beleg || "").replace(/\s+/g, " ").slice(0, 400) }); console.log(`${ok ? "GRÜN" : "ROT "} · ${nr} · ${was} · ${String(beleg || "").replace(/\s+/g, " ").slice(0, 300)}`); };
const wahl = async (page, wurzel, wert) => {
  await page.locator(`${wurzel} .jw-knopf`).first().click({ timeout: 5000 });
  await page.locator(`[role=option][data-wert="${wert}"]`).first().click({ timeout: 5000 });
  await page.waitForTimeout(300);
};
const klick = (page, wurzel, text) => page.locator(`${wurzel} button`, { hasText: text }).first().click({ timeout: 5000 });
const zeilen = (page) => page.evaluate((bp) => [...document.querySelectorAll(`${bp} tbody tr[data-buero-key]`)].map((tr) => tr.dataset.bueroKey), BP);
const serverStand = async (db) => {
  const kv = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
  const v = kv ? (typeof kv.value === "string" ? JSON.parse(kv.value) : kv.value) : {};
  const m = ((v && v.mitarbeiter) || []).find((x) => x && x.id === BERT.id);
  const z = (await db.query("select weitere->>'einsatzbereich' as e from public.mitarbeiter where source_key = $1", [BERT.id])).rows[0];
  return { kv: m ? (m.einsatzbereich || "baustelle") : "—", zeile: z ? (z.e || "baustelle") : "—", tel: m && m.tel };
};

async function lauf() {
  const db = await weltBauen(KONTEN, WERTE, [`insert into public.app_config (key, value) values ('read_from', '{"verwaltung":"tables"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value;`]);
  await db.query("select public.sd_fiche_ablegen($1::jsonb, 'app')", [JSON.stringify(BERT)]);
  const vite = await viteStarten();
  const browser = await chromium.launch().catch(() => chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium" }));
  try {
    const { page, ruhig, fehler, ctx } = await anmelden(browser, db, vite.port, KONTEN[0], KONTEN, { width: 1280, height: 900 });
    await page.waitForSelector("[data-view]", { timeout: 120000 }); await ruhig();
    const keinStamm = !(await page.$("[data-view='stamm']"));
    await page.locator("[data-view='lohnauto']").first().click({ timeout: 30000 });
    await page.locator("button", { hasText: /^Büro$/ }).first().click({ timeout: 30000 });
    await page.waitForSelector(BP, { timeout: 30000 }); await page.waitForTimeout(1200); await ruhig();

    // ① Baustelle → Büro aus Lohn › Büro › Büro-Personal, mit dem Hinweis der Feldsperre
    let m0 = fehler.length; let beleg = "";
    try {
      await page.waitForSelector(UM, { timeout: 5000 });
      await wahl(page, `${UM} [data-anker='lohn.buero-personal.umstellen.wer']`, BERT.id);
      const sperre = await page.locator(SPERRE).first().innerText({ timeout: 3000 }).catch(() => "");
      await wahl(page, `${UM} [data-anker='ma.einsatzbereich']`, "buero");
      await klick(page, UM, "Umstellen");
      await page.waitForTimeout(2500); await ruhig();
      const s = await serverStand(db); const z = await zeilen(page);
      beleg = `Feldsperre: « ${sperre} » · KV ${s.kv} · Zeile ${s.zeile} · Liste ${z.join(",")} · HTTP-Fehler ${fehler.slice(m0).join(",") || "0"}`;
      schritt(1, "Baustelle → Büro über Lohn › Büro (Klickweg) + Feldsperre-Hinweis", keinStamm && /Verwaltung/.test(sperre) && s.kv === "buero" && s.zeile === "buero" && z.includes("fiche:" + BERT.id) && fehler.length === m0, beleg);
    } catch (e) { schritt(1, "Baustelle → Büro über Lohn › Büro (Klickweg) + Feldsperre-Hinweis", false, `nicht erreichbar: ${e.message.split("\n")[0]} ${beleg}`); }

    // ② Büro → Baustelle aus dem Formular « Bearbeiten » derselben Ansicht
    m0 = fehler.length; beleg = "";
    try {
      await page.locator(`${BP} tbody tr[data-buero-key="fiche:${BERT.id}"] button`, { hasText: "Bearbeiten" }).first().click({ timeout: 5000 });
      await page.waitForSelector(FORM, { timeout: 5000 });
      await wahl(page, `${FORM} [data-anker='ma.einsatzbereich']`, "baustelle");
      await klick(page, FORM, "Umstellen");
      await page.waitForTimeout(2500); await ruhig();
      const s = await serverStand(db); const z = await zeilen(page); const formOffen = !!(await page.$(FORM));
      beleg = `KV ${s.kv} · Zeile ${s.zeile} · Liste ${z.join(",") || "—"} · Formular ${formOffen ? "offen" : "zu"} · tel ${s.tel} · HTTP-Fehler ${fehler.slice(m0).join(",") || "0"}`;
      schritt(2, "Büro → Baustelle über Bearbeiten (Klickweg)", s.kv === "baustelle" && s.zeile === "baustelle" && !z.includes("fiche:" + BERT.id) && !formOffen && s.tel === "1" && fehler.length === m0, beleg);
    } catch (e) { schritt(2, "Büro → Baustelle über Bearbeiten (Klickweg)", false, `nicht erreichbar: ${e.message.split("\n")[0]} ${beleg}`); }

    // ③ Rechte unverändert : keine Ansicht `stamm`, die Baustellen-Fiche zeigt keine weiteren Felder
    const felder = await page.locator(`${UM} input`).count().catch(() => -1);
    schritt(3, "keine Ansicht `stamm` an lohn ; im Umstell-Feld keine Stammdaten-Eingaben", keinStamm && felder <= 1, `stamm ${keinStamm ? "nicht da" : "DA"} · Eingaben im Umstell-Feld ${felder}`);
    await ctx.close();
  } finally {
    await browser.close().catch(() => {}); vite.beenden(); await db.close().catch(() => {});
  }
  console.log("\n| Schritt | Was | Ergebnis | Beleg |\n|---|---|---|---|\n" + tabelle.map((t) => `| ${t.nr} | ${t.was} | ${t.ok ? "grün" : "**rot**"} | ${t.beleg.replace(/\|/g, "/")} |`).join("\n"));
  process.exit(tabelle.every((t) => t.ok) ? 0 : 1);
}
lauf().catch((e) => { console.error("ABBRUCH", e); process.exit(2); });
