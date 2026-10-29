#!/usr/bin/env node
// ============================================================
// RETEST-355 R5 · Papierkorb Wochenplan (EXT-21 @ 442ab75ee) — nur Testwoche « RETEST 3.5.5 ».
// START: automatisch, sobald auf PR #19 « STAGING FREI 3.5.5 <SHA> » des Deploy-Agenten steht (Koordinator #20 6481354211) ; Build-SHA vorher gegen <SHA> prüfen.
// Punkte (nur gezielt):
//  ① Löschen per App-Geste (« 🗑 Zeile » wochenplan.zeile-loeschen / kasten.zeile-loeschen, « × » wm-del) → neue Zeile data-testid=papierkorb-zeile
//  ② Wiederherstellen (papierkorb-wiederherstellen) → Wochenplan-Zeilen (Text) gleich wie vor dem Löschen (bytegleich = Zeilentext je [data-kasten])
//  ③ genau 1 Verlauf-Zeile « wiederhergestellt von … » je Wiederherstellung (Menü verlauf, Zählung vor/nach)
//  ④ Rolle ohne plan.write → 42501 (RPC plan_woche_schreiben mit leeren Argumenten ; die Berechtigungsprüfung steht VOR jeder Wirkung, nichts wird geschrieben)
// « 🗑 Baustelle » und Dashboards-Reset werden NICHT angefasst. Schreiber/Wiederherstellen/Verlauf: Rolle master (hat plan, dokumente, verlauf). Passwort nur aus process.env.
// Trockenlauf: RETEST354_ZIEL=lokal node scripts/retest355/dispo/r5.mjs
// ============================================================
import path from "node:path";
import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url));
process.env.RETEST354_BELEG ||= path.resolve(HIER, "../../../docs/AUTOPILOT/RETEST355/r5", (process.env.RETEST354_ZIEL || "staging").toLowerCase() === "lokal" ? "lokal" : "staging");
const { sitzung, ende, punkt, pruefe, melde, ampel, finde, klick, gehErsten, dialogText, toasts, beleg, ERGEBNIS, ZIEL, MARKE355, istHaupt } = await import("../master/tuer355.mjs");

const SCHREIBER = "master", LESER = process.env.RETEST355_LESER || "lohn";   // LESER : Rolle mit Wochenplan nur Lesen
const P = "Papierkorb Wochenplan (EXT-21)";
const nm = (punkt, pruefung, grund, rolle = SCHREIBER) => melde("NICHT MÖGLICH", punkt, pruefung, rolle, grund);
const zeilenText = (page) => page.evaluate(() => [...document.querySelectorAll("[data-kasten]")].map((e) => `${e.dataset.kasten}/${e.dataset.zeile ?? ""}:${(e.innerText || "").replace(/\s+/g, " ").trim()}`));
const korbIds = async (page) => { await page.waitForSelector("[data-testid=papierkorb]", { timeout: 15000 }).catch(() => {});
  return page.evaluate((m) => [...document.querySelectorAll("[data-testid=papierkorb-zeile]")].filter((tr) => (tr.innerText || "").includes(m)).map((tr) => ({ id: tr.dataset.id, domaene: ((tr.querySelector("[data-testid=papierkorb-domaene]") || {}).innerText || "").split("\n")[0] })), MARKE355); };
const verlaufZahl = async (page) => { if (!(await gehErsten(page, ["verlauf"]))) return null; await page.waitForTimeout(2500);
  return page.evaluate(() => ((document.querySelector("main.main") || document.body).innerText.match(/wiederhergestellt von/g) || []).length); };

