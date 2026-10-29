// ============================================================
//  R355 · 29.10.2026 — K3-FIX-BUERO : DER STUNDENLOHN NACH DEM NEULADEN
//  (Staging 96462dfc0, R1 #19 / R7 #19 ; Koordinator #20 6485435671,
//  6485526109, 6485533599). LOKAL : vite + PGlite-Double (scripts/r354/
//  _harness.mjs, alle Migrationen, echte RLS), Chromium. DONNÉES INVENTÉES.
//
//  Der Lohnmonat 2026-10 ist geschlossen. Je Rolle (lohn, master) :
//   ① Anlegen über das Formular, Stundenlohn 20 €/h, Soll Tag 8 → das
//     Formular schließt, der Toast nennt « gilt ab 01.11.2026 » ;
//   ② Neuladen → die Fiche ist da (Befund a) ;
//   ③ Bearbeiten öffnen → das Feld zeigt 20 und « gilt ab 01.11.2026 »
//     (Befund b) ;
//   ④ erneut speichern ohne Änderung → keine zweite Grundlohn-Version.
//
//    node scripts/r355/buero-satz-neuladen.mjs   → Exit 1 bei Rot
// ============================================================
import { weltBauen, viteStarten, anmelden } from "../r354/_harness.mjs";
import { chromium } from "playwright";

const KONTEN = [
  { id: "00000000-0000-4000-8000-000003550202", email: "lohn@r355s.test", role: "disposition", drole: "lohn", maId: null, name: "Lohn Bank" },
  { id: "00000000-0000-4000-8000-000003550203", email: "master@r355s.test", role: "disposition", drole: "master", maId: null, name: "Master Bank" },
];
const WERTE = {
  "app:stammdaten": { mitarbeiter: [{ id: "s-bert", name: "S Bert Bau", tel: "1", eintritt: "2024-01-01", funktionen: ["300"] }], baustellen: [{ id: "bs1", name: "S Baustelle" }] },
  "state:lohnsaetze": { loehne: {}, zuschlaege: { feiertage: [], nacht: 25, sonntag: 50, feiertag: 100 } },
  "state:monatsabschluss": { "2026-10": { monat: "2026-10", status: "geschlossen", geschlossen_am: "2026-10-28T08:00:00.000Z", akteur: "Lohn" } },
};
const AB = "01.11.2026";
const BP = "[data-anker='lohn.buero-personal']", FORM = "[data-anker='lohn.buero-personal.form']";

const tabelle = [];
const schritt = (nr, was, ok, beleg) => { tabelle.push({ nr, was, ok: !!ok }); console.log(`${ok ? "GRÜN" : "ROT "} · ${nr} · ${was} · ${String(beleg || "").replace(/\s+/g, " ").slice(0, 400)}`); };

async function geh(page, view) {
  return page.waitForFunction((v) => { const b = document.querySelector(`[data-view="${v}"]`); if (b) { b.click(); return true; } return false; }, view, { timeout: 30000 }).then(() => true).catch(() => false);
}
async function knopf(page, text, wurzel = "body") {
  return page.evaluate(({ t, w }) => { const r = document.querySelector(w) || document.body;
    const b = [...r.querySelectorAll("button")].find((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü+]+/, "").trim() === t && !x.disabled);
    if (b) { b.click(); return true; } return false; }, { t: text, w: wurzel });
}
const feld = (page, label) => page.locator(`${FORM} label`, { hasText: label }).locator("input").first();
async function modusWaehlen(page, w) {
  const l = page.locator(`${FORM} label`, { hasText: "Modus" }).first();
  await l.locator(".jw-knopf").click();
  await page.locator(`[role=option][data-wert="${w}"]`).first().click();
  await page.waitForTimeout(300);
}
const meldungen = (page) => page.evaluate((f) => ({
  alert: [...document.querySelectorAll(`${f} [role=alert]`)].map((e) => e.innerText.trim()).filter(Boolean),
  toasts: [...document.querySelectorAll("[data-testid=toast]")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()),
  formOffen: !!document.querySelector(f) }), FORM);
async function bueroOeffnen(page) {
  if (!(await geh(page, "lohnauto"))) throw new Error("Menüeintrag Lohn fehlt");
  await page.waitForFunction(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Büro"); if (b) b.click(); return !!b; }, null, { timeout: 30000 });
  await page.waitForSelector(BP, { timeout: 30000 }).catch(async (e) => { console.log("SEITE:", (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, " ").slice(500, 1500)); throw e; });
  await page.waitForTimeout(1200);
}
async function sammeln(page, ms) {   // Toasts verschwinden : während der Wartezeit einsammeln
  const alle = new Set();
  for (let t = 0; t < ms; t += 200) { for (const x of (await meldungen(page)).toasts) alle.add(x); await page.waitForTimeout(200); }
  return [...alle];
}
const zeilen = (page) => page.evaluate((bp) => [...document.querySelectorAll(`${bp} tbody tr[data-buero-key]`)].map((tr) => ({
  key: tr.dataset.bueroKey, name: ((tr.querySelector("td b") || {}).innerText || "").trim() })), BP);
const bearbeiten = (page, key) => page.evaluate(({ bp, k }) => { const tr = document.querySelector(`${bp} tbody tr[data-buero-key="${CSS.escape(k)}"]`); const b = tr && [...tr.querySelectorAll("button")].find((x) => x.innerText.trim() === "Bearbeiten"); if (b) b.click(); return !!b; }, { bp: BP, k: key });
const grundloehne = async (db, name) => {
  const sd = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
  const k = (await db.query("select value from public.app_state where key = 'state:lohnkonditionen'")).rows[0];
  const p = (v) => (v ? (typeof v.value === "string" ? JSON.parse(v.value) : v.value) : null);
  const f = ((p(sd) || {}).mitarbeiter || []).find((m) => m && m.name === name) || null;
  return { f, gl: f ? (p(k) || []).filter((x) => x && x.art === "grundlohn" && x.mitarbeiterId === f.id && !x.zurueckgenommen) : [] };
};

async function rolle(browser, db, port, konto, nr) {
  const name = `S ${konto.drole} Office`;
  const s = await anmelden(browser, db, port, konto, KONTEN, { width: 1280, height: 900 });
  const { page, ruhig } = s;
  page.on("pageerror", (e) => console.log("PAGEERROR", String(e && e.message).slice(0, 300)));
  page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE", m.text().slice(0, 300)); });
  try {
    await page.waitForSelector("[data-view]", { timeout: 120000 }); await ruhig();
    await bueroOeffnen(page);
    await knopf(page, "+ Büro-Mitarbeiter", BP);
    await page.waitForSelector(FORM, { timeout: 10000 });
    await feld(page, /^Name/).fill(name);
    await feld(page, /^Eintritt/).fill("2026-10-01");
    await modusWaehlen(page, "stunden");
    await feld(page, "Stundenlohn (€/h)").fill("20");
    await feld(page, "Soll Tag (h)").fill("8");
    const t0 = Date.now(); await knopf(page, "Anlegen", FORM);
    const knopfText = await page.evaluate((f) => [...document.querySelectorAll(`${f} button`)].map((b) => b.innerText.trim()).find((t) => /Speichert/.test(t)) || "", FORM);
    const zuNach = await page.waitForFunction((f) => !document.querySelector(f), FORM, { timeout: 6000, polling: 100 }).then(() => Date.now() - t0, () => null);   // K3-FIX-BUERO (d) : Ziel ≤ 6 s
    const toasts = await sammeln(page, 3000); await ruhig();
    const me = { ...(await meldungen(page)), toasts };
    schritt(`${nr}①`, `${konto.drole} : Anlegen mit Stundenlohn → Formular zu in ≤ 6 s, Toast nennt « gilt ab ${AB} »`, zuNach != null && !me.formOffen && !me.alert.length && me.toasts.some((t) => /angelegt/.test(t) && t.includes(AB)),
      `zu nach ${zuNach == null ? "> 6000" : zuNach} ms (Knopf « ${knopfText || "—"} ») · Form ${me.formOffen ? "OFFEN" : "zu"} · Toast ${me.toasts.join(" / ") || "—"} · alert ${me.alert.join(" / ") || "—"}`);

    await page.reload(); await page.waitForSelector("[data-view]", { timeout: 120000 }); await ruhig();
    await bueroOeffnen(page); await ruhig();
    const z = (await zeilen(page)).filter((x) => x.name === name);
    const srv = await grundloehne(db, name);
    schritt(`${nr}②`, `${konto.drole} : nach dem Neuladen ist die Fiche da (Server und Liste), Grundlohn 20 € ab 2026-11-01`, z.length === 1 && srv.f && srv.gl.length === 1 && srv.gl[0].wert === 20 && srv.gl[0].gueltigAb === "2026-11-01",
      `Zeilen ${z.length} · Fiche ${srv.f ? srv.f.id : "—"} · Grundlohn ${srv.gl.map((x) => `${x.wert}€ ab ${x.gueltigAb}`).join(",") || "—"}`);

    let wert = "", hinweis = "";
    if (z.length && await bearbeiten(page, z[0].key)) {
      await page.waitForSelector(FORM, { timeout: 10000 });
      wert = await feld(page, "Stundenlohn (€/h)").inputValue();
      hinweis = await page.evaluate((f) => ((document.querySelector(`${f} [data-anker='lohn.buero-personal.satz-ab']`) || {}).innerText || "").trim(), FORM);
    }
    schritt(`${nr}③`, `${konto.drole} : Bearbeiten nach dem Neuladen → Feld 20, Hinweis « gilt ab ${AB} »`, wert === "20" && hinweis.includes(AB), `Feld « ${wert} » · Hinweis « ${hinweis || "—"} »`);

    if (wert) { await knopf(page, "Speichern", FORM); await page.waitForTimeout(2500); await ruhig(); }
    const srv2 = await grundloehne(db, name);
    const me2 = await meldungen(page);
    schritt(`${nr}④`, `${konto.drole} : erneut speichern → keine zweite Grundlohn-Version`, !!wert && !me2.formOffen && srv2.gl.length === 1, `Versionen ${srv2.gl.length} · Form ${me2.formOffen ? "OFFEN" : "zu"}`);
  } finally { await s.ctx.close(); }
}

async function lauf() {
  const db = await weltBauen(KONTEN, WERTE, [`insert into public.app_config (key, value) values ('read_from', '{"verwaltung":"tables"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value;`]);
  const vite = await viteStarten();
  const browser = await chromium.launch().catch(() => chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }));
  try {
    await rolle(browser, db, vite.port, KONTEN[0], "L");
    await rolle(browser, db, vite.port, KONTEN[1], "M");
  } finally {
    await browser.close().catch(() => {}); vite.beenden(); await db.close().catch(() => {});
  }
  console.log(`\n${tabelle.filter((t) => t.ok).length}/${tabelle.length} grün`);
  process.exit(tabelle.every((t) => t.ok) ? 0 : 1);
}
lauf().catch((e) => { console.error("ABBRUCH", e); process.exit(2); });