const kwText = (page) => page.evaluate(() => (([...document.querySelectorAll("main.main button")].map((b) => (b.innerText || "").trim()).find((t) => /^KW \d+/.test(t))) || "").replace(/\s+/g, " "));
/** Wochenplan öffnen und per ‹ › auf KW 45 (Testwoche) stellen ; false, wenn es nicht gelingt. */
const planKW45 = async (page) => { if (!(await gehErsten(page, ["plan", "wochenplan"]))) return false; await page.waitForTimeout(1800);
  for (let i = 0; i < 6 && !/^KW 45\b/.test(await kwText(page)); i++) { const n = parseInt((await kwText(page)).replace(/^KW (\d+).*/, "$1"), 10) || 45;
    await page.evaluate((r) => [...document.querySelectorAll("main.main button")].find((b) => (b.innerText || "").trim() === r)?.click(), n < 45 ? "›" : "‹"); await page.waitForTimeout(1800); }
  return /^KW 45\b/.test(await kwText(page)); };
const GESTEN = [
  { name: "🗑 Zeile (wochenplan)", row: "[data-anker='wochenplan.zeile']", btn: "[data-anker='wochenplan.zeile-loeschen']", wort: true },
  { name: "🗑 Zeile (Kasten)", row: "[data-kasten]", btn: "[data-anker='kasten.zeile-loeschen']", wort: true },
  { name: "×", row: "[data-anker='wochenplan.zeile']", btn: "button.wm-del" },
];

export async function lauf() {
  const s = await sitzung(SCHREIBER); const { page, netz } = s;
  try {
    await punkt(P, async () => {
      if (!(await planKW45(page))) return nm(P, "Woche KW 45 (Testwoche) offen", `Wochenwahl zeigt « ${await kwText(page)} » — nichts gelöscht`);
      const inZeile = (page, rowSel, btnSel, klickt) => page.evaluate(({ m, rowSel, btnSel, klickt }) => { const z = [...document.querySelectorAll(rowSel)].find((r) => (r.innerText || "").includes(m) && r.querySelector(btnSel)); if (!z) return false; if (klickt) z.querySelector(btnSel).click(); return true; }, { m: MARKE355, rowSel, btnSel, klickt });
      if (!(await page.evaluate((m) => [...document.querySelectorAll("[data-anker='wochenplan.zeile']")].some((z) => (z.innerText || "").includes(m)), MARKE355))) return nm(P, `Zeile mit Marke « ${MARKE355} » in KW 45`, "keine markierte Zeile in KW 45 (Testwoche/Baustelle noch nicht angelegt) — nichts gelöscht");
      for (const g of GESTEN) {
        const G = `${P} · Geste ${g.name}`;
        const da = await inZeile(page, g.row, g.btn, false);
        if (!da) { nm(G, "Löschknopf sichtbar", "nicht sichtbar in der Testwoche"); continue; }
        await gehErsten(page, ["dokumente"]); const vorKorb = await korbIds(page);
        const vorVerlauf = await verlaufZahl(page);
        await planKW45(page);
        const vorher = await zeilenText(page); const m = netz.marke();
        await inZeile(page, g.row, g.btn, true);
        await page.waitForTimeout(600);
        const txt = await dialogText(page);
        pruefe(/30 Tage im Papierkorb/.test(txt), G, "Dialog « 30 Tage im Papierkorb »", SCHREIBER, txt.slice(0, 160) || "kein Dialog");
        if (g.wort) await page.evaluate(() => { const i = document.querySelector("[role=dialog] input,[role=alertdialog] input,.modal input"); if (i) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, "LÖSCHEN"); i.dispatchEvent(new Event("input", { bubbles: true })); } });
        await klick(page, /^(OK, Zeile löschen|OK|Löschen|Bestätigen)$/i, "[role=dialog],[role=alertdialog],.modal,.modal-bg");
        const t = await toasts(page, 5000); await page.waitForTimeout(1500);
        const nachLoeschen = await zeilenText(page);
        pruefe(nachLoeschen.length < vorher.length, G, "Zeile aus dem Wochenplan entfernt", SCHREIBER, `${vorher.length} → ${nachLoeschen.length} · ${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`);
        await gehErsten(page, ["dokumente"]); const nachKorb = await korbIds(page);
        const neu = nachKorb.filter((z) => !vorKorb.some((v) => v.id === z.id));
        pruefe(neu.length === 1, G, "genau 1 neue papierkorb-zeile (Testwoche)", SCHREIBER, neu.map((z) => z.domaene).join(", ") || "keine");
        if (neu.length !== 1) continue;
        await beleg(page, `01-papierkorb-${GESTEN.indexOf(g)}`, "[data-testid=papierkorb]");
        const m2 = netz.marke();
        await page.evaluate((id) => document.querySelector(`[data-testid=papierkorb-zeile][data-id="${CSS.escape(id)}"] [data-testid=papierkorb-wiederherstellen]`)?.click(), neu[0].id);
        const t2 = await toasts(page, 6000);
        pruefe(t2.some((x) => /Wiederhergestellt/i.test(x)), G, "Wiederherstellen (Toast « Wiederhergestellt »)", SCHREIBER, `${t2.join(" / ") || "—"} · ${netz.text(m2) || "HTTP ok"}`);
        await planKW45(page);
        const nach = await zeilenText(page);
        pruefe(JSON.stringify(nach) === JSON.stringify(vorher), G, "Wochenplan nach Wiederherstellen bytegleich (Zeilentext je [data-kasten])", SCHREIBER, `${vorher.length} → ${nach.length} Zeilen`);
        const nachVerlauf = await verlaufZahl(page);
        if (vorVerlauf === null || nachVerlauf === null) nm(G, "genau 1 Verlauf-Zeile « wiederhergestellt von … »", "Menü verlauf fehlt", SCHREIBER);
        else pruefe(nachVerlauf - vorVerlauf === 1, G, "genau 1 Verlauf-Zeile « wiederhergestellt von … »", SCHREIBER, `vorher ${vorVerlauf} · nachher ${nachVerlauf}`);
        await planKW45(page);
      }
    });
  } finally { await s.schliessen(); }
  // ④ Rolle ohne plan.write → 42501
  await punkt(`${P} · 42501`, async () => {
    const l = await sitzung(LESER);
    try {
      const kopf = {}; l.page.on("request", (r) => { if (!kopf.url && /\/rest\/v1\//.test(r.url())) { kopf.url = new URL(r.url()).origin; kopf.key = r.headers()["apikey"]; } });
      await l.page.reload({ waitUntil: "domcontentloaded" }); await l.page.waitForTimeout(5000);
      if (!kopf.url) return nm(`${P} · 42501`, "RPC als Rolle ohne plan.write", "keine Supabase-Anfrage beobachtet", LESER);
      const r = await l.page.evaluate(async ({ url, key }) => {
        const tk = Object.keys(localStorage).find((k) => /^sb-.*-auth-token$/.test(k)); let jwt = ""; try { jwt = JSON.parse(localStorage[tk]).access_token; } catch { /* leer */ }
        const a = await fetch(`${url}/rest/v1/rpc/plan_woche_schreiben`, { method: "POST", headers: { "content-type": "application/json", apikey: key, authorization: `Bearer ${jwt}` }, body: JSON.stringify({ p_tag: "", p_woche: {}, p_gelesen: null }) });
        return { status: a.status, code: (await a.json().catch(() => ({}))).code };
      }, kopf);
      pruefe(r.code === "42501" || r.status === 403, `${P} · 42501`, "Rolle ohne plan.write: plan_woche_schreiben → 42501", LESER, `HTTP ${r.status} · code ${r.code}`);
    } finally { await l.schliessen(); }
  });
}

if (istHaupt(import.meta.url)) {
  console.log(`RETEST-355 R5 · Ziel ${ZIEL} · Start ${new Date().toISOString()}`);
  try { await lauf(); } finally { await ende(); }
  for (const z of ERGEBNIS) if (z.status !== "INFO") console.log(`${ampel(z.status).padEnd(13)} | ${z.punkt} | ${z.pruefung} | ${z.extra}`);
  const n = (f) => ERGEBNIS.filter((z) => f(z.status)).length;
  console.log(`ENDE · grün ${n((x) => x === "OK")} · rot ${n((x) => x === "NICHT OK")} · offen ${n((x) => x !== "OK" && x !== "NICHT OK" && x !== "INFO")}`);
  process.exitCode = n((x) => x === "NICHT OK") ? 1 : 0;
}
